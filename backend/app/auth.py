import re
import uuid
import time
import bcrypt
from datetime import datetime, timedelta
from typing import Optional, Dict, List
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app import models

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)

# Simple thread-safe in-memory rate limiter for login attempts
# Tracks failed attempts: { identifier: [timestamps] }
FAILED_LOGIN_ATTEMPTS: Dict[str, List[float]] = {}
MAX_FAILED_ATTEMPTS = 5
LOCKOUT_WINDOW_SECONDS = 15 * 60 # 15 minutes

def check_login_rate_limit(identifier: str):
    now = time.time()
    cutoff = now - LOCKOUT_WINDOW_SECONDS
    if identifier in FAILED_LOGIN_ATTEMPTS:
        # Keep only recent attempts
        attempts = [t for t in FAILED_LOGIN_ATTEMPTS[identifier] if t > cutoff]
        FAILED_LOGIN_ATTEMPTS[identifier] = attempts
        if len(attempts) >= MAX_FAILED_ATTEMPTS:
            remaining_mins = int((attempts[0] + LOCKOUT_WINDOW_SECONDS - now) / 60) + 1
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many failed login attempts. Please try again in {remaining_mins} minutes.",
            )

def record_failed_login(identifier: str):
    now = time.time()
    if identifier not in FAILED_LOGIN_ATTEMPTS:
        FAILED_LOGIN_ATTEMPTS[identifier] = []
    FAILED_LOGIN_ATTEMPTS[identifier].append(now)

def reset_failed_login(identifier: str):
    if identifier in FAILED_LOGIN_ATTEMPTS:
        del FAILED_LOGIN_ATTEMPTS[identifier]

def validate_password_strength(password: str) -> None:
    if len(password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long."
        )
    if not any(char.isdigit() for char in password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least one digit (0-9)."
        )
    if not any(char.isalpha() for char in password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must contain at least one letter."
        )

def validate_email_format(email: str) -> None:
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    if not re.match(pattern, email.strip()):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email address format."
        )

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        pw_bytes = plain_password.encode('utf-8')[:72]
        hash_bytes = hashed_password.encode('utf-8')
        return bcrypt.checkpw(pw_bytes, hash_bytes)
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    pw_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pw_bytes, salt).decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def create_refresh_token(user_id: int, db: Session) -> str:
    token_str = f"rt_{uuid.uuid4().hex}_{int(time.time())}"
    expires_at = datetime.utcnow() + timedelta(days=7) # 7 days
    
    refresh_record = models.RefreshToken(
        user_id=user_id,
        token=token_str,
        expires_at=expires_at,
        revoked=False
    )
    db.add(refresh_record)
    db.commit()
    return token_str

def verify_refresh_token(token_str: str, db: Session) -> models.User:
    record = db.query(models.RefreshToken).filter(
        models.RefreshToken.token == token_str,
        models.RefreshToken.revoked == False
    ).first()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or revoked refresh token."
        )
    if record.expires_at < datetime.utcnow():
        record.revoked = True
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has expired. Please log in again."
        )

    user = db.query(models.User).filter(models.User.id == record.user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account is inactive.")
    return user

def revoke_refresh_token(token_str: str, db: Session):
    record = db.query(models.RefreshToken).filter(models.RefreshToken.token == token_str).first()
    if record:
        record.revoked = True
        db.commit()

def create_password_reset_token(user_id: int, db: Session) -> str:
    token_str = f"pr_{uuid.uuid4().hex}"
    expires_at = datetime.utcnow() + timedelta(hours=1) # 1 hour
    
    record = models.PasswordResetToken(
        user_id=user_id,
        token=token_str,
        expires_at=expires_at,
        used=False
    )
    db.add(record)
    db.commit()
    return token_str

def verify_password_reset_token(token_str: str, db: Session) -> models.User:
    record = db.query(models.PasswordResetToken).filter(
        models.PasswordResetToken.token == token_str,
        models.PasswordResetToken.used == False
    ).first()

    if not record or record.expires_at < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset token is invalid or has expired."
        )
    
    user = db.query(models.User).filter(models.User.id == record.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return user

def create_email_verification_token(user_id: int, db: Session) -> str:
    token_str = f"ev_{uuid.uuid4().hex}"
    expires_at = datetime.utcnow() + timedelta(hours=24) # 24 hours
    
    record = models.EmailVerificationToken(
        user_id=user_id,
        token=token_str,
        expires_at=expires_at,
        used=False
    )
    db.add(record)
    db.commit()
    return token_str

def verify_email_token(token_str: str, db: Session) -> models.User:
    record = db.query(models.EmailVerificationToken).filter(
        models.EmailVerificationToken.token == token_str,
        models.EmailVerificationToken.used == False
    ).first()

    if not record or record.expires_at < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email verification token is invalid or has expired."
        )
    
    user = db.query(models.User).filter(models.User.id == record.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    
    record.used = True
    user.email_verified = True
    db.commit()
    return user

def get_current_user(
    request: Request,
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> models.User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please log in or create an account to continue.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Check Bearer token first, then fallback to cookie
    auth_token = token
    if not auth_token:
        auth_token = request.cookies.get("fixlocal_access_token")

    if not auth_token:
        raise credentials_exception

    try:
        payload = jwt.decode(auth_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None or not user.is_active:
        raise credentials_exception
    return user

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: models.User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. This section requires one of these roles: {', '.join(allowed_roles)}.",
            )
        return current_user
    return role_checker

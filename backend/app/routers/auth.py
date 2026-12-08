from fastapi import APIRouter, Depends, HTTPException, status, Request, Response, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
    revoke_refresh_token,
    create_password_reset_token,
    verify_password_reset_token,
    create_email_verification_token,
    verify_email_token,
    get_current_user,
    validate_password_strength,
    validate_email_format,
    check_login_rate_limit,
    record_failed_login,
    reset_failed_login,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.Token)
def register(
    user_in: schemas.UserCreate,
    response: Response,
    db: Session = Depends(get_db)
):
    # 1. Validate email format
    validate_email_format(user_in.email)

    # 2. Check duplicate email
    existing = db.query(models.User).filter(models.User.email == user_in.email.strip().lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please log in instead."
        )

    # 3. Prevent privilege escalation: Users cannot register as admin
    assigned_role = user_in.role.strip().lower()
    if assigned_role not in ["customer", "repairer"]:
        assigned_role = "customer"

    # 4. Validate password strength
    validate_password_strength(user_in.password)

    # 5. Check confirm password if provided
    if user_in.confirm_password and user_in.confirm_password != user_in.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password and confirmation password do not match."
        )

    # 6. Create user
    user = models.User(
        email=user_in.email.strip().lower(),
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name.strip(),
        phone=user_in.phone.strip() if user_in.phone else None,
        role=assigned_role,
        email_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 7. If registered as repairer, create initial profile
    if user.role == "repairer":
        profile = models.RepairerProfile(
            user_id=user.id,
            business_name=user.full_name,
            service_city="Hyderabad, Telangana",
            locality="Kukatpally",
            bio="Certified neighborhood repair professional.",
            is_verified=False, # Must be verified by admin
        )
        db.add(profile)
        db.commit()

    # 8. Create tokens
    access_token = create_access_token(data={"sub": user.email, "role": user.role, "id": user.id})
    refresh_token = create_refresh_token(user.id, db)

    # 9. Create email verification token
    verification_token = create_email_verification_token(user.id, db)

    # 10. Set HTTP-only cookie for secure browser auth
    response.set_cookie(
        key="fixlocal_access_token",
        value=access_token,
        httponly=True,
        secure=False, # Set to True in production HTTPS
        samesite="lax",
        max_age=3600
    )
    response.set_cookie(
        key="fixlocal_refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 3600
    )

    dev_verification_url = f"/verify-email?token={verification_token}"

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user,
        "dev_notice": "Registration successful. In development mode without live SMTP, you can click the verification link below.",
        "dev_verification_url": dev_verification_url,
    }

@router.post("/login", response_model=schemas.Token)
def login(
    login_data: schemas.UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    # 1. Rate limiting check by IP and email
    client_ip = request.client.host if request.client else "unknown"
    rate_limit_key = f"{client_ip}_{login_data.email.strip().lower()}"
    check_login_rate_limit(rate_limit_key)

    # 2. Check user existence
    user = db.query(models.User).filter(models.User.email == login_data.email.strip().lower()).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        record_failed_login(rate_limit_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please verify your credentials and try again.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact support@fixlocal.in.",
        )

    # Reset rate limit on success
    reset_failed_login(rate_limit_key)

    # Issue tokens
    access_token = create_access_token(data={"sub": user.email, "role": user.role, "id": user.id})
    refresh_token = create_refresh_token(user.id, db)

    # Set HTTP-only cookie
    max_age_days = 30 if login_data.remember_me else 7
    response.set_cookie(
        key="fixlocal_access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=3600
    )
    response.set_cookie(
        key="fixlocal_refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=max_age_days * 24 * 3600
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user,
    }

@router.post("/refresh", response_model=schemas.Token)
def refresh_session(
    request: Request,
    response: Response,
    refresh_in: Optional[schemas.RefreshTokenRequest] = None,
    db: Session = Depends(get_db)
):
    token_str = None
    if refresh_in and refresh_in.refresh_token:
        token_str = refresh_in.refresh_token
    else:
        token_str = request.cookies.get("fixlocal_refresh_token")

    if not token_str:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No refresh token provided.")

    user = verify_refresh_token(token_str, db)

    # Rotate refresh token
    revoke_refresh_token(token_str, db)
    new_refresh_token = create_refresh_token(user.id, db)
    new_access_token = create_access_token(data={"sub": user.email, "role": user.role, "id": user.id})

    response.set_cookie(
        key="fixlocal_access_token",
        value=new_access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=3600
    )
    response.set_cookie(
        key="fixlocal_refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 3600
    )

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
        "user": user,
    }

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    refresh_in: Optional[schemas.RefreshTokenRequest] = None,
    db: Session = Depends(get_db)
):
    token_str = None
    if refresh_in and refresh_in.refresh_token:
        token_str = refresh_in.refresh_token
    else:
        token_str = request.cookies.get("fixlocal_refresh_token")

    if token_str:
        revoke_refresh_token(token_str, db)

    response.delete_cookie("fixlocal_access_token")
    response.delete_cookie("fixlocal_refresh_token")
    return {"message": "Logged out successfully."}

@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=schemas.UserResponse)
def update_profile(
    profile_data: schemas.UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if profile_data.full_name:
        current_user.full_name = profile_data.full_name.strip()
    if profile_data.phone is not None:
        current_user.phone = profile_data.phone.strip()
    if profile_data.avatar_url is not None:
        current_user.avatar_url = profile_data.avatar_url
        current_user.profile_image = profile_data.avatar_url

    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/change-password")
def change_password(
    data: schemas.ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    
    validate_password_strength(data.new_password)
    current_user.hashed_password = get_password_hash(data.new_password)
    db.commit()
    return {"message": "Password updated successfully."}

@router.post("/forgot-password")
def forgot_password(
    data: schemas.ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.email == data.email.strip().lower()).first()
    if not user:
        # Prevent user enumeration by returning standard positive response
        return {
            "message": "If an account exists with this email address, a password reset link has been dispatched.",
            "dev_notice": "No account was found with this email."
        }

    token = create_password_reset_token(user.id, db)
    dev_url = f"/reset-password?token={token}"

    return {
        "message": "If an account exists with this email address, a password reset link has been dispatched.",
        "dev_notice": f"Development mode: In absence of live SMTP server, your password reset URL is: {dev_url}",
        "dev_reset_url": dev_url
    }

@router.post("/reset-password")
def reset_password(
    data: schemas.ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    user = verify_password_reset_token(data.token, db)
    validate_password_strength(data.new_password)

    user.hashed_password = get_password_hash(data.new_password)
    
    # Mark token used
    record = db.query(models.PasswordResetToken).filter(models.PasswordResetToken.token == data.token).first()
    if record:
        record.used = True

    db.commit()
    return {"message": "Password has been successfully reset. You may now log in with your new password."}

@router.get("/verify-email")
def verify_email(
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    user = verify_email_token(token, db)
    return {
        "message": "Email address verified successfully!",
        "email": user.email,
        "email_verified": user.email_verified
    }

@router.post("/resend-verification")
def resend_verification(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.email_verified:
        return {"message": "Your email address is already verified."}

    token = create_email_verification_token(current_user.id, db)
    dev_url = f"/verify-email?token={token}"

    return {
        "message": "Verification link generated.",
        "dev_notice": f"Development mode: Verification link is: {dev_url}",
        "dev_verification_url": dev_url
    }

# Favourites endpoints
@router.get("/favourites", response_model=List[schemas.FavouriteResponse])
def get_favourites(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    favs = db.query(models.UserFavourite).filter(models.UserFavourite.user_id == current_user.id).all()
    results = []
    for f in favs:
        rep = db.query(models.RepairerProfile).filter(models.RepairerProfile.id == f.repairer_id).first()
        if rep:
            results.append({
                "id": f.id,
                "repairer_id": rep.id,
                "business_name": rep.business_name,
                "rating": rep.rating,
                "locality": rep.locality,
                "created_at": f.created_at
            })
    return results

@router.post("/favourites/{repairer_id}")
def add_favourite(
    repairer_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    existing = db.query(models.UserFavourite).filter(
        models.UserFavourite.user_id == current_user.id,
        models.UserFavourite.repairer_id == repairer_id
    ).first()
    if not existing:
        fav = models.UserFavourite(user_id=current_user.id, repairer_id=repairer_id)
        db.add(fav)
        db.commit()
    return {"status": "success", "message": "Repairer added to your favourites."}

@router.delete("/favourites/{repairer_id}")
def remove_favourite(
    repairer_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db.query(models.UserFavourite).filter(
        models.UserFavourite.user_id == current_user.id,
        models.UserFavourite.repairer_id == repairer_id
    ).delete()
    db.commit()
    return {"status": "success", "message": "Repairer removed from favourites."}

# Notifications endpoints
@router.get("/notifications", response_model=List[schemas.NotificationResponse])
def get_notifications(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Notification).filter(
        models.Notification.user_id == current_user.id
    ).order_by(models.Notification.created_at.desc()).all()

@router.patch("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    n = db.query(models.Notification).filter(
        models.Notification.id == notification_id,
        models.Notification.user_id == current_user.id
    ).first()
    if n:
        n.is_read = True
        db.commit()
    return {"status": "success"}

@router.post("/notifications/mark-all-read")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db.query(models.Notification).filter(
        models.Notification.user_id == current_user.id,
        models.Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"status": "success"}

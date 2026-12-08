import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
    Table,
)
from sqlalchemy.orm import relationship
from app.database import Base

repairer_categories_table = Table(
    "repairer_categories",
    Base.metadata,
    Column("repairer_id", Integer, ForeignKey("repairer_profiles.id"), primary_key=True),
    Column("category_id", Integer, ForeignKey("repair_categories.id"), primary_key=True),
)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    role = Column(String(50), default="customer") # 'customer', 'repairer', 'admin'
    avatar_url = Column(String(500), nullable=True)
    profile_image = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    email_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    repairer_profile = relationship("RepairerProfile", back_populates="user", uselist=False)
    requests = relationship("RepairRequest", back_populates="customer")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    favourites = relationship("UserFavourite", back_populates="user", cascade="all, delete-orphan")

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String(500), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    revoked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="refresh_tokens")

class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String(255), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class EmailVerificationToken(Base):
    __tablename__ = "email_verification_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String(255), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    link = Column(String(255), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="notifications")

class UserFavourite(Base):
    __tablename__ = "user_favourites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    repairer_id = Column(Integer, ForeignKey("repairer_profiles.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="favourites")
    repairer = relationship("RepairerProfile")

class RepairCategory(Base):
    __tablename__ = "repair_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    slug = Column(String(100), unique=True, nullable=False)
    group = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    icon_name = Column(String(50), default="Wrench")
    image_url = Column(String(500), nullable=True)
    active_repairers_count = Column(Integer, default=0)

    repairers = relationship(
        "RepairerProfile",
        secondary=repairer_categories_table,
        back_populates="categories",
    )
    requests = relationship("RepairRequest", back_populates="category")

class RepairerProfile(Base):
    __tablename__ = "repairer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    business_name = Column(String(255), nullable=False)
    bio = Column(Text, nullable=True)
    profile_image = Column(String(500), nullable=True)
    skills = Column(Text, default="[]") # JSON string
    service_city = Column(String(100), nullable=False, default="Hyderabad, Telangana")
    locality = Column(String(100), default="Kukatpally")
    service_address = Column(String(255), nullable=True)
    latitude = Column(Float, default=17.4875)
    longitude = Column(Float, default=78.4158)
    service_radius_km = Column(Float, default=15.0)
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    is_verified = Column(Boolean, default=False)
    years_experience = Column(Integer, default=5)
    starting_price = Column(Float, default=200.0)
    visiting_charge = Column(Float, default=150.0)
    home_service_available = Column(Boolean, default=True)
    shop_service_available = Column(Boolean, default=True)
    working_hours = Column(String(255), default="Mon-Sat: 8:30 AM - 8:30 PM")
    phone_public = Column(String(50), nullable=True)
    whatsapp_number = Column(String(50), nullable=True)
    languages = Column(String(255), default="Telugu, Hindi, English")
    is_available = Column(Boolean, default=True)

    user = relationship("User", back_populates="repairer_profile")
    categories = relationship(
        "RepairCategory",
        secondary=repairer_categories_table,
        back_populates="repairers",
    )
    requests = relationship("RepairRequest", back_populates="repairer")
    quotes = relationship("RepairQuote", back_populates="repairer")
    reviews = relationship("Review", back_populates="repairer")

class RepairRequest(Base):
    __tablename__ = "repair_requests"

    id = Column(Integer, primary_key=True, index=True)
    reference_no = Column(String(50), unique=True, index=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("repair_categories.id"), nullable=False)
    repairer_id = Column(Integer, ForeignKey("repairer_profiles.id"), nullable=True)
    title = Column(String(255), nullable=False)
    item_name = Column(String(255), nullable=False)
    item_age_years = Column(Integer, nullable=True)
    damage_description = Column(Text, nullable=False)
    locality = Column(String(100), default="Kukatpally")
    location_city = Column(String(100), nullable=False, default="Hyderabad, Telangana")
    address_line = Column(String(255), nullable=True)
    service_type = Column(String(50), default="home_service") # 'home_service', 'shop_visit', 'pickup', 'drop_off'
    contact_preference = Column(String(50), default="phone") # 'phone', 'whatsapp', 'email'
    status = Column(String(50), default="pending") # 'pending', 'accepted', 'rejected', 'quote_provided', 'customer_approved', 'in_progress', 'completed', 'cancelled'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    customer = relationship("User", back_populates="requests")
    category = relationship("RepairCategory", back_populates="requests")
    repairer = relationship("RepairerProfile", back_populates="requests")
    images = relationship("RepairRequestImage", back_populates="request", cascade="all, delete-orphan")
    quotes = relationship("RepairQuote", back_populates="request", cascade="all, delete-orphan")
    status_history = relationship("RepairStatusHistory", back_populates="request", cascade="all, delete-orphan")

class RepairRequestImage(Base):
    __tablename__ = "repair_request_images"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("repair_requests.id"), nullable=False)
    image_url = Column(String(500), nullable=False)
    caption = Column(String(255), nullable=True)
    is_primary = Column(Boolean, default=False)

    request = relationship("RepairRequest", back_populates="images")

class RepairQuote(Base):
    __tablename__ = "repair_quotes"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("repair_requests.id"), nullable=False)
    repairer_id = Column(Integer, ForeignKey("repairer_profiles.id"), nullable=False)
    visiting_charge = Column(Float, default=150.0)
    labour_cost = Column(Float, default=200.0)
    spare_parts_estimate = Column(Float, default=0.0)
    additional_charges = Column(Float, default=0.0)
    amount = Column(Float, nullable=False)
    estimated_days = Column(Integer, nullable=False)
    expected_completion_time = Column(String(100), nullable=True)
    warranty_info = Column(String(255), nullable=True)
    note = Column(Text, nullable=True)
    status = Column(String(50), default="pending") # 'pending', 'accepted', 'declined'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    request = relationship("RepairRequest", back_populates="quotes")
    repairer = relationship("RepairerProfile", back_populates="quotes")

class RepairStatusHistory(Base):
    __tablename__ = "repair_status_history"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("repair_requests.id"), nullable=False)
    status = Column(String(50), nullable=False)
    note = Column(Text, nullable=True)
    created_by_user = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    request = relationship("RepairRequest", back_populates="status_history")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("repair_requests.id"), nullable=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    repairer_id = Column(Integer, ForeignKey("repairer_profiles.id"), nullable=False)
    customer_name = Column(String(255), default="Verified Customer")
    rating = Column(Integer, default=5)
    service_quality_rating = Column(Integer, default=5)
    worker_behaviour_rating = Column(Integer, default=5)
    pricing_satisfaction_rating = Column(Integer, default=5)
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    repairer = relationship("RepairerProfile", back_populates="reviews")

class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("repair_requests.id"), nullable=True)
    detected_item = Column(String(255), nullable=False)
    suggested_category_name = Column(String(255), nullable=True)
    visible_issues = Column(Text, default="[]")
    safety_warnings = Column(Text, default="[]")
    is_hazardous = Column(Boolean, default=False)
    repairability_score = Column(Float, default=8.0)
    estimated_complexity = Column(String(50), default="Medium")
    confidence_score = Column(Float, default=0.9)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

from pydantic import BaseModel
from typing import Optional, List
import datetime

# User Schemas
class UserBase(BaseModel):
    email: str
    full_name: str
    phone: Optional[str] = None
    role: str = "customer"

class UserCreate(UserBase):
    password: str
    confirm_password: Optional[str] = None
    terms_accepted: Optional[bool] = True

class UserLogin(BaseModel):
    email: str
    password: str
    remember_me: Optional[bool] = False

class UserResponse(UserBase):
    id: int
    avatar_url: Optional[str] = None
    profile_image: Optional[str] = None
    is_active: bool
    email_verified: bool = False
    created_at: datetime.datetime
    updated_at: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: UserResponse
    dev_notice: Optional[str] = None
    dev_verification_url: Optional[str] = None

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    link: Optional[str] = None
    is_read: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class FavouriteResponse(BaseModel):
    id: int
    repairer_id: int
    business_name: str
    rating: float
    locality: Optional[str] = None
    created_at: datetime.datetime

# Category Schemas
class CategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    group: Optional[str] = None
    description: Optional[str] = None
    icon_name: str
    image_url: Optional[str] = None
    active_repairers_count: int

    class Config:
        from_attributes = True

# Repairer Schemas
class RepairerProfileBase(BaseModel):
    business_name: str
    bio: Optional[str] = None
    service_city: str
    locality: Optional[str] = None
    service_address: Optional[str] = None
    latitude: float = 17.4875
    longitude: float = 78.4158
    service_radius_km: float = 15.0
    starting_price: float = 200.0
    visiting_charge: float = 150.0
    home_service_available: bool = True
    shop_service_available: bool = True
    working_hours: Optional[str] = None
    phone_public: Optional[str] = None
    whatsapp_number: Optional[str] = None
    languages: Optional[str] = None
    years_experience: int = 5

class RepairerProfileResponse(RepairerProfileBase):
    id: int
    user_id: int
    profile_image: Optional[str] = None
    skills: List[str] = []
    rating: float
    review_count: int
    is_verified: bool
    is_available: bool
    distance_km: Optional[float] = None
    categories: List[CategoryResponse] = []

    class Config:
        from_attributes = True

class RepairerProfileUpdate(BaseModel):
    business_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    skills: Optional[List[str]] = None
    category_ids: Optional[List[int]] = None
    service_city: Optional[str] = None
    locality: Optional[str] = None
    service_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    service_radius_km: Optional[float] = None
    starting_price: Optional[float] = None
    visiting_charge: Optional[float] = None
    home_service_available: Optional[bool] = None
    shop_service_available: Optional[bool] = None
    working_hours: Optional[str] = None
    phone_public: Optional[str] = None
    whatsapp_number: Optional[str] = None
    languages: Optional[str] = None
    years_experience: Optional[int] = None
    is_available: Optional[bool] = None

# Quote Schemas
class QuoteCreate(BaseModel):
    visiting_charge: Optional[float] = 150.0
    labour_cost: Optional[float] = 200.0
    spare_parts_estimate: Optional[float] = 0.0
    additional_charges: Optional[float] = 0.0
    amount: float
    estimated_days: int
    expected_completion_time: Optional[str] = None
    warranty_info: Optional[str] = None
    note: Optional[str] = None

class QuoteResponse(BaseModel):
    id: int
    request_id: int
    repairer_id: int
    repairer_name: Optional[str] = None
    visiting_charge: Optional[float] = None
    labour_cost: Optional[float] = None
    spare_parts_estimate: Optional[float] = None
    additional_charges: Optional[float] = None
    amount: float
    estimated_days: int
    expected_completion_time: Optional[str] = None
    warranty_info: Optional[str] = None
    note: Optional[str] = None
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Status History
class StatusHistoryResponse(BaseModel):
    id: int
    status: str
    note: Optional[str] = None
    created_by_user: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# Request Schemas
class RepairRequestImageResponse(BaseModel):
    id: int
    request_id: int
    image_url: str
    caption: Optional[str] = None
    is_primary: bool = False

    class Config:
        from_attributes = True

class RepairRequestCreate(BaseModel):
    category_id: int
    repairer_id: Optional[int] = None
    title: Optional[str] = None
    item_name: str
    item_age_years: Optional[int] = None
    damage_description: str
    locality: Optional[str] = None
    location_city: str = "Hyderabad, Telangana"
    address_line: Optional[str] = None
    service_type: str = "home_service"
    contact_preference: str = "phone"
    image_url: Optional[str] = None

class RepairRequestStatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None

class RepairRequestResponse(BaseModel):
    id: int
    reference_no: str
    customer_id: int
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    customer_phone: Optional[str] = None
    category_id: int
    category: Optional[CategoryResponse] = None
    repairer_id: Optional[int] = None
    repairer: Optional[RepairerProfileResponse] = None
    title: str
    item_name: str
    item_age_years: Optional[int] = None
    damage_description: str
    locality: Optional[str] = None
    location_city: str
    address_line: Optional[str] = None
    service_type: str
    contact_preference: str
    status: str
    created_at: datetime.datetime
    updated_at: datetime.datetime
    images: List[RepairRequestImageResponse] = []
    quotes: List[QuoteResponse] = []
    status_history: List[StatusHistoryResponse] = []

    class Config:
        from_attributes = True

# Review Schemas
class ReviewCreate(BaseModel):
    request_id: Optional[int] = None
    repairer_id: int
    rating: int
    service_quality_rating: Optional[int] = 5
    worker_behaviour_rating: Optional[int] = 5
    pricing_satisfaction_rating: Optional[int] = 5
    comment: str

class ReviewResponse(BaseModel):
    id: int
    request_id: Optional[int] = None
    customer_id: int
    repairer_id: int
    customer_name: str
    rating: int
    service_quality_rating: Optional[int] = 5
    worker_behaviour_rating: Optional[int] = 5
    pricing_satisfaction_rating: Optional[int] = 5
    comment: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# AI Analysis Response
class AIAnalysisResponse(BaseModel):
    detected_item: str
    suggested_category_id: Optional[int] = None
    suggested_category_name: str
    visible_issues: List[str]
    safety_warnings: List[str]
    is_hazardous: bool
    repairability_score: float
    estimated_complexity: str
    recommended_steps: List[str]
    questions_for_repairer: List[str]
    confidence_score: float
    alternative_reuse_ideas: Optional[List[str]] = None

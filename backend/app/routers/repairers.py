import json
import math
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/repairers", tags=["Repairers"])


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Compute great-circle distance in kilometers between two WGS84 points."""
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lam = math.radians(lon2 - lon1)
    a = math.sin(d_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * (math.sin(d_lam / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(r * c, 2)


def format_repairer_response(rep: models.RepairerProfile, distance_km: Optional[float] = None) -> dict:
    skills = []
    if rep.skills:
        try:
            skills = json.loads(rep.skills)
        except Exception:
            skills = [s.strip() for s in rep.skills.split(",") if s.strip()]

    return {
        "id": rep.id,
        "user_id": rep.user_id,
        "business_name": rep.business_name,
        "bio": rep.bio,
        "profile_image": rep.profile_image,
        "skills": skills if isinstance(skills, list) else [],
        "service_city": rep.service_city,
        "locality": rep.locality,
        "service_address": rep.service_address,
        "latitude": rep.latitude,
        "longitude": rep.longitude,
        "service_radius_km": rep.service_radius_km,
        "rating": rep.rating,
        "review_count": rep.review_count,
        "is_verified": rep.is_verified,
        "years_experience": rep.years_experience,
        "starting_price": rep.starting_price,
        "visiting_charge": rep.visiting_charge,
        "home_service_available": rep.home_service_available,
        "shop_service_available": rep.shop_service_available,
        "working_hours": rep.working_hours,
        "phone_public": rep.phone_public,
        "whatsapp_number": rep.whatsapp_number,
        "languages": rep.languages,
        "is_available": rep.is_available,
        "distance_km": distance_km,
        "categories": rep.categories,
    }


@router.get("", response_model=List[schemas.RepairerProfileResponse])
def list_repairers(
    search: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius_km: Optional[float] = Query(None, alias="radius"),
    verified_only: Optional[bool] = None,
    verifiedOnly: Optional[bool] = None,
    available_only: bool = False,
    availableOnly: bool = False,
    min_rating: Optional[float] = None,
    minRating: Optional[float] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.RepairerProfile).options(joinedload(models.RepairerProfile.categories))

    # Hide unverified repairers from public customer discovery by default
    if verified_only is not None:
        effective_verified_only = verified_only
    elif verifiedOnly is not None:
        effective_verified_only = verifiedOnly
    else:
        effective_verified_only = True

    if effective_verified_only:
        query = query.filter(models.RepairerProfile.is_verified == True)
    if available_only or availableOnly:
        query = query.filter(models.RepairerProfile.is_available == True)
    effective_min_rating = min_rating if min_rating is not None else minRating
    if effective_min_rating:
        query = query.filter(models.RepairerProfile.rating >= effective_min_rating)
    if city:
        query = query.filter(
            models.RepairerProfile.service_city.ilike(f"%{city}%") |
            models.RepairerProfile.locality.ilike(f"%{city}%") |
            models.RepairerProfile.service_address.ilike(f"%{city}%")
        )
    if search:
        query = query.filter(
            models.RepairerProfile.business_name.ilike(f"%{search}%") |
            models.RepairerProfile.bio.ilike(f"%{search}%") |
            models.RepairerProfile.skills.ilike(f"%{search}%") |
            models.RepairerProfile.locality.ilike(f"%{search}%")
        )
    if category:
        query = query.join(models.RepairerProfile.categories).filter(
            (models.RepairCategory.slug == category) |
            (models.RepairCategory.name.ilike(f"%{category}%"))
        )

    repairers = query.all()

    if lat is not None and lng is not None:
        eligible = []
        for rep in repairers:
            dist = haversine_km(lat, lng, rep.latitude, rep.longitude)
            # Repairer is eligible if within repairer's own service radius (and optional search radius)
            max_allowed = rep.service_radius_km
            if radius_km is not None:
                max_allowed = min(rep.service_radius_km, radius_km)
            if dist <= max_allowed + 1e-6:
                eligible.append((dist, rep))
        eligible.sort(key=lambda item: item[0])
        return [format_repairer_response(rep, distance_km=dist) for dist, rep in eligible]

    return [format_repairer_response(r) for r in repairers]


@router.get("/me", response_model=schemas.RepairerProfileResponse)
def get_my_repairer_profile(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if current_user.role not in ["repairer", "admin"]:
        raise HTTPException(status_code=403, detail="Only repairer accounts have a workshop profile.")

    rep = (
        db.query(models.RepairerProfile)
        .options(joinedload(models.RepairerProfile.categories))
        .filter(models.RepairerProfile.user_id == current_user.id)
        .first()
    )
    if not rep:
        raise HTTPException(status_code=404, detail="Repairer profile not found.")
    return format_repairer_response(rep)


@router.put("/me", response_model=schemas.RepairerProfileResponse)
def update_my_repairer_profile(
    payload: schemas.RepairerProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if current_user.role not in ["repairer", "admin"]:
        raise HTTPException(status_code=403, detail="Only repairer accounts can update workshop settings.")

    rep = (
        db.query(models.RepairerProfile)
        .options(joinedload(models.RepairerProfile.categories))
        .filter(models.RepairerProfile.user_id == current_user.id)
        .first()
    )
    if not rep:
        raise HTTPException(status_code=404, detail="Repairer profile not found.")

    if payload.business_name is not None and payload.business_name.strip():
        rep.business_name = payload.business_name.strip()
    if payload.bio is not None:
        rep.bio = payload.bio.strip()
    if payload.profile_image is not None and payload.profile_image.strip():
        rep.profile_image = payload.profile_image.strip()
        current_user.avatar_url = rep.profile_image
        current_user.profile_image = rep.profile_image
    if payload.skills is not None:
        rep.skills = json.dumps([s.strip() for s in payload.skills if s.strip()])
    if payload.category_ids is not None:
        cats = db.query(models.RepairCategory).filter(models.RepairCategory.id.in_(payload.category_ids)).all()
        rep.categories = cats
    if payload.service_city is not None:
        rep.service_city = payload.service_city.strip()
    if payload.locality is not None:
        rep.locality = payload.locality.strip()
    if payload.service_address is not None:
        rep.service_address = payload.service_address.strip()
    if payload.latitude is not None:
        rep.latitude = payload.latitude
    if payload.longitude is not None:
        rep.longitude = payload.longitude
    if payload.service_radius_km is not None:
        if payload.service_radius_km <= 0 or payload.service_radius_km > 100:
            raise HTTPException(status_code=400, detail="Service radius must be between 1 and 100 km.")
        rep.service_radius_km = float(payload.service_radius_km)
    if payload.starting_price is not None:
        if payload.starting_price < 0:
            raise HTTPException(status_code=400, detail="Starting price cannot be negative.")
        rep.starting_price = float(payload.starting_price)
    if payload.visiting_charge is not None:
        if payload.visiting_charge < 0:
            raise HTTPException(status_code=400, detail="Visiting charge cannot be negative.")
        rep.visiting_charge = float(payload.visiting_charge)
    if payload.home_service_available is not None:
        rep.home_service_available = payload.home_service_available
    if payload.shop_service_available is not None:
        rep.shop_service_available = payload.shop_service_available
    if payload.working_hours is not None:
        rep.working_hours = payload.working_hours.strip()
    if payload.phone_public is not None:
        rep.phone_public = payload.phone_public.strip()
    if payload.whatsapp_number is not None:
        rep.whatsapp_number = payload.whatsapp_number.strip()
    if payload.languages is not None:
        rep.languages = payload.languages.strip()
    if payload.years_experience is not None:
        rep.years_experience = max(0, payload.years_experience)
    if payload.is_available is not None:
        rep.is_available = payload.is_available

    db.commit()
    db.refresh(rep)
    return format_repairer_response(rep)


@router.get("/{repairer_id}", response_model=schemas.RepairerProfileResponse)
def get_repairer(repairer_id: int, db: Session = Depends(get_db)):
    rep = (
        db.query(models.RepairerProfile)
        .options(joinedload(models.RepairerProfile.categories))
        .filter(models.RepairerProfile.id == repairer_id)
        .first()
    )
    if not rep:
        raise HTTPException(status_code=404, detail="Repairer not found")
    return format_repairer_response(rep)


@router.get("/{repairer_id}/reviews", response_model=List[schemas.ReviewResponse])
def get_repairer_reviews(repairer_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Review)
        .filter(models.Review.repairer_id == repairer_id)
        .order_by(models.Review.created_at.desc())
        .all()
    )

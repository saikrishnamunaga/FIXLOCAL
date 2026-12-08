from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import require_role

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    total_users = db.query(models.User).count()
    customers = db.query(models.User).filter(models.User.role == "customer").count()
    repairers = db.query(models.User).filter(models.User.role == "repairer").count()
    verified_repairers = db.query(models.RepairerProfile).filter(models.RepairerProfile.is_verified == True).count()
    
    total_requests = db.query(models.RepairRequest).count()
    pending_requests = db.query(models.RepairRequest).filter(models.RepairRequest.status == "pending").count()
    completed_requests = db.query(models.RepairRequest).filter(models.RepairRequest.status == "completed").count()
    cancelled_requests = db.query(models.RepairRequest).filter(models.RepairRequest.status == "cancelled").count()

    return {
        "total_users": total_users,
        "customers_count": customers,
        "repairers_count": repairers,
        "verified_repairers_count": verified_repairers,
        "total_requests": total_requests,
        "pending_requests": pending_requests,
        "completed_requests": completed_requests,
        "cancelled_requests": cancelled_requests,
    }

@router.get("/users")
def get_all_users(
    role: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    users = query.order_by(models.User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "phone": u.phone,
            "role": u.role,
            "is_active": u.is_active,
            "email_verified": u.email_verified,
            "created_at": u.created_at,
        }
        for u in users
    ]

@router.patch("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    is_active: bool,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    if user_id == admin_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate your own administrator account.")
    u = db.query(models.User).filter(models.User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    u.is_active = is_active
    db.commit()
    return {"status": "success", "user_id": u.id, "is_active": u.is_active}

@router.get("/repairers")
def get_admin_repairers(
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    profiles = db.query(models.RepairerProfile).all()
    results = []
    for p in profiles:
        u = db.query(models.User).filter(models.User.id == p.user_id).first()
        results.append({
            "id": p.id,
            "user_id": p.user_id,
            "business_name": p.business_name,
            "email": u.email if u else None,
            "phone": p.phone_public or (u.phone if u else None),
            "service_city": p.service_city,
            "locality": p.locality,
            "is_verified": p.is_verified,
            "is_available": p.is_available,
            "rating": p.rating,
            "review_count": p.review_count,
            "years_experience": p.years_experience,
            "starting_price": p.starting_price,
            "created_at": u.created_at if u else None,
        })
    return results

@router.patch("/repairers/{repairer_id}/verify")
def toggle_repairer_verification(
    repairer_id: int,
    is_verified: bool,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    rep = db.query(models.RepairerProfile).filter(models.RepairerProfile.id == repairer_id).first()
    if not rep:
        raise HTTPException(status_code=404, detail="Repairer profile not found")

    rep.is_verified = is_verified
    db.commit()
    db.refresh(rep)
    return {"status": "success", "repairer_id": rep.id, "is_verified": rep.is_verified}

@router.get("/reports")
def get_admin_reports(
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(require_role(["admin"])),
):
    # Aggregated platform moderation audit log
    requests = db.query(models.RepairRequest).order_by(models.RepairRequest.created_at.desc()).limit(20).all()
    return [
        {
            "id": f"AUD-{r.id}",
            "type": "Booking Lifecycle",
            "item_name": r.item_name,
            "customer_name": r.customer_name,
            "status": r.status,
            "locality": r.location_city,
            "created_at": r.created_at,
            "notes": f"Request status: {r.status}. Service type: {r.service_type}",
        }
        for r in requests
    ]

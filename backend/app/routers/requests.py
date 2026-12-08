import random
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.routers.repairers import format_repairer_response
from app.routers.ai import validate_and_save_image

router = APIRouter(prefix="/requests", tags=["Repair Requests"])

VALID_TRANSITIONS = {
    "pending": ["accepted", "quote_provided", "rejected", "cancelled"],
    "accepted": ["quote_provided", "in_progress", "cancelled"],
    "quote_provided": ["customer_approved", "rejected", "cancelled"],
    "customer_approved": ["in_progress", "cancelled"],
    "in_progress": ["completed", "cancelled"],
    "completed": [],
    "rejected": [],
    "cancelled": [],
}


def format_quote_response(q: models.RepairQuote) -> dict:
    return {
        "id": q.id,
        "request_id": q.request_id,
        "repairer_id": q.repairer_id,
        "repairer_name": q.repairer.business_name if q.repairer else f"Repairer #{q.repairer_id}",
        "visiting_charge": q.visiting_charge,
        "labour_cost": q.labour_cost,
        "spare_parts_estimate": q.spare_parts_estimate,
        "additional_charges": q.additional_charges,
        "amount": q.amount,
        "estimated_days": q.estimated_days,
        "expected_completion_time": q.expected_completion_time,
        "warranty_info": q.warranty_info,
        "note": q.note,
        "status": q.status,
        "created_at": q.created_at,
    }


def format_request_response(req: models.RepairRequest) -> dict:
    return {
        "id": req.id,
        "reference_no": req.reference_no,
        "customer_id": req.customer_id,
        "customer_name": req.customer.full_name if req.customer else "Customer",
        "customer_email": req.customer.email if req.customer else None,
        "customer_phone": req.customer.phone if req.customer else None,
        "category_id": req.category_id,
        "category": req.category,
        "repairer_id": req.repairer_id,
        "repairer": format_repairer_response(req.repairer) if req.repairer else None,
        "title": req.title,
        "item_name": req.item_name,
        "item_age_years": req.item_age_years,
        "damage_description": req.damage_description,
        "locality": req.locality,
        "location_city": req.location_city,
        "address_line": req.address_line,
        "service_type": req.service_type,
        "contact_preference": req.contact_preference,
        "status": req.status,
        "created_at": req.created_at,
        "updated_at": req.updated_at,
        "images": req.images or [],
        "quotes": [format_quote_response(q) for q in sorted(req.quotes, key=lambda x: x.created_at, reverse=True)],
        "status_history": sorted(req.status_history, key=lambda x: x.created_at),
    }


def _load_request(db: Session, request_id: int) -> Optional[models.RepairRequest]:
    return (
        db.query(models.RepairRequest)
        .options(
            joinedload(models.RepairRequest.customer),
            joinedload(models.RepairRequest.category),
            joinedload(models.RepairRequest.repairer).joinedload(models.RepairerProfile.categories),
            joinedload(models.RepairRequest.images),
            joinedload(models.RepairRequest.quotes).joinedload(models.RepairQuote.repairer),
            joinedload(models.RepairRequest.status_history),
        )
        .filter(models.RepairRequest.id == request_id)
        .first()
    )


def _create_notification(db: Session, user_id: int, title: str, message: str, link: Optional[str] = None):
    notif = models.Notification(
        user_id=user_id,
        title=title,
        message=message,
        link=link,
        is_read=False,
    )
    db.add(notif)


@router.post("/upload-image")
async def upload_request_image(
    image: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
):
    url_path = await validate_and_save_image(image, subdir="requests")
    return {"image_url": url_path}


@router.post("", response_model=schemas.RepairRequestResponse)
def create_repair_request(
    req_in: schemas.RepairRequestCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if current_user.role not in ["customer", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customer accounts can submit repair requests.",
        )

    category = db.query(models.RepairCategory).filter(models.RepairCategory.id == req_in.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="Invalid repair category selected.")

    target_repairer = None
    if req_in.repairer_id is not None:
        target_repairer = (
            db.query(models.RepairerProfile)
            .filter(models.RepairerProfile.id == req_in.repairer_id)
            .first()
        )
        if not target_repairer:
            raise HTTPException(status_code=404, detail="Selected repairer profile not found.")

    if not req_in.item_name.strip() or not req_in.damage_description.strip():
        raise HTTPException(status_code=400, detail="Item name and damage description are required.")

    ref_no = f"FL-HYD-{random.randint(1000, 9999)}"
    while db.query(models.RepairRequest).filter(models.RepairRequest.reference_no == ref_no).first():
        ref_no = f"FL-HYD-{random.randint(1000, 9999)}"

    title = req_in.title or f"{req_in.item_name.strip()} Repair"

    req = models.RepairRequest(
        reference_no=ref_no,
        customer_id=current_user.id,
        category_id=req_in.category_id,
        repairer_id=req_in.repairer_id,
        title=title,
        item_name=req_in.item_name.strip(),
        item_age_years=req_in.item_age_years,
        damage_description=req_in.damage_description.strip(),
        locality=req_in.locality or (target_repairer.locality if target_repairer else "Kukatpally"),
        location_city=req_in.location_city.strip() or "Hyderabad, Telangana",
        address_line=req_in.address_line,
        service_type=req_in.service_type,
        contact_preference=req_in.contact_preference,
        status="pending",
    )
    db.add(req)
    db.commit()
    db.refresh(req)

    if req_in.image_url and not req_in.image_url.startswith("blob:"):
        db.add(models.RepairRequestImage(
            request_id=req.id,
            image_url=req_in.image_url,
            caption="Customer uploaded damage photo",
            is_primary=True,
        ))

    db.add(models.RepairStatusHistory(
        request_id=req.id,
        status="pending",
        note=f"Repair request created by {current_user.full_name}.",
        created_by_user=current_user.full_name,
    ))

    if target_repairer:
        _create_notification(
            db,
            user_id=target_repairer.user_id,
            title="New Repair Request Assigned",
            message=f"{current_user.full_name} requested a repair for {req.item_name} ({req.reference_no}).",
            link="/repairer/requests",
        )

    db.commit()
    loaded = _load_request(db, req.id)
    return format_request_response(loaded)


@router.get("", response_model=List[schemas.RepairRequestResponse])
def list_requests(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    base_query = db.query(models.RepairRequest).options(
        joinedload(models.RepairRequest.customer),
        joinedload(models.RepairRequest.category),
        joinedload(models.RepairRequest.repairer).joinedload(models.RepairerProfile.categories),
        joinedload(models.RepairRequest.images),
        joinedload(models.RepairRequest.quotes).joinedload(models.RepairQuote.repairer),
        joinedload(models.RepairRequest.status_history),
    )

    if current_user.role == "admin":
        reqs = base_query.order_by(models.RepairRequest.created_at.desc()).all()
    elif current_user.role == "repairer":
        profile = db.query(models.RepairerProfile).filter(models.RepairerProfile.user_id == current_user.id).first()
        rep_id = profile.id if profile else -1
        reqs = (
            base_query.filter(
                (models.RepairRequest.repairer_id == rep_id)
                | ((models.RepairRequest.repairer_id.is_(None)) & (models.RepairRequest.status == "pending"))
            )
            .order_by(models.RepairRequest.created_at.desc())
            .all()
        )
    else:
        reqs = (
            base_query.filter(models.RepairRequest.customer_id == current_user.id)
            .order_by(models.RepairRequest.created_at.desc())
            .all()
        )

    return [format_request_response(r) for r in reqs]


@router.get("/reviews", response_model=List[schemas.ReviewResponse])
def list_reviews(
    repairer_id: Optional[int] = Query(None),
    customer_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Review)
    if repairer_id is not None:
        query = query.filter(models.Review.repairer_id == repairer_id)
    if customer_id is not None:
        query = query.filter(models.Review.customer_id == customer_id)
    return query.order_by(models.Review.created_at.desc()).all()


@router.get("/{request_id}", response_model=schemas.RepairRequestResponse)
def get_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = _load_request(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    if current_user.role == "customer" and req.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to view this repair request.")

    if current_user.role == "repairer":
        profile = db.query(models.RepairerProfile).filter(models.RepairerProfile.user_id == current_user.id).first()
        rep_id = profile.id if profile else -1
        if req.repairer_id is not None and req.repairer_id != rep_id:
            raise HTTPException(status_code=403, detail="This repair request is assigned to another technician.")

    return format_request_response(req)


@router.patch("/{request_id}/status", response_model=schemas.RepairRequestResponse)
def update_status(
    request_id: int,
    status_in: schemas.RepairRequestStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = _load_request(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    target = status_in.status.strip()
    allowed = VALID_TRANSITIONS.get(req.status, [])
    if target not in allowed and current_user.role != "admin":
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status transition from '{req.status}' to '{target}'. Allowed: {allowed}",
        )

    if current_user.role == "customer":
        if req.customer_id != current_user.id:
            raise HTTPException(status_code=403, detail="You can only manage your own repair requests.")
        if target != "cancelled":
            raise HTTPException(status_code=403, detail="Customers can only cancel pending or quoted requests.")
    elif current_user.role == "repairer":
        profile = db.query(models.RepairerProfile).filter(models.RepairerProfile.user_id == current_user.id).first()
        if not profile:
            raise HTTPException(status_code=403, detail="Repairer profile not found.")
        if req.repairer_id is not None and req.repairer_id != profile.id:
            raise HTTPException(status_code=403, detail="This repair request is assigned to another repairer.")
        if target == "customer_approved":
            raise HTTPException(status_code=403, detail="Only the customer can approve a quotation.")
        if req.repairer_id is None and target in ["accepted", "in_progress"]:
            req.repairer_id = profile.id

    req.status = target
    db.add(models.RepairStatusHistory(
        request_id=req.id,
        status=target,
        note=status_in.note or f"Status changed to {target.replace('_', ' ')}",
        created_by_user=current_user.full_name,
    ))

    # Notify counterparty
    if current_user.role == "repairer":
        _create_notification(
            db,
            user_id=req.customer_id,
            title=f"Repair Status Updated: {target.replace('_', ' ').title()}",
            message=f"{current_user.full_name} updated {req.item_name} ({req.reference_no}) to {target.replace('_', ' ')}.",
            link="/customer/bookings",
        )
    elif current_user.role == "customer" and req.repairer:
        _create_notification(
            db,
            user_id=req.repairer.user_id,
            title=f"Request Cancelled by Customer",
            message=f"{current_user.full_name} cancelled {req.item_name} ({req.reference_no}).",
            link="/repairer/bookings",
        )

    db.commit()
    loaded = _load_request(db, req.id)
    return format_request_response(loaded)


@router.post("/{request_id}/quotes", response_model=schemas.QuoteResponse)
def submit_quote(
    request_id: int,
    quote_in: schemas.QuoteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = _load_request(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    if current_user.role not in ["repairer", "admin"]:
        raise HTTPException(status_code=403, detail="Only registered repairers can submit quotes.")

    if req.status not in ["pending", "accepted", "quote_provided"]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot submit a quote while request is '{req.status}'.",
        )

    if quote_in.amount <= 0 or quote_in.estimated_days < 1:
        raise HTTPException(status_code=400, detail="Quote amount must be positive and turnaround at least 1 day.")

    profile = db.query(models.RepairerProfile).filter(models.RepairerProfile.user_id == current_user.id).first()
    if not profile and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only registered repairers with an active profile can submit quotes.")

    rep_id = profile.id if profile else (req.repairer_id or 1)
    if req.repairer_id is not None and req.repairer_id != rep_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="This request was sent directly to another technician.")

    quote = models.RepairQuote(
        request_id=req.id,
        repairer_id=rep_id,
        visiting_charge=quote_in.visiting_charge or 0.0,
        labour_cost=quote_in.labour_cost or quote_in.amount,
        spare_parts_estimate=quote_in.spare_parts_estimate or 0.0,
        additional_charges=quote_in.additional_charges or 0.0,
        amount=quote_in.amount,
        estimated_days=quote_in.estimated_days,
        expected_completion_time=quote_in.expected_completion_time,
        warranty_info=quote_in.warranty_info,
        note=quote_in.note,
        status="pending",
    )
    db.add(quote)
    req.status = "quote_provided"
    req.repairer_id = rep_id

    rep_name = profile.business_name if profile else current_user.full_name
    db.add(models.RepairStatusHistory(
        request_id=req.id,
        status="quote_provided",
        note=f"Quote of ₹{int(quote_in.amount)} submitted by {rep_name}.",
        created_by_user=rep_name,
    ))

    _create_notification(
        db,
        user_id=req.customer_id,
        title="New Repair Quotation Received",
        message=f"{rep_name} sent a quote of ₹{int(quote_in.amount)} for your {req.item_name} ({req.reference_no}).",
        link="/customer/bookings",
    )

    db.commit()
    db.refresh(quote)
    return format_quote_response(quote)


@router.post("/{request_id}/quotes/{quote_id}/approve", response_model=schemas.RepairRequestResponse)
def approve_quote(
    request_id: int,
    quote_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = _load_request(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    if req.customer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only the customer who created this request can approve a quote.")

    quote = (
        db.query(models.RepairQuote)
        .options(joinedload(models.RepairQuote.repairer))
        .filter(models.RepairQuote.id == quote_id, models.RepairQuote.request_id == request_id)
        .first()
    )
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found for this repair request.")

    if req.status not in ["quote_provided", "accepted", "pending"]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot approve quote when request status is '{req.status}'.",
        )

    if quote.status != "pending":
        raise HTTPException(status_code=400, detail=f"Quote has already been {quote.status}.")

    # Decline any other pending quotes for this request
    db.query(models.RepairQuote).filter(
        models.RepairQuote.request_id == req.id,
        models.RepairQuote.id != quote.id,
        models.RepairQuote.status == "pending",
    ).update({"status": "declined"})

    quote.status = "accepted"
    req.status = "customer_approved"
    req.repairer_id = quote.repairer_id

    db.add(models.RepairStatusHistory(
        request_id=req.id,
        status="customer_approved",
        note=f"Customer approved quote of ₹{int(quote.amount)}.",
        created_by_user=current_user.full_name,
    ))

    if quote.repairer:
        _create_notification(
            db,
            user_id=quote.repairer.user_id,
            title="Quotation Approved by Customer!",
            message=f"{current_user.full_name} approved your quote of ₹{int(quote.amount)} for {req.item_name} ({req.reference_no}).",
            link="/repairer/bookings",
        )

    db.commit()
    loaded = _load_request(db, req.id)
    return format_request_response(loaded)


@router.post("/{request_id}/quotes/{quote_id}/reject", response_model=schemas.RepairRequestResponse)
def reject_quote(
    request_id: int,
    quote_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = _load_request(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    if req.customer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only the customer who created this request can reject a quote.")

    quote = (
        db.query(models.RepairQuote)
        .options(joinedload(models.RepairQuote.repairer))
        .filter(models.RepairQuote.id == quote_id, models.RepairQuote.request_id == request_id)
        .first()
    )
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found for this repair request.")

    if quote.status != "pending":
        raise HTTPException(status_code=400, detail=f"Quote has already been {quote.status}.")

    quote.status = "declined"

    remaining_pending = (
        db.query(models.RepairQuote)
        .filter(
            models.RepairQuote.request_id == req.id,
            models.RepairQuote.id != quote.id,
            models.RepairQuote.status == "pending",
        )
        .count()
    )
    if remaining_pending == 0 and req.status == "quote_provided":
        req.status = "accepted" if req.repairer_id else "pending"

    db.add(models.RepairStatusHistory(
        request_id=req.id,
        status=req.status,
        note=f"Customer declined quote of ₹{int(quote.amount)}.",
        created_by_user=current_user.full_name,
    ))

    if quote.repairer:
        _create_notification(
            db,
            user_id=quote.repairer.user_id,
            title="Quotation Declined by Customer",
            message=f"{current_user.full_name} declined your quote of ₹{int(quote.amount)} for {req.item_name} ({req.reference_no}).",
            link="/repairer/requests",
        )

    db.commit()
    loaded = _load_request(db, req.id)
    return format_request_response(loaded)


@router.post("/{request_id}/reviews", response_model=schemas.ReviewResponse)
def submit_review(
    request_id: int,
    rev_in: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = db.query(models.RepairRequest).filter(models.RepairRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Repair request not found.")

    if req.customer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="You can only review your own completed repair bookings.")

    if req.status != "completed":
        raise HTTPException(status_code=400, detail="You can leave a review once the repair job is marked completed.")

    existing = (
        db.query(models.Review)
        .filter(models.Review.request_id == request_id, models.Review.customer_id == current_user.id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted a review for this repair request.")

    target_rep_id = req.repairer_id or rev_in.repairer_id
    rev = models.Review(
        request_id=request_id,
        customer_id=current_user.id,
        repairer_id=target_rep_id,
        customer_name=current_user.full_name,
        rating=max(1, min(5, rev_in.rating)),
        service_quality_rating=rev_in.service_quality_rating or rev_in.rating,
        worker_behaviour_rating=rev_in.worker_behaviour_rating or rev_in.rating,
        pricing_satisfaction_rating=rev_in.pricing_satisfaction_rating or rev_in.rating,
        comment=rev_in.comment.strip(),
    )
    db.add(rev)
    db.commit()
    db.refresh(rev)

    # Update repairer rating summary
    rep = db.query(models.RepairerProfile).filter(models.RepairerProfile.id == target_rep_id).first()
    if rep:
        all_revs = db.query(models.Review).filter(models.Review.repairer_id == target_rep_id).all()
        if all_revs:
            rep.review_count = max(rep.review_count, len(all_revs))
            avg = sum(r.rating for r in all_revs) / len(all_revs)
            rep.rating = round(avg, 1)
            db.commit()

    return rev

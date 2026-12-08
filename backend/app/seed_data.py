import json
from sqlalchemy.orm import Session
from app import models
from app.auth import get_password_hash

def seed_initial_data(db: Session):
    # Check if already seeded
    if db.query(models.User).first():
        return

    print("Seeding initial FixLocal Hyderabad database records...")

    # 1. Categories for Hyderabad marketplace
    categories_data = [
        ("Electrician", "electrician", "Switchboard fixes, short circuit detection, ceiling fan installation, wiring overhaul, MCB troubleshooting.", "Zap", "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500", 42),
        ("Plumber", "plumber", "Pipe leakage repair, tap & valve servicing, bathroom fittings, flush tank overhaul, motor water pipeline work.", "Droplets", "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500", 38),
        ("Carpenter", "carpenter", "Door lock & hinge repair, wardrobe sliding door adjustments, chair & table repairs, bed frame fixing.", "Hammer", "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=500", 29),
        ("Painter", "painter", "Wall touch-ups, waterproof damp patches, enamel wood coating, wall putty crack filling.", "Paintbrush", "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500", 21),
        ("AC Repair & Servicing", "ac-repair", "Split & window AC jet pump cleaning, gas refilling, compressor repair, PCB diagnostics, cooling troubleshooting.", "Wind", "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=500", 36),
        ("Washing Machine Repair", "washing-machine-repair", "Front load & top load drum alignment, spin motor troubleshooting, drain pump unclogging, water sensor fixes.", "RotateCw", "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=500", 24),
        ("Refrigerator Repair", "refrigerator-repair", "Single door & frost-free fridge repair, cooling coil replacement, thermostat fix, door gasket replacement.", "ThermometerSnowflake", "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=500", 22),
        ("Geyser & Water Heater", "geyser-repair", "Electric geyser element replacement, thermostat repair, water tank descaling, pressure valve replacement.", "Flame", "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500", 18),
        ("Water Purifier (RO) Repair", "water-purifier-repair", "RO membrane replacement, sediment & carbon filter renewal, booster pump repair, TDS calibration.", "ShieldCheck", "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=500", 27),
        ("Mobile Phone & Tablet Repair", "mobile-repair", "Screen/OLED replacement, battery swap, charging pin soldering, speaker/mic fix, liquid damage recovery.", "Smartphone", "https://images.unsplash.com/photo-1597740985671-2a8a3b805337?w=500", 45),
        ("Laptop & Desktop Repair", "laptop-repair", "Laptop screen replacement, keyboard fix, SSD & RAM upgrade, motherboard chip-level repair, OS recovery.", "Laptop", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500", 39),
        ("Television & CCTV Repair", "tv-cctv-repair", "LED/OLED TV backlight strip repair, display panel fix, power board repair, CCTV DVR/camera servicing.", "Tv", "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500", 20),
        ("Two-Wheeler Bike Mechanic", "bike-mechanic", "General motorcycle/scooter servicing, engine oil change, carburettor tuning, brake pad renewal, chain adjustment.", "Bike", "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=500", 34),
        ("Bicycle & Puncture Repair", "bicycle-repair", "Tubeless & tube puncture repair, gear indexing, brake cable replacement, wheel truing, chain lubrications.", "Disc", "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500", 25),
        ("Tailor & Garment Alteration", "tailor-garment-repair", "Zip replacement, garment resizing, kurti & shirt alterations, suit stitching, torn seam restoration.", "Scissors", "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=500", 31),
        ("Shoe & Leather Craft", "shoe-repair", "Shoe resoling, leather bag restitching, heel replacement, zipper replacement on backpacks and luggage.", "Footprints", "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500", 19),
    ]

    cats = []
    for name, slug, desc, icon, img, count in categories_data:
        c = models.RepairCategory(
            name=name, slug=slug, description=desc, icon_name=icon, image_url=img, active_repairers_count=count
        )
        db.add(c)
        cats.append(c)
    db.commit()

    # 2. Hyderabad Users
    customer_user = models.User(
        email="priya.sharma@example.com",
        hashed_password=get_password_hash("password123"),
        full_name="Priya Sharma",
        phone="+91 98765 43210",
        role="customer",
        avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    )
    repairer_user = models.User(
        email="srisai.electrician@example.com",
        hashed_password=get_password_hash("password123"),
        full_name="Sri Sai (Kukatpally)",
        phone="+91 98480 22331",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    )
    admin_user = models.User(
        email="admin@fixlocal.in",
        hashed_password=get_password_hash("admin12345"),
        full_name="FixLocal Admin (Hyderabad)",
        phone="+91 40 2345 6789",
        role="admin",
        avatar_url="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    )

    db.add_all([customer_user, repairer_user, admin_user])
    db.commit()

    # 3. Real Hyderabad Repairers (33 Specialists and Businesses)

    rep_user_1 = models.User(
        email="worker.1@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Ganesh (Electrician)",
        phone="+91 99486 12956",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_1)
    db.commit()
    db.refresh(rep_user_1)

    rep_profile_1 = models.RepairerProfile(
        user_id=rep_user_1.id,
        business_name="Ganesh Electrical Works",
        bio="Experienced local electrician with 12+ years serving Kukatpally, KPHB and surrounding colonies. Specializes in fan rewinding, meter wiring, home appliance electrical connections and fast emergency power breakdown resolution.",
        profile_image="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80",
        skills='["Ceiling Fan Rewinding", "Switchboard Repair", "MCB Troubleshooting", "Short Circuit Inspection", "Inverter Installation"]',
        service_city="Hyderabad, Telangana",
        locality="Kukatpally",
        service_address="Main Road, Near KPHB Metro Pillar 782, Kukatpally, Hyderabad",
        latitude=17.4875,
        longitude=78.4158,
        service_radius_km=15.0,
        rating=4.9,
        review_count=84,
        is_verified=True,
        years_experience=12,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99486 12956",
        whatsapp_number="+91 99486 12956",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_1.categories.append(cats[0])
    db.add(rep_profile_1)
    db.commit()

    rep_user_2 = models.User(
        email="worker.2@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Raju (Electrician)",
        phone="+91 99636 31943",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_2)
    db.commit()
    db.refresh(rep_user_2)

    rep_profile_2 = models.RepairerProfile(
        user_id=rep_user_2.id,
        business_name="Raju Electrical Solutions",
        bio="Certified residential electrician based in Madhapur serving Hitech City, Kondapur and Jubilee Hills. Reliable service for all types of home wiring, lighting retrofits and appliance electrical faults.",
        profile_image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        skills='["House Wiring", "Concealed Conduit Wiring", "LED False Ceiling Lights", "Geyser Power Setup", "Distribution Board"]',
        service_city="Hyderabad, Telangana",
        locality="Madhapur",
        service_address="Ayyappa Society 100ft Road, Madhapur, Hyderabad",
        latitude=17.4483,
        longitude=78.3915,
        service_radius_km=15.0,
        rating=4.8,
        review_count=62,
        is_verified=True,
        years_experience=10,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99636 31943",
        whatsapp_number="+91 99636 31943",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_2.categories.append(cats[0])
    db.add(rep_profile_2)
    db.commit()

    rep_user_3 = models.User(
        email="worker.3@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Saibaba (Electrician)",
        phone="+91 98483 27316",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_3)
    db.commit()
    db.refresh(rep_user_3)

    rep_profile_3 = models.RepairerProfile(
        user_id=rep_user_3.id,
        business_name="Saibaba Electrical & Inverter Works",
        bio="Senior master electrician with over 15 years in trade. Trusted neighborhood technician across Dilsukhnagar, Chaitanyapuri, and Kothapet for safe electrical upgrades, industrial rewinding and UPS setups.",
        profile_image="https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&auto=format&fit=crop&q=80",
        skills='["3-Phase Power Balancing", "Inverter UPS Fitting", "Exhaust & Ceiling Fans", "Earth Leakage Circuit Breaker", "Appliance Rewiring"]',
        service_city="Hyderabad, Telangana",
        locality="Dilsukhnagar",
        service_address="Opposite Venkatadri Theatre, Dilsukhnagar Main Road, Hyderabad",
        latitude=17.3688,
        longitude=78.5247,
        service_radius_km=15.0,
        rating=4.9,
        review_count=97,
        is_verified=True,
        years_experience=15,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 98483 27316",
        whatsapp_number="+91 98483 27316",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_3.categories.append(cats[0])
    db.add(rep_profile_3)
    db.commit()

    rep_user_4 = models.User(
        email="worker.4@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Anjaiah (Plumber)",
        phone="+91 99514 81317",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_4)
    db.commit()
    db.refresh(rep_user_4)

    rep_profile_4 = models.RepairerProfile(
        user_id=rep_user_4.id,
        business_name="Anjaiah Plumbing Services",
        bio="Prompt and dependable plumber serving Secunderabad, Marredpally and Trimulgherry. Equipped with specialized leak detectors and high-durability plumbing spares for quick household pipe restoration.",
        profile_image="https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=300&auto=format&fit=crop&q=80",
        skills='["Overhead Tank Ball Valve", "Tap & Shower Repair", "CPVC Pipe Joint Leakage", "Washbasin Trap Cleaning", "Geyser Water Inlets"]',
        service_city="Hyderabad, Telangana",
        locality="Secunderabad",
        service_address="Regimental Bazaar, Near Secunderabad Railway Station, Hyderabad",
        latitude=17.4399,
        longitude=78.4983,
        service_radius_km=15.0,
        rating=4.8,
        review_count=56,
        is_verified=True,
        years_experience=14,
        starting_price=180.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99514 81317",
        whatsapp_number="+91 99514 81317",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_4.categories.append(cats[1])
    db.add(rep_profile_4)
    db.commit()

    rep_user_5 = models.User(
        email="worker.5@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Jeelani (Plumber)",
        phone="+91 96184 80559",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1618042164219-62c820f10723?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_5)
    db.commit()
    db.refresh(rep_user_5)

    rep_profile_5 = models.RepairerProfile(
        user_id=rep_user_5.id,
        business_name="Jeelani Sanitary & Plumbing Works",
        bio="Expert in sanitary fittings and high-rise apartment plumbing. Servicing Mehdipatnam, Attapur and Masab Tank with emergency leak response and clean water pipeline installation.",
        profile_image="https://images.unsplash.com/photo-1618042164219-62c820f10723?w=300&auto=format&fit=crop&q=80",
        skills='["Flush Tank Overhaul", "Drainage Blockage Clearing", "Pressure Pump Repair", "Bathroom Diverter Fitting", "GI Pipe Replacement"]',
        service_city="Hyderabad, Telangana",
        locality="Mehdipatnam",
        service_address="P & T Colony, Near Rythu Bazaar, Mehdipatnam, Hyderabad",
        latitude=17.3916,
        longitude=78.44,
        service_radius_km=15.0,
        rating=4.8,
        review_count=49,
        is_verified=True,
        years_experience=11,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 96184 80559",
        whatsapp_number="+91 96184 80559",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_5.categories.append(cats[1])
    db.add(rep_profile_5)
    db.commit()

    rep_user_6 = models.User(
        email="worker.6@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Moinuddin (Plumber)",
        phone="+91 96528 62524",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_6)
    db.commit()
    db.refresh(rep_user_6)

    rep_profile_6 = models.RepairerProfile(
        user_id=rep_user_6.id,
        business_name="Moinuddin Pipeline & Motor Fitting",
        bio="Experienced plumbing contractor for luxury residences and commercial establishments in Banjara Hills and Jubilee Hills. Specialized in booster pumps, sensor taps and rainwater harvest connections.",
        profile_image="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=300&auto=format&fit=crop&q=80",
        skills='["Submersible Motor Pump Repair", "High-Pressure Water Pipelines", "Sanitary Ceramic Fixture Fixing", "Water Softener Line Setup"]',
        service_city="Hyderabad, Telangana",
        locality="Banjara Hills",
        service_address="Road No 10, Singada Basti, Banjara Hills, Hyderabad",
        latitude=17.4156,
        longitude=78.4357,
        service_radius_km=15.0,
        rating=4.9,
        review_count=73,
        is_verified=True,
        years_experience=16,
        starting_price=250.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 96528 62524",
        whatsapp_number="+91 96528 62524",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_6.categories.append(cats[1])
    db.add(rep_profile_6)
    db.commit()

    rep_user_7 = models.User(
        email="worker.7@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Abdul (Carpenter)",
        phone="+91 81799 47684",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_7)
    db.commit()
    db.refresh(rep_user_7)

    rep_profile_7 = models.RepairerProfile(
        user_id=rep_user_7.id,
        business_name="Abdul Wood Works & Furniture Repairs",
        bio="Traditional craftsman with generational expertise in solid teakwood, antique bed restoration, customized door frames, and precision lock alignments throughout the Hyderabad Old City area.",
        profile_image="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
        skills='["Antique Teakwood Restoring", "Wooden Door Shaving & Fitting", "Godrej Lock Installation", "Wardrobe Hinge Repair", "French Polishing"]',
        service_city="Hyderabad, Telangana",
        locality="Charminar",
        service_address="Moghalpura Road, Old City, Charminar, Hyderabad",
        latitude=17.3616,
        longitude=78.4747,
        service_radius_km=15.0,
        rating=4.9,
        review_count=92,
        is_verified=True,
        years_experience=18,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 81799 47684",
        whatsapp_number="+91 81799 47684",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_7.categories.append(cats[2])
    db.add(rep_profile_7)
    db.commit()

    rep_user_8 = models.User(
        email="worker.8@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Kiran (Carpenter)",
        phone="+91 90520 63397",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_8)
    db.commit()
    db.refresh(rep_user_8)

    rep_profile_8 = models.RepairerProfile(
        user_id=rep_user_8.id,
        business_name="Kiran Modular Furniture & Door Repairs",
        bio="Modern carpentry specialist for IT corridor apartments. Quick doorstep visits for stubborn sliding doors, broken hydraulic hinges, squeaky bed frames and modern modular kitchen hardware.",
        profile_image="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80",
        skills='["Modular Kitchen Telescopic Channels", "Sliding Wardrobe Rollers", "Bed Hydraulic Gas Lift Repair", "Laminate Pasting", "Cabinet Alignment"]',
        service_city="Hyderabad, Telangana",
        locality="Kondapur",
        service_address="Raghavaendra Colony, Near Botanical Garden, Kondapur, Hyderabad",
        latitude=17.4699,
        longitude=78.3578,
        service_radius_km=15.0,
        rating=4.8,
        review_count=51,
        is_verified=True,
        years_experience=9,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 90520 63397",
        whatsapp_number="+91 90520 63397",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_8.categories.append(cats[2])
    db.add(rep_profile_8)
    db.commit()

    rep_user_9 = models.User(
        email="worker.9@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Nagaraj (Carpenter)",
        phone="+91 99483 31989",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_9)
    db.commit()
    db.refresh(rep_user_9)

    rep_profile_9 = models.RepairerProfile(
        user_id=rep_user_9.id,
        business_name="Nagaraj Carpentry Services",
        bio="Honest and thorough carpenter serving Uppal, Habsiguda, and Ramanthapur. Experienced in repairing wobbling chairs, dining tables, wooden window frames, and termite-damaged panels.",
        profile_image="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80",
        skills='["Wooden Window Mesh Fixing", "Dining Table Structural Balancing", "Sofa Framework Repair", "Plywood Partition Work"]',
        service_city="Hyderabad, Telangana",
        locality="Uppal",
        service_address="Survey of India Colony, Uppal Ring Road, Hyderabad",
        latitude=17.4022,
        longitude=78.5601,
        service_radius_km=15.0,
        rating=4.8,
        review_count=46,
        is_verified=True,
        years_experience=13,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99483 31989",
        whatsapp_number="+91 99483 31989",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_9.categories.append(cats[2])
    db.add(rep_profile_9)
    db.commit()

    rep_user_10 = models.User(
        email="worker.10@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Dandu Ram (Painter)",
        phone="+91 99896 36822",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_10)
    db.commit()
    db.refresh(rep_user_10)

    rep_profile_10 = models.RepairerProfile(
        user_id=rep_user_10.id,
        business_name="Dandu Ram Painting & Waterproofing",
        bio="Skilled painter and damp proofing specialist. Restores monsoon moisture damage, applies waterproof primers and executes pristine wall touch-ups across Begumpet and Ameerpet.",
        profile_image="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80",
        skills='["Damp Wall Chemical Sealing", "Putty & Crack Fill", "Enamel Polish on Doors", "Interior Royal Emulsion", "Ceiling Peeling Fix"]',
        service_city="Hyderabad, Telangana",
        locality="Begumpet",
        service_address="Prakash Nagar, Near Airport Road, Begumpet, Hyderabad",
        latitude=17.4448,
        longitude=78.4682,
        service_radius_km=15.0,
        rating=4.8,
        review_count=68,
        is_verified=True,
        years_experience=15,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99896 36822",
        whatsapp_number="+91 99896 36822",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_10.categories.append(cats[3])
    db.add(rep_profile_10)
    db.commit()

    rep_user_11 = models.User(
        email="worker.11@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Das Painter",
        phone="+91 75693 39192",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_11)
    db.commit()
    db.refresh(rep_user_11)

    rep_profile_11 = models.RepairerProfile(
        user_id=rep_user_11.id,
        business_name="Das Professional Painting Services",
        bio="High-end painting and architectural surface finishing contractor. Known for clean drop-sheet coverage, dust-free sander machines, and premium texture paint applications in Jubilee Hills & Film Nagar.",
        profile_image="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
        skills='["Texture Wall Designs", "Exterior Weather-Shield Paint", "Melamine Wood Finishing", "Metal Grill Anti-Rust Coating"]',
        service_city="Hyderabad, Telangana",
        locality="Jubilee Hills",
        service_address="Road No 36, Near Metro Station, Jubilee Hills, Hyderabad",
        latitude=17.4319,
        longitude=78.4073,
        service_radius_km=15.0,
        rating=4.9,
        review_count=57,
        is_verified=True,
        years_experience=12,
        starting_price=350.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 75693 39192",
        whatsapp_number="+91 75693 39192",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_11.categories.append(cats[3])
    db.add(rep_profile_11)
    db.commit()

    rep_user_12 = models.User(
        email="worker.12@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Maladri Maistry (Mason)",
        phone="+91 99481 31290",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_12)
    db.commit()
    db.refresh(rep_user_12)

    rep_profile_12 = models.RepairerProfile(
        user_id=rep_user_12.id,
        business_name="Maladri Maistry Masonry & Tiling Works",
        bio="Master civil mason with 20+ years handling floor tile replacement, granite kitchen counter re-fixing, wall cracks plastering, and balcony rainwater slope repairs.",
        profile_image="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300&auto=format&fit=crop&q=80",
        skills='["Broken Floor Tile Replacement", "Bathroom Floor Slope Redoing", "Brickwork & Cement Plastering", "Water Tank Sump Cleaning & Plaster"]',
        service_city="Hyderabad, Telangana",
        locality="Malkajgiri",
        service_address="Anandbagh Main Road, Malkajgiri, Hyderabad",
        latitude=17.4516,
        longitude=78.5312,
        service_radius_km=15.0,
        rating=4.9,
        review_count=79,
        is_verified=True,
        years_experience=20,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99481 31290",
        whatsapp_number="+91 99481 31290",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_12.categories.append(cats[2])
    db.add(rep_profile_12)
    db.commit()

    rep_user_13 = models.User(
        email="worker.13@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Sri Balaji Techno Service",
        phone="+91 96527 77436",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_13)
    db.commit()
    db.refresh(rep_user_13)

    rep_profile_13 = models.RepairerProfile(
        user_id=rep_user_13.id,
        business_name="Sri Balaji Techno Service (Kukatpally)",
        bio="Full-scale home appliance repair hub in Kukatpally. Specialized in all leading brands (LG, Samsung, Whirlpool, Daikin, Voltas) for AC jet wash, front-load washer gearbox overhaul, and fridge cooling recovery.",
        profile_image="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80",
        skills='["Split & Window AC Servicing", "Washing Machine Drum & Motor Repair", "Double Door Refrigerator Gas Charging", "Inverter PCB Repair"]',
        service_city="Hyderabad, Telangana",
        locality="Kukatpally",
        service_address="KPHB Colony 4th Phase, Beside Forum Mall Road, Kukatpally, Hyderabad",
        latitude=17.4933,
        longitude=78.3989,
        service_radius_km=15.0,
        rating=4.9,
        review_count=112,
        is_verified=True,
        years_experience=11,
        starting_price=350.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 96527 77436",
        whatsapp_number="+91 96527 77436",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_13.categories.append(cats[4])
    db.add(rep_profile_13)
    db.commit()

    rep_user_14 = models.User(
        email="worker.14@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="IS Cool Line System",
        phone="+91 80086 55084",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_14)
    db.commit()
    db.refresh(rep_user_14)

    rep_profile_14 = models.RepairerProfile(
        user_id=rep_user_14.id,
        business_name="IS Cool Line System (Masab Tank)",
        bio="Central Hyderabad appliance clinic with genuine spare parts warranty. Expertise in semi-automatic and fully automatic washing machines, deep freezers, inverter refrigerators and commercial AC systems.",
        profile_image="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80",
        skills='["Washing Machine Spin Motor", "Refrigerator Frost Build-up Removal", "AC Compressor Replacement", "Copper Coil Leak Brazing"]',
        service_city="Hyderabad, Telangana",
        locality="Masab Tank",
        service_address="Opposite JNTU College of Fine Arts, Masab Tank, Hyderabad",
        latitude=17.397,
        longitude=78.4503,
        service_radius_km=15.0,
        rating=4.8,
        review_count=88,
        is_verified=True,
        years_experience=14,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 80086 55084",
        whatsapp_number="+91 80086 55084",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_14.categories.append(cats[4])
    db.add(rep_profile_14)
    db.commit()

    rep_user_15 = models.User(
        email="worker.15@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="AC Ganesh",
        phone="+91 99495 87379",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_15)
    db.commit()
    db.refresh(rep_user_15)

    rep_profile_15 = models.RepairerProfile(
        user_id=rep_user_15.id,
        business_name="AC Ganesh Climate Care",
        bio="Dedicated air conditioning technician for Madinaguda, Chanda Nagar, and BHEL township. Fast doorstep service for low cooling, water dripping, burning capacitor smells, and seasonal routine maintenance.",
        profile_image="https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=300&auto=format&fit=crop&q=80",
        skills='["Split AC Jet Pressure Pump Cleaning", "R32 / R410A Refrigerant Refill", "Copper Pipe Flaring & Welding", "Outdoor Unit Fan Motor Fix"]',
        service_city="Hyderabad, Telangana",
        locality="Madinaguda",
        service_address="BHEL HIG-2, Near Deepthisri Nagar, Madinaguda, Hyderabad",
        latitude=17.502,
        longitude=78.33,
        service_radius_km=15.0,
        rating=4.8,
        review_count=64,
        is_verified=True,
        years_experience=10,
        starting_price=400.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99495 87379",
        whatsapp_number="+91 99495 87379",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_15.categories.append(cats[4])
    db.add(rep_profile_15)
    db.commit()

    rep_user_16 = models.User(
        email="worker.16@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Durga Prasad (AC Technician)",
        phone="+91 93989 61343",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1530268729831-4b0b9e170218?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_16)
    db.commit()
    db.refresh(rep_user_16)

    rep_profile_16 = models.RepairerProfile(
        user_id=rep_user_16.id,
        business_name="Durga Prasad AC Repair Hub",
        bio="Trusted technician covering North Hyderabad, Bolarum, Alwal, and Yapral. Certified in micro-processor inverter AC troubleshooting, PCB replacement, and emergency compressor troubleshooting.",
        profile_image="https://images.unsplash.com/photo-1530268729831-4b0b9e170218?w=300&auto=format&fit=crop&q=80",
        skills='["Inverter AC PCB Micro-electronics", "Condenser Coil Descaling", "Thermostat & Sensor Calibration", "AC Disassembly & Shifting"]',
        service_city="Hyderabad, Telangana",
        locality="Bolarum",
        service_address="Old Alwal Road, Near Bolarum Railway Gate, Hyderabad",
        latitude=17.5256,
        longitude=78.5133,
        service_radius_km=15.0,
        rating=4.7,
        review_count=43,
        is_verified=True,
        years_experience=9,
        starting_price=350.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 93989 61343",
        whatsapp_number="+91 93989 61343",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_16.categories.append(cats[4])
    db.add(rep_profile_16)
    db.commit()

    rep_user_17 = models.User(
        email="worker.17@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Md Imran (AC Technician)",
        phone="+91 62819 94041",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_17)
    db.commit()
    db.refresh(rep_user_17)

    rep_profile_17 = models.RepairerProfile(
        user_id=rep_user_17.id,
        business_name="Imran Air Conditioning Solutions",
        bio="Experienced HVAC specialist in Tolichowki, Manikonda and Mehdipatnam. Quick turnaround, transparent pricing, and 60-day gas refill leakage guarantee on all split AC servicing.",
        profile_image="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=300&auto=format&fit=crop&q=80",
        skills='["Multi-Split AC Jet Service", "Freon Gas Leak Test under Nitrogen", "AC Blower Fan Replacement", "Remote Receiver Sensor Fix"]',
        service_city="Hyderabad, Telangana",
        locality="Tolichowki",
        service_address="Shaikpet Nala Road, Tolichowki, Hyderabad",
        latitude=17.4011,
        longitude=78.4138,
        service_radius_km=15.0,
        rating=4.9,
        review_count=75,
        is_verified=True,
        years_experience=11,
        starting_price=400.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 62819 94041",
        whatsapp_number="+91 62819 94041",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_17.categories.append(cats[4])
    db.add(rep_profile_17)
    db.commit()

    rep_user_18 = models.User(
        email="worker.18@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Mobile Repair Point",
        phone="+91 90308 14424",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_18)
    db.commit()
    db.refresh(rep_user_18)

    rep_profile_18 = models.RepairerProfile(
        user_id=rep_user_18.id,
        business_name="Mobile Repair Point (Manikonda)",
        bio="Specialized smartphone diagnostic lab in Manikonda. Screen replacement in 45 minutes, battery replacement with original warranty, and micro-component board repair for iPhone, OnePlus, Samsung and Xiaomi.",
        profile_image="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=300&auto=format&fit=crop&q=80",
        skills='["AMOLED & OLED Display Replacement", "Battery Health Calibration", "Type-C / Lightning Port Soldering", "Water Damage Recovery"]',
        service_city="Hyderabad, Telangana",
        locality="Manikonda",
        service_address="Puppalaguda Main Road, Manikonda, Hyderabad",
        latitude=17.4005,
        longitude=78.3794,
        service_radius_km=15.0,
        rating=4.8,
        review_count=58,
        is_verified=True,
        years_experience=8,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 90308 14424",
        whatsapp_number="+91 90308 14424",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_18.categories.append(cats[9])
    db.add(rep_profile_18)
    db.commit()

    rep_user_19 = models.User(
        email="worker.19@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="A2Z Mobile Service Center",
        phone="+91 70939 77274",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_19)
    db.commit()
    db.refresh(rep_user_19)

    rep_profile_19 = models.RepairerProfile(
        user_id=rep_user_19.id,
        business_name="A2Z Mobile Service Center (KPHB)",
        bio="High-tech clean mobile workstation in KPHB. Equipped with bubble remover, OCA laminating machine, and original quality displays for same-day mobile repair.",
        profile_image="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80",
        skills='["Touch Glass OCA Lamination", "Microphone & Speaker Buzz Fix", "Motherboard Short Circuit Removal", "Software Flashing & Unlock"]',
        service_city="Hyderabad, Telangana",
        locality="KPHB",
        service_address="Road No 1, Near KPHB Metro Pillar 790, Hyderabad",
        latitude=17.4933,
        longitude=78.3989,
        service_radius_km=15.0,
        rating=4.9,
        review_count=94,
        is_verified=True,
        years_experience=10,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 70939 77274",
        whatsapp_number="+91 70939 77274",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_19.categories.append(cats[9])
    db.add(rep_profile_19)
    db.commit()

    rep_user_20 = models.User(
        email="worker.20@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Anand Mobile Care",
        phone="+91 93931 23446",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_20)
    db.commit()
    db.refresh(rep_user_20)

    rep_profile_20 = models.RepairerProfile(
        user_id=rep_user_20.id,
        business_name="Anand Mobile Care (RTC X Roads)",
        bio="Renowned electronics technician serving RTC X Roads, Musheerabad and Chikkadpally for over 14 years. Chip-level expertise for smartphones that other shops declare unfixable.",
        profile_image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        skills='["Chip-Level IC Soldering", "Dead Phone Boot Loop Fix", "Network Antenna Replacement", "Fingerprint Sensor Repair"]',
        service_city="Hyderabad, Telangana",
        locality="RTC X Roads",
        service_address="Near Sandhya 70mm Theatre, RTC X Roads, Hyderabad",
        latitude=17.4082,
        longitude=78.4983,
        service_radius_km=15.0,
        rating=4.9,
        review_count=106,
        is_verified=True,
        years_experience=14,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 93931 23446",
        whatsapp_number="+91 93931 23446",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_20.categories.append(cats[9])
    db.add(rep_profile_20)
    db.commit()

    rep_user_21 = models.User(
        email="worker.21@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Laptop Repair Now",
        phone="+91 77998 66466",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_21)
    db.commit()
    db.refresh(rep_user_21)

    rep_profile_21 = models.RepairerProfile(
        user_id=rep_user_21.id,
        business_name="Laptop Repair Now (Madhapur)",
        bio="Premium laptop repair lab for corporate professionals in Madhapur and Hitech City. Fast diagnosis of liquid spills, overheating fans, broken screens, and corrupted operating systems.",
        profile_image="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80",
        skills='["MacBook Logic Board Micro-soldering", "Broken Laptop Hinge Rework", "Keyboard & Trackpad Swaps", "NVMe SSD Upgrade & Data Cloning"]',
        service_city="Hyderabad, Telangana",
        locality="Madhapur",
        service_address="Near D-Mart, Kavuri Hills, Madhapur, Hyderabad",
        latitude=17.4483,
        longitude=78.3915,
        service_radius_km=15.0,
        rating=4.9,
        review_count=118,
        is_verified=True,
        years_experience=12,
        starting_price=350.0,
        visiting_charge=250.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 77998 66466",
        whatsapp_number="+91 77998 66466",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_21.categories.append(cats[10])
    db.add(rep_profile_21)
    db.commit()

    rep_user_22 = models.User(
        email="worker.22@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Laptop Service World",
        phone="+91 99638 28863",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_22)
    db.commit()
    db.refresh(rep_user_22)

    rep_profile_22 = models.RepairerProfile(
        user_id=rep_user_22.id,
        business_name="Laptop Service World (Kukatpally)",
        bio="Authorized brand-compatible service provider in Kukatpally. Over 15,000 laptops restored since 2011. Certified technicians for Dell, HP, Lenovo, Acer, Asus and Apple laptops.",
        profile_image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
        skills='["Laptop Motherboard BGA Reballing", "Display Screen Replacement", "Power Jack DC Pin Soldering", "Thermal Heatsink Overhaul"]',
        service_city="Hyderabad, Telangana",
        locality="Kukatpally",
        service_address="Beside JNTU College Road, KPHB Phase 1, Hyderabad",
        latitude=17.4875,
        longitude=78.4158,
        service_radius_km=15.0,
        rating=4.9,
        review_count=142,
        is_verified=True,
        years_experience=15,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99638 28863",
        whatsapp_number="+91 99638 28863",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_22.categories.append(cats[10])
    db.add(rep_profile_22)
    db.commit()

    rep_user_23 = models.User(
        email="worker.23@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="United Computer Services",
        phone="+91 81259 98576",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_23)
    db.commit()
    db.refresh(rep_user_23)

    rep_profile_23 = models.RepairerProfile(
        user_id=rep_user_23.id,
        business_name="United Computer Services (Gachibowli)",
        bio="Desktop and laptop technical specialists in Gachibowli and Financial District. On-site engineer visits for startup offices and residential towers with same-day hardware resolution.",
        profile_image="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
        skills='["Custom PC Troubleshooting", "SMPS Power Supply Repair", "Data Recovery from Dead HDD/SSD", "BIOS Chip Reprogramming"]',
        service_city="Hyderabad, Telangana",
        locality="Gachibowli",
        service_address="Telecom Nagar, Near Gachibowli Flyover, Hyderabad",
        latitude=17.4401,
        longitude=78.3489,
        service_radius_km=15.0,
        rating=4.8,
        review_count=67,
        is_verified=True,
        years_experience=11,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 81259 98576",
        whatsapp_number="+91 81259 98576",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_23.categories.append(cats[10])
    db.add(rep_profile_23)
    db.commit()

    rep_user_24 = models.User(
        email="worker.24@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Md Ayub Carpenter",
        phone="+91 90528 91705",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_24)
    db.commit()
    db.refresh(rep_user_24)

    rep_profile_24 = models.RepairerProfile(
        user_id=rep_user_24.id,
        business_name="Md Ayub Carpenter (Toli Chowki)",
        bio="Dedicated neighborhood carpenter in Tolichowki and Shaikpet. Specializes in fixing sagging doors, noisy beds, broken drawer runners, and general residential woodwork.",
        profile_image="https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&auto=format&fit=crop&q=80",
        skills='["Wooden Wardrobe Door Alignment", "Bed Framework Strengthening", "Kitchen Cabinet Hinge Repair", "Teakwood Polishing"]',
        service_city="Hyderabad, Telangana",
        locality="Tolichowki",
        service_address="Paramount Hills, Tolichowki, Hyderabad",
        latitude=17.4011,
        longitude=78.4138,
        service_radius_km=15.0,
        rating=4.8,
        review_count=54,
        is_verified=True,
        years_experience=13,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 90528 91705",
        whatsapp_number="+91 90528 91705",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_24.categories.append(cats[2])
    db.add(rep_profile_24)
    db.commit()

    rep_user_25 = models.User(
        email="worker.25@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Ahmed Interior Contractor",
        phone="+91 81870 72847",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_25)
    db.commit()
    db.refresh(rep_user_25)

    rep_profile_25 = models.RepairerProfile(
        user_id=rep_user_25.id,
        business_name="Ahmed Interior Contractor (Neredmet)",
        bio="Carpentry and interior contractor serving Secunderabad, Sainikpuri and Neredmet. Focus on extending furniture lifecycle through structural reinforcement and modern hardware upgrades.",
        profile_image="https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=300&auto=format&fit=crop&q=80",
        skills='["Modular Woodwork Renovation", "Gypsum / Wooden False Ceiling Touch-up", "Custom Shelving Units", "Laminate Restoration"]',
        service_city="Hyderabad, Telangana",
        locality="Neredmet",
        service_address="Defence Colony, Neredmet X Roads, Secunderabad, Hyderabad",
        latitude=17.4764,
        longitude=78.5372,
        service_radius_km=15.0,
        rating=4.9,
        review_count=71,
        is_verified=True,
        years_experience=16,
        starting_price=300.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 81870 72847",
        whatsapp_number="+91 81870 72847",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_25.categories.append(cats[2])
    db.add(rep_profile_25)
    db.commit()

    rep_user_26 = models.User(
        email="worker.26@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Sri Siddivinayaka Furniture",
        phone="+91 99669 99429",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_26)
    db.commit()
    db.refresh(rep_user_26)

    rep_profile_26 = models.RepairerProfile(
        user_id=rep_user_26.id,
        business_name="Sri Siddivinayaka Furniture (Miyapur)",
        bio="Complete furniture clinic in Miyapur. Restores worn-out sofas, sagging cushions, creaking cots, and scratched wooden dining tables to showroom condition.",
        profile_image="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80",
        skills='["Sofa Re-foaming & Fabric Change", "Dining Table Structural Balancing", "Recliner Spring & Lever Repair", "Teak Polish"]',
        service_city="Hyderabad, Telangana",
        locality="Miyapur",
        service_address="Allwyn X Roads, Miyapur, Hyderabad",
        latitude=17.4969,
        longitude=78.3614,
        service_radius_km=15.0,
        rating=4.8,
        review_count=63,
        is_verified=True,
        years_experience=14,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99669 99429",
        whatsapp_number="+91 99669 99429",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_26.categories.append(cats[2])
    db.add(rep_profile_26)
    db.commit()

    rep_user_27 = models.User(
        email="worker.27@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Firdous Lock Repairing",
        phone="+91 99125 22835",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_27)
    db.commit()
    db.refresh(rep_user_27)

    rep_profile_27 = models.RepairerProfile(
        user_id=rep_user_27.id,
        business_name="Firdous Lock Repairing & Key Works",
        bio="Master locksmith and safe mechanism expert in Nampally and Abids. Unlocks jammed main door locks, replaces worn tumblers and cuts duplicate keys on site.",
        profile_image="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80",
        skills='["Godrej Rim Lock Servicing", "Door Handle Mortise Lock Repair", "Emergency Door Opening", "Iron Safe Lock Repair"]',
        service_city="Hyderabad, Telangana",
        locality="Nampally",
        service_address="Station Road, Near Nampally Railway Station, Hyderabad",
        latitude=17.3923,
        longitude=78.4682,
        service_radius_km=15.0,
        rating=4.9,
        review_count=82,
        is_verified=True,
        years_experience=17,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 99125 22835",
        whatsapp_number="+91 99125 22835",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_27.categories.append(cats[2])
    db.add(rep_profile_27)
    db.commit()

    rep_user_28 = models.User(
        email="worker.28@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="ANS Professional Key Maker",
        phone="+91 94949 00971",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_28)
    db.commit()
    db.refresh(rep_user_28)

    rep_profile_28 = models.RepairerProfile(
        user_id=rep_user_28.id,
        business_name="ANS Professional Key Maker & Locksmith",
        bio="Mobile locksmith serving Shaikpet, Jubilee Hills and Manikonda. Precision laser key duplication, car lock repair, and residential digital door lock battery/hardware troubleshooting.",
        profile_image="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80",
        skills='["Computerized Key Cutting", "Car Remote & Immobilizer Key", "Main Gate Deadbolt Fix", "Office Cupboard Key Duplication"]',
        service_city="Hyderabad, Telangana",
        locality="Shaikpet",
        service_address="Main Road, Beside Dargah, Shaikpet, Hyderabad",
        latitude=17.4125,
        longitude=78.397,
        service_radius_km=15.0,
        rating=4.8,
        review_count=69,
        is_verified=True,
        years_experience=12,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 94949 00971",
        whatsapp_number="+91 94949 00971",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_28.categories.append(cats[2])
    db.add(rep_profile_28)
    db.commit()

    rep_user_29 = models.User(
        email="worker.29@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Pest Control Services Chandanagar",
        phone="+91 88970 12091",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_29)
    db.commit()
    db.refresh(rep_user_29)

    rep_profile_29 = models.RepairerProfile(
        user_id=rep_user_29.id,
        business_name="FixLocal Certified Pest Control (Chandanagar)",
        bio="Certified eco-friendly pest control and wood preservation service in Chandanagar and Lingampally. Odourless, non-toxic formulations safe for children and pets with 1-year termite warranty.",
        profile_image="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
        skills='["Herbal Cockroach Gel Treatment", "Anti-Termite Wood Drilling", "Bed Bug Thermal Treatment", "Rodent Proofing Mesh"]',
        service_city="Hyderabad, Telangana",
        locality="Chandanagar",
        service_address="PJR Enclave Road, Chandanagar, Hyderabad",
        latitude=17.4932,
        longitude=78.3243,
        service_radius_km=15.0,
        rating=4.8,
        review_count=48,
        is_verified=True,
        years_experience=10,
        starting_price=450.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 88970 12091",
        whatsapp_number="+91 88970 12091",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_29.categories.append(cats[1])
    db.add(rep_profile_29)
    db.commit()

    rep_user_30 = models.User(
        email="worker.30@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Pest Control Services RC Puram",
        phone="+91 93928 30409",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_30)
    db.commit()
    db.refresh(rep_user_30)

    rep_profile_30 = models.RepairerProfile(
        user_id=rep_user_30.id,
        business_name="FixLocal Certified Pest Control (RC Puram)",
        bio="Industrial and domestic pest management service covering RC Puram, Patancheru and Beeramguda. Highly trained staff with government approved pest solutions.",
        profile_image="https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300&auto=format&fit=crop&q=80",
        skills='["Pre-Construction Soil Treatment", "Wooden Wardrobe Termite Eradication", "Mosquito Misting", "Pigeon Netting Installation"]',
        service_city="Hyderabad, Telangana",
        locality="RC Puram",
        service_address="BHEL Township, RC Puram, Hyderabad",
        latitude=17.5186,
        longitude=78.2936,
        service_radius_km=15.0,
        rating=4.7,
        review_count=42,
        is_verified=True,
        years_experience=11,
        starting_price=450.0,
        visiting_charge=200.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 93928 30409",
        whatsapp_number="+91 93928 30409",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_30.categories.append(cats[1])
    db.add(rep_profile_30)
    db.commit()

    rep_user_31 = models.User(
        email="worker.31@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Global Technology Home Repairs",
        phone="+91 77805 17507",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_31)
    db.commit()
    db.refresh(rep_user_31)

    rep_profile_31 = models.RepairerProfile(
        user_id=rep_user_31.id,
        business_name="Global Technology Multi-Service (Borabanda)",
        bio="All-in-one home maintenance collective in Borabanda and Motinagar. Skilled repair technicians for everyday electrical problems, washing machine spin issues, and microwave ovens.",
        profile_image="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80",
        skills='["Multi-Brand Washing Machine Service", "Microwave Magnetron Repair", "Geyser Heating Coil Fix", "Electric Switchboard Troubleshooting"]',
        service_city="Hyderabad, Telangana",
        locality="Borabanda",
        service_address="Site-3, Near Water Tank, Borabanda, Hyderabad",
        latitude=17.4589,
        longitude=78.4124,
        service_radius_km=15.0,
        rating=4.8,
        review_count=65,
        is_verified=True,
        years_experience=12,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 77805 17507",
        whatsapp_number="+91 77805 17507",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_31.categories.append(cats[0])
    db.add(rep_profile_31)
    db.commit()

    rep_user_32 = models.User(
        email="worker.32@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="Manoj Manpower & Home Services",
        phone="+91 95534 09500",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_32)
    db.commit()
    db.refresh(rep_user_32)

    rep_profile_32 = models.RepairerProfile(
        user_id=rep_user_32.id,
        business_name="Manoj Manpower & Maintenance (Vanasthalipuram)",
        bio="Comprehensive maintenance agency for Vanasthalipuram, Hayathnagar, and LB Nagar. Verified electricians and plumbers for rapid residential repair visits.",
        profile_image="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80",
        skills='["Plumbing Pipeline Maintenance", "Electrical Short Circuit Clearing", "Water Motor Overhaul", "Household Fixture Installation"]',
        service_city="Hyderabad, Telangana",
        locality="Vanasthalipuram",
        service_address="Reddy Enclave, Near Rythu Bazaar, Vanasthalipuram, Hyderabad",
        latitude=17.3324,
        longitude=78.5678,
        service_radius_km=15.0,
        rating=4.7,
        review_count=53,
        is_verified=True,
        years_experience=10,
        starting_price=200.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 95534 09500",
        whatsapp_number="+91 95534 09500",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_32.categories.append(cats[0])
    db.add(rep_profile_32)
    db.commit()

    rep_user_33 = models.User(
        email="worker.33@fixlocal.in",
        hashed_password=get_password_hash("password123"),
        full_name="SH Repair Services",
        phone="+91 88858 38205",
        role="repairer",
        avatar_url="https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=300&auto=format&fit=crop&q=80",
    )
    db.add(rep_user_33)
    db.commit()
    db.refresh(rep_user_33)

    rep_profile_33 = models.RepairerProfile(
        user_id=rep_user_33.id,
        business_name="SH Repair Services (Manikonda)",
        bio="Multi-category technical service center in Manikonda. Fast turnaround for appliances, air conditioning, and personal electronics with upfront pricing and warranty.",
        profile_image="https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=300&auto=format&fit=crop&q=80",
        skills='["Multi-Appliance Servicing", "AC Emergency Cooling Restoration", "Smartphone Screen Fitting", "LED TV Power Board Repair"]',
        service_city="Hyderabad, Telangana",
        locality="Manikonda",
        service_address="Secretariat Colony, Manikonda, Hyderabad",
        latitude=17.4005,
        longitude=78.3794,
        service_radius_km=15.0,
        rating=4.8,
        review_count=61,
        is_verified=True,
        years_experience=9,
        starting_price=250.0,
        visiting_charge=150.0,
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="+91 88858 38205",
        whatsapp_number="+91 88858 38205",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    rep_profile_33.categories.append(cats[0])
    db.add(rep_profile_33)
    db.commit()

    # 4. Sample Repair Request
    req1 = models.RepairRequest(
        reference_no="FL-HYD-4011",
        customer_id=customer_user.id,
        category_id=cats[0].id,
        repairer_id=rep_profile_1.id,
        title="Ceiling Fan Sputtering & Speed Regulator Issue",
        item_name="Havells 1200mm Ceiling Fan",
        item_age_years=3,
        damage_description="Fan is humming loudly on speed 3 & 4 and wobbling. It spins very slowly on speed 1. Capacitor likely needs replacement.",
        location_city="Hyderabad, Telangana",
        service_type="home_service",
        contact_preference="phone",
        status="in_progress",
    )
    db.add(req1)
    db.commit()

    # Quote in ₹
    quote1 = models.RepairQuote(
        request_id=req1.id,
        repairer_id=rep_profile_1.id,
        amount=380.0,
        estimated_days=1,
        note="Includes high-grade 2.5mfd capacitor replacement, canopy re-alignment, and ball-bearing greasing with 30-day warranty.",
        status="accepted",
    )
    db.add(quote1)

    # Status History
    db.add(models.RepairStatusHistory(
        request_id=req1.id,
        status="pending",
        note="Booking submitted by customer Priya Sharma.",
        created_by_user="Priya Sharma",
    ))
    db.add(models.RepairStatusHistory(
        request_id=req1.id,
        status="quote_provided",
        note="Quotation of ₹380 submitted by technician.",
        created_by_user="Sri Sai Electricals",
    ))
    db.add(models.RepairStatusHistory(
        request_id=req1.id,
        status="in_progress",
        note="Electrician arrived at KPHB Phase 3; repair underway.",
        created_by_user="Sri Sai Electricals",
    ))

    # Review
    rev = models.Review(
        request_id=req1.id,
        customer_id=customer_user.id,
        repairer_id=rep_profile_1.id,
        customer_name="Priya Sharma",
        rating=5,
        comment="Sri Sai Electricals arrived within 45 minutes in KPHB. Very polite, replaced the fan capacitor on the spot for ₹380. Saved buying a new ₹2,500 fan!",
    )
    db.add(rev)
    db.commit()

    print("Initial Hyderabad seed data committed.")

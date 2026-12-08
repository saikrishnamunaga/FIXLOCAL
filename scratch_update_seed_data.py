import json
from scratch_update_mockdata import workers

seed_path = "D:/local project/backend/app/seed_data.py"
with open(seed_path, "r", encoding="utf-8") as f:
    code = f.read()

# Generate python records for workers in seed_data.py
seed_workers_code = []
for idx, w in enumerate(workers):
    u_var = f"rep_user_{w['id']}"
    p_var = f"rep_profile_{w['id']}"
    cat_idx = w['category_indices'][0]
    email = f"worker.{w['id']}@fixlocal.in"
    skills_json = json.dumps(w['skills'])
    clean_bio = w['bio'].replace('"', '\\"')
    clean_addr = w['address'].replace('"', '\\"')
    
    snippet = f"""
    {u_var} = models.User(
        email="{email}",
        hashed_password=get_password_hash("password123"),
        full_name="{w['name']}",
        phone="{w['phone']}",
        role="repairer",
        avatar_url="{w['img']}",
    )
    db.add({u_var})
    db.commit()
    db.refresh({u_var})

    {p_var} = models.RepairerProfile(
        user_id={u_var}.id,
        business_name="{w['business']}",
        bio="{clean_bio}",
        profile_image="{w['img']}",
        skills='{skills_json}',
        service_city="Hyderabad, Telangana",
        locality="{w['locality']}",
        service_address="{clean_addr}",
        latitude={w['lat']},
        longitude={w['lng']},
        service_radius_km=15.0,
        rating={w['rating']},
        review_count={w['reviews']},
        is_verified=True,
        years_experience={w['exp']},
        starting_price={float(w['start_price'])},
        visiting_charge={float(w['visit_charge'])},
        home_service_available=True,
        shop_service_available=True,
        working_hours="Mon-Sun: 8:30 AM - 8:30 PM",
        phone_public="{w['phone']}",
        whatsapp_number="{w['phone']}",
        languages="Telugu, Hindi, English",
        is_available=True,
    )
    {p_var}.categories.append(cats[{cat_idx}])
    db.add({p_var})
    db.commit()
"""
    seed_workers_code.append(snippet)

full_seed_workers = "".join(seed_workers_code)

# Replace lines 71 to 95 in seed_data.py
import re
target_pattern = r"# 3\. Repairer Profile for Sri Sai Electricals in Kukatpally.*?db\.commit\(\)\n\n    # 4\. Sample Repair Request"
replacement = f"# 3. Real Hyderabad Repairers (33 Specialists and Businesses)\n{full_seed_workers}\n    # 4. Sample Repair Request"

new_seed_code = re.sub(target_pattern, replacement, code, flags=re.DOTALL)
with open(seed_path, "w", encoding="utf-8") as f:
    f.write(new_seed_code)

print(f"Updated {seed_path} with all {len(workers)} repairers!")

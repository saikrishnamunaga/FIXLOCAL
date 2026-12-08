# FixLocal — AI-Assisted Local Repair & Sustainable Reuse Platform

> **Tagline:** Repair It. Reuse It. Make It Last.  
> **Visual Reference Inspiration:** Home Service Marketplace (Warm off-white `#F0F1EB`, Deep Charcoal-Green `#53564E`, Soft Lime Accent `#E2EF9E`, Plus Jakarta Sans typography).

---

## 🌟 Overview

**FixLocal** is a full-stack web platform connecting conscious item owners with verified local repair craftspeople and technicians. It provides:
1. **AI-Assisted Visual Diagnostics:** Computer-vision damage inspection, fault identification, safety precautions (lithium batteries, high-voltage caps), repairability scoring (1-10), and direct repairer matching.
2. **Interactive Service Discovery:** Neighborhood map directory powered by Leaflet & OpenStreetMap, real-time filtering by rating, category, location, and verified badges.
3. **Multi-Step Repair Request Workflow:** Item intake, handover preferences (workshop drop-off, pro pickup, on-site), quotation approvals, and automated status tracking (`Pending` &rarr; `Accepted` &rarr; `Quote Provided` &rarr; `Customer Approved` &rarr; `In Progress` &rarr; `Completed`).
4. **Three Dedicated User Dashboards:**
   - **Customer Portal:** Active repairs, quote approvals, history, review submissions, personal waste savings.
   - **Technician Studio:** Incoming request queue, quotation submission, job progression, customer contact.
   - **Admin Governance Portal:** Verification queue, telemetry, category distribution, and moderation.
5. **Measurable Sustainability & UN SDG Tracking:** Quantifiable tracking for SDG 8, SDG 9, SDG 11, and SDG 12 with documented EPA/WEEE calculation methodology.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (custom warm design palette `#F0F1EB`, `#53564E`, `#E2EF9E`)
- **Routing:** React Router v7
- **Mapping:** OpenStreetMap + Leaflet + React Leaflet
- **Icons:** Lucide React
- **HTTP Client:** Axios with JWT interceptors

### Backend
- **Framework:** Python 3.12 + FastAPI
- **ORM & Database:** SQLAlchemy with multi-database support (default SQLite for zero-setup execution, PostgreSQL ready via `DATABASE_URL`)
- **Data Validation:** Pydantic v2
- **Authentication:** OAuth2 with JWT tokens and bcrypt password hashing
- **Testing:** Pytest & FastAPI TestClient

---

## 🚀 Quick Start Guide (Windows 11)

### Option A: One-Click Startup (Recommended)
Double-click `start_dev.bat` or run in PowerShell:
```powershell
.\start_dev.ps1
```

### Option B: Manual Startup

#### 1. Backend Server
```powershell
cd backend
python -m pip install -r requirements.txt
python run.py
```
* Backend runs at: **http://127.0.0.1:8000**
* Interactive Swagger Docs: **http://127.0.0.1:8000/docs**

#### 2. Frontend Development Server
```powershell
cd frontend
npm install
npm run dev
```
* Frontend web application runs at: **http://localhost:5173**

---

## 👤 Quick Persona Switching (No Registration Required)

The global navigation bar and login pages feature an **Instant Persona Switcher** allowing you to test all roles immediately:

| Persona | Role | Email | Capabilities |
| :--- | :--- | :--- | :--- |
| **Sarah Miller** | Customer | `sarah.miller@example.com` | Create requests, approve quotes, track status timeline, submit verified reviews |
| **Marcus Vance** | Repairer | `marcus.fix@example.com` | Review incoming requests, submit itemized quotes, progress repairs |
| **Elena Rostova** | Administrator | `admin@fixlocal.org` | Audit telemetry, approve/revoke technician verification badges |

---

## 📁 Project Structure

```
d:\local project\
├── frontend\
│   ├── src\
│   │   ├── components\
│   │   │   └── common\           # Button, Card, Badge, Modal, Skeleton, Navbar, Footer
│   │   ├── context\              # AuthContext with persistent JWT state
│   │   ├── pages\
│   │   │   ├── HomePage.tsx           # Split hero, search bar, categories, SDG cards, testimonials
│   │   │   ├── FindRepairersPage.tsx  # Grid & Leaflet Map discovery, multi-filters
│   │   │   ├── RepairerProfilePage.tsx# Bio, service radius map, reviews, quote request
│   │   │   ├── AIRepairPage.tsx       # AI diagnostics, sample damage selector, safety flags
│   │   │   ├── NewRequestPage.tsx     # 3-step intake wizard with reference generator
│   │   │   ├── CustomerDashboardPage.tsx
│   │   │   ├── RepairerDashboardPage.tsx
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── SustainabilityPage.tsx # Detailed SDG 8, 9, 11, 12 methodology
│   │   │   ├── CategoriesPage.tsx
│   │   │   ├── HowItWorksPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── services\             # API client, AI engine, reactive dataStore, mockData
│   │   └── types\                # TypeScript interfaces matching FastAPI schemas
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── backend\
│   ├── app\
│   │   ├── routers\              # auth, categories, repairers, requests, ai, admin, sustainability
│   │   ├── config.py             # Environment configuration (Pydantic Settings)
│   │   ├── database.py           # SQLAlchemy engine & session factory
│   │   ├── models.py             # Normalized tables with foreign keys and relationships
│   │   ├── schemas.py            # Pydantic validation schemas
│   │   ├── auth.py               # Password hashing & JWT token handling
│   │   ├── seed_data.py          # Auto-seeder for categories, users, profiles, requests
│   │   └── main.py               # FastAPI application entrypoint & static mounts
│   ├── tests\
│   │   └── test_api.py           # Pytest API test suite
│   ├── requirements.txt
│   ├── run.py
│   └── .env.example
│
├── start_dev.bat                 # Windows double-click launcher
├── start_dev.ps1                 # PowerShell launcher
└── README.md
```

---

## 🧪 Running Automated Tests

To run the backend test suite:
```powershell
cd backend
python -m pytest tests/test_api.py
```

To test the frontend production build:
```powershell
cd frontend
npm run build
```

---

## 🌍 UN Sustainable Development Goals (SDGs) Tracking

FixLocal models and calculates real environmental contributions:
- **SDG 8 (Decent Work):** Tracks verified micro-technician earnings and active local workshops.
- **SDG 9 (Innovation):** Computer-vision diagnostics cataloging modular fault patterns.
- **SDG 11 (Sustainable Cities):** Decentralized neighborhood repair hubs lowering municipal waste loads.
- **SDG 12 (Responsible Consumption):** Real database tracking of items saved, multiplied by documented EPA/WEEE device weight averages.

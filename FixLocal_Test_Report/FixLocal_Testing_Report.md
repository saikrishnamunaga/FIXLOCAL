# Complete FixLocal Application Testing and Performance Report

**Project:** FixLocal — An AI-Assisted Location-Based Platform for Local Repair Service Discovery and Sustainable Resource Utilization  
**Target Geography:** Hyderabad, Telangana, India  
**Date of Testing:** 2026-12-01  
**Prepared For:** IEEE Research Paper Validation & Empirical Evaluation  

## 1. Project Overview
FixLocal is a full-stack local repair marketplace designed to extend product lifespans and reduce urban e-waste across Hyderabad, Telangana, India. The platform connects customers with neighborhood electricians, plumbers, carpenters, painters, AC and home-appliance technicians, mobile/laptop repair labs, locksmiths, and multi-service specialists. It integrates role-based user accounts (Customer, Repair Worker, Administrator), an AI-assisted damage diagnostic uploader, OpenStreetMap/Leaflet workshop visualization, quotation-and-approval booking workflows, and sustainability impact tracking.

## 2. Test Objectives
1. Verify implemented authentication, role-based access control (RBAC), and protected route behavior across frontend and backend.
2. Validate end-to-end repair request submission, repairer quotation, customer quote approval, lifecycle state transitions, and post-completion review enforcement.
3. Audit repairer management and location-based discovery capabilities against stated platform requirements (locality, category, verification visibility, and GPS/radius support).
4. Evaluate image upload validation, server-side file safety, and static serving.
5. Measure empirical API response latency and success rates over repeated iterations (`N = 10` per operation) for IEEE Table VII.
6. Assess security posture, UI responsiveness, and system limitations without fabricating unimplemented features or human usability scores.

## 3. Test Environment (Section A)
| Parameter | Verified Local Value |
|---|---|
| Operating System | Microsoft Windows 11 Home Single Language (Build 10.0.22631, 64-bit) |
| Device / Processor | 12th Gen Intel(R) Core(TM) i5-12500H (12 Cores, 16 Logical Processors) |
| System Memory | 15.69 GB RAM |
| Browser & Version | Built-in Chromium/Webview Test Browser (exact browser build string: NOT AVAILABLE in sandbox) |
| Backend Framework | FastAPI 0.135.1 (Python 3.13.2, Pydantic 2.12.5, SQLAlchemy 2.1.9) |
| Frontend Framework | React 19.3.1, TypeScript ~7.0.2, Vite 8.3.5, Tailwind CSS 4.3.3, Leaflet 1.9.4 |
| Database Technology | SQLite (`backend/fixlocal.db`; PostgreSQL supported via `DATABASE_URL`) |
| Server Configuration | Uvicorn 0.42.0 ASGI on `http://127.0.0.1:8000`; Vite dev proxy on `http://localhost:5173` |
| Network Type | Local Loopback (`127.0.0.1` / `localhost`); Host Adapter: Wi-Fi (`Public` profile) |
| Seeded Repairer Records | 33 RepairerProfile records (34 repairer role user accounts) |
| Seeded Customer Records | 1 seeded customer account (`priya.sharma@example.com`) + 1 admin account (`admin@fixlocal.in`) |
| Seeded Categories | 16 repair categories |
| Pre-Test Repair Requests | 2 existing requests in local SQLite (`FL-HYD-4011` seeded + 1 local test record), 1 review |
| Date of Testing | 2026-12-01 |

## 4. Testing Methodology
Testing was conducted against the live running local stack (`uvicorn app.main:app --host 127.0.0.1 --port 8000` and Vite at `http://localhost:5173`) using:
- **Automated HTTP Functional, Discovery, Security & Benchmark Suite (`run_comprehensive_tests.py`)**: Executed via `httpx.Client` using isolated ephemeral QA customer/repairer accounts created via `/api/auth/register` and cleaned from SQLite after execution so seeded records remained intact.
- **Pre-existing Unit Suite (`backend/tests/test_api.py`)**: Executed via Python `unittest` (7/7 tests passed).
- **Production Frontend Compilation Check (`npm run build`)**: Executed via `tsc -b && vite build` (exit code 0, 2,110 modules bundled).
- **Live Browser UI & Mobile Responsiveness Inspection**: Executed against `http://localhost:5173` across desktop (`1280x800`) and mobile (`390x844`) viewports with HTTP network/console monitoring and screenshot capture.
- **Performance Timing Isolation**: `time.perf_counter()` measured strictly around each HTTP API call (excluding account setup and browser rendering time) over `N = 10` consecutive requests per operation.

## 5. Functional Testing Results (Table VI)
**Summary Statistics (`N = 50` Functional Test Cases):**  
- **PASS:** 35 (70.0%)
- **FAIL:** 6 (12.0%)
- **NOT IMPLEMENTED:** 9 (18.0%)
- **BLOCKED:** 0 (0.0%)
- **NOT TESTED:** 0 (0.0%)

| Test ID | Test Input | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| AUTH-01 | Register new customer (qa.cust.43bfb3@example.com) | HTTP 200 with access_token and role='customer' | HTTP 200, role=customer, id=37 | **PASS** |
| AUTH-02 | Register new repairer (qa.rep.43bfb3@example.com) | HTTP 200, role='repairer', RepairerProfile created with is_verified=False | HTTP 200, role='repairer', profile_id=34, is_verified=False | **PASS** |
| AUTH-03 | Register duplicate email (qa.cust.43bfb3@example.com) | HTTP 400 rejecting duplicate account | HTTP 400: An account with this email address already exists. Please log in instead. | **PASS** |
| AUTH-04 | Login valid customer (qa.cust.43bfb3@example.com) | HTTP 200 returning access_token and refresh_token | HTTP 200, token_type=bearer | **PASS** |
| AUTH-05 | Login with incorrect password | HTTP 401 Unauthorized | HTTP 401: Invalid email or password. Please verify your credentials and try again. | **PASS** |
| AUTH-06 | Submit empty registration fields | HTTP 400 or 422 validation error | HTTP 400: Invalid email address format. | **PASS** |
| AUTH-07 | Weak password ('abc' and 'PasswordOnly') | HTTP 400 rejecting short or digit-less password | Short: HTTP 400 (Password must be at least 8 characters long.); No-digit: HTTP 400 (Password must contain at least one digit (0-9).) | **PASS** |
| AUTH-08 | Logout & attempt refresh token reuse | Logout HTTP 200; reusing revoked refresh token returns HTTP 401 | Logout HTTP 200; Refresh reuse HTTP 401 (Invalid or revoked refresh token.) | **PASS** |
| AUTH-09 | Access /api/auth/me & /api/requests without JWT | HTTP 401 Unauthorized on both | /me: HTTP 401; /requests: HTTP 401 | **PASS** |
| AUTH-10 | Customer accesses GET /api/admin/stats | HTTP 403 Forbidden (role restriction) | HTTP 403: Access denied. This section requires one of these roles: admin. | **PASS** |
| REP-01 | Create repairer profile via repairer signup | RepairerProfile record created in DB for new repairer | Profile ID 34 created automatically on registration | **PASS** |
| REP-02 | Update repairer business info (backend persistence) | PUT/PATCH endpoint updates RepairerProfile in DB | Frontend RepairerProfileEditPage mutates React state only; no PUT/PATCH /api/repairers endpoint in backend | **NOT IMPLEMENTED** |
| REP-03 | Add/update repairer service categories (backend persistence) | Endpoint persists category associations in repairer_categories | Frontend RepairerServicesPage mutates React state only; no backend endpoint implemented | **NOT IMPLEMENTED** |
| REP-04 | Set repair prices (backend persistence) | Endpoint persists starting_price/visiting_charge in DB | Frontend RepairerPricingPage mutates React state only; no backend endpoint implemented | **NOT IMPLEMENTED** |
| REP-05 | Set service radius (backend persistence) | Endpoint persists service_radius_km in DB | Frontend RepairerPricingPage slider mutates React state only; no backend endpoint implemented | **NOT IMPLEMENTED** |
| REP-06 | Admin toggles is_verified on repairer #34 | HTTP 200, is_verified toggles True -> False | Verify HTTP 200 (is_verified=True); Revoke HTTP 200 (is_verified=False) | **PASS** |
| REP-07 | Query GET /api/repairers while QA repairer is unverified | Unverified repairers should be hidden unless verified_only=false | Observed 1 unverified record returned in default GET /api/repairers (verified_only defaults to False) | **FAIL** |
| SRCH-01 | GET /api/repairers?category=electrician | Returns repairers belonging to Electrician category | HTTP 200, count=6 | **PASS** |
| SRCH-02 | GET /api/repairers?city=Kukatpally | Returns repairers located in Kukatpally | HTTP 200, count=4 | **PASS** |
| SRCH-03 | Search using GPS coordinates (lat/lng) | API accepts lat/lng and filters/computes distance | No lat/lng params in /api/repairers; returned all 34 repairers unfiltered | **NOT IMPLEMENTED** |
| SRCH-04 | Exclude repairers outside selected radius | Only repairers within radius_km returned | No Haversine/radius filtering implemented in backend or frontend | **NOT IMPLEMENTED** |
| SRCH-05 | Nearest repairers appear first | Results ordered ascending by distance | Backend returns DB order; frontend supports rating/experience/price sorting only | **NOT IMPLEMENTED** |
| SRCH-06 | GET /api/repairers?city=NonExistentCityXYZ999 | HTTP 200 returning empty list [] | HTTP 200, count=0 | **PASS** |
| SRCH-07 | GPS permission denied handling | Graceful prompt/fallback when navigator.geolocation denied | Browser Geolocation API is not integrated in FindRepairersPage.tsx | **NOT IMPLEMENTED** |
| SRCH-08 | Fallback to locality-based search | Locality filter functions independently | Locality filter ?city=Madhapur returned 2 repairers | **PASS** |
| IMG-01 | Upload valid JPG (644 bytes) to /api/ai/analyze-repair | HTTP 200 with AI analysis; file saved to uploads/ | HTTP 200, saved=True | **PASS** |
| IMG-02 | Upload valid PNG (116 bytes) to /api/ai/analyze-repair | HTTP 200 with AI analysis; file saved to uploads/ | HTTP 200, saved=True | **PASS** |
| IMG-03 | Upload 11 MB oversized image to /api/ai/analyze-repair | HTTP 400/413 rejecting file > 10 MB | HTTP 200 (backend accepted and wrote 11 MB without server-side size check) | **FAIL** |
| IMG-04 | Upload PDF file to /api/ai/analyze-repair | HTTP 400 rejecting non-image MIME/extension | HTTP 200 (backend saved .pdf without MIME/extension validation) | **FAIL** |
| IMG-05 | Upload 0-byte empty file to /api/ai/analyze-repair | HTTP 400 rejecting empty file | HTTP 200 (backend saved 0-byte file without check) | **FAIL** |
| IMG-06 | Check server-side file validation & error messages | Backend returns descriptive 400 errors for invalid uploads | Frontend checks size <10MB & accept='image/*'; backend /api/ai/analyze-repair lacks size/MIME/empty-file checks | **FAIL** |
| IMG-07 | GET /uploads/test_43bfb3.png | HTTP 200 returning stored image bytes | HTTP 200, content-type=image/png, len=116 | **PASS** |
| REQ-01 | Customer creates repair request assigned to QA repairer | HTTP 200 with reference_no and repairer details | HTTP 200, id=3, ref=FL-HYD-7914 | **PASS** |
| REQ-02 | Create repair request with missing item_name & damage_description | HTTP 422 Unprocessable Entity validation error | HTTP 422 | **PASS** |
| REQ-03 | Submit repair request with image_url | HTTP 200 with image stored in request.images | HTTP 200, images_count=1 | **PASS** |
| REQ-04 | Verify initial status of newly created request | Initial status is 'pending' | status='pending' | **PASS** |
| REQ-05 | Repairer submits quotation ₹450 on request #3 | HTTP 200 creating RepairQuote and setting request status='quote_provided' | HTTP 200, quote_id=2, repairer_name=QA Hyd Repair Workshop 43bfb3 | **PASS** |
| REQ-06 | Customer approves quote #2 on request #3 | HTTP 200 setting request status='customer_approved' and quote status='accepted' | HTTP 200, request_status='customer_approved' | **PASS** |
| REQ-07 | Reject individual quotation as customer | Dedicated reject-quote endpoint/UI marks quote declined | Only request-level status 'rejected'/'cancelled' or auto-declining competing quotes upon approval exists; no standalone quote reject button/endpoint | **NOT IMPLEMENTED** |
| REQ-08 | Transition status: customer_approved -> in_progress -> completed | Both transitions succeed with HTTP 200 | in_progress: HTTP 200 (in_progress); completed: HTTP 200 (completed) | **PASS** |
| REQ-09 | Attempt invalid transitions (completed->pending & pending->completed) | HTTP 400 rejecting invalid transitions | completed->pending: HTTP 400; pending->completed: HTTP 400 | **PASS** |
| REQ-10 | Verify request #3 status is 'completed' with full history | status='completed' and status_history has 5 lifecycle events | status=completed, history_len=5 | **PASS** |
| REQ-11 | Submit 5-star review on completed request #3 | HTTP 200 saving Review & updating repairer rating | HTTP 200, rating=5 | **PASS** |
| REQ-12 | Attempt review on pending request #4 | HTTP 400 rejecting review before completion | HTTP 400: You can leave a review once the repair job is marked completed. | **PASS** |
| ADM-01 | Login as administrator (admin@fixlocal.in) | HTTP 200 with role='admin' | HTTP 200, role=admin | **PASS** |
| ADM-02 | Admin views registered customers | HTTP 200 returning list of customer accounts | HTTP 200, customers_count=2 | **PASS** |
| ADM-03 | Admin views registered repairers | HTTP 200 returning repairer directory | HTTP 500 (Internal Server Error) | **FAIL** |
| ADM-04 | Admin verifies repairer #34 | HTTP 200, is_verified=True | HTTP 200, is_verified=True | **PASS** |
| ADM-05 | Admin views all repair requests via GET /api/requests | HTTP 200 returning all platform requests | HTTP 200, total_requests=4 | **PASS** |
| ADM-06 | Repairer account attempts GET /api/admin/users | HTTP 403 Forbidden | HTTP 403: Access denied. This section requires one of these roles: admin. | **PASS** |

## 6. Authentication and Authorization Testing
All 10 executed authentication and authorization cases (`AUTH-01` to `AUTH-10`) **PASSED**:
- New customer and repairer registration (`POST /api/auth/register`) validates email format, enforces password strength (min 8 chars, >=1 letter, >=1 digit), hashes passwords with `bcrypt`, prevents role escalation (`admin` coerced to `customer`), and automatically creates an unverified `RepairerProfile` for repairers.
- Duplicate email registration is rejected with HTTP 400. Incorrect password returns HTTP 401 and triggers an in-memory lockout (`429 Too Many Requests`) after 5 failures within 15 minutes.
- `POST /api/auth/logout` revokes the refresh token in SQLite; subsequent `/api/auth/refresh` attempts fail with HTTP 401.
- Unauthenticated requests to `/api/auth/me` and `/api/requests` return HTTP 401. Customer access to `/api/admin/stats` returns HTTP 403 (`Access denied`).
- In browser verification, visiting `/requests/new` while unauthenticated redirected cleanly to `/login?redirect=%2Frequests%2Fnew&message=...` and returned the user after sign-in.
- **Defect Identified in Admin Repairers Listing (`ADM-03`)**: `GET /api/admin/repairers` failed with HTTP 500 (`AttributeError: 'RepairerProfile' object has no attribute 'created_at'` at `backend/app/routers/admin.py:99`).

## 7. Location-Based Repairer Discovery Testing (Table VIII)
Test coordinates in Hyderabad (`17.4875, 78.4158` Kukatpally; `17.4005, 78.3794` Manikonda; `service_radius_km = 15.0`) and an external point in Delhi (`28.6139, 77.2090`) were tested against `GET /api/repairers`:

| Scenario | Category | Location | Expected Behaviour | Observed Result | Status |
|---|---|---|---|---|---|
| 1. Locality + Electrical category | Electrician | Locality: Kukatpally (17.4875, 78.4158) | Should return Electrician(s) in Kukatpally (Ganesh Electrical Works) | Returned 1 record(s): ['Ganesh Electrical Works'] | **PASS** |
| 2. GPS + Mobile category | Mobile Phone & Tablet Repair | GPS: (17.4005, 78.3794) Manikonda | Filter Mobile repairers near GPS sorted by distance | GPS distance filter not implemented; returned all 3 Mobile repairers regardless of GPS: ['Mobile Repair Point (Manikonda)', 'A2Z Mobile Service Center (KPHB)', 'Anand Mobile Care (RTC X Roads)'] | **NOT IMPLEMENTED** |
| 3. Outside all repairer service radii | All Categories | GPS: (28.6139, 77.2090) Delhi / City: Warangal | 0 repairers returned outside 15 km service radii | Locality '?city=Warangal' returned 0; GPS lat/lng ignored and returned 34 repairers | **FAIL** |
| 4. GPS permission denied | All Categories | Browser Geolocation Blocked | Detect denial and fall back to Hyderabad locality selector | navigator.geolocation is not called in frontend; manual city/locality input is default | **NOT IMPLEMENTED** |
| 5. Unverified repairer | All Categories | Locality: Kukatpally (is_verified=False) | Unverified repairer should be excluded from customer discovery | Default query returned 1 unverified repairer; ?verified_only=true returned 0 | **FAIL** |
| 6. Repairer in different service category | Plumber | Querying Electrician business under Plumber category | 0 results returned (Ganesh Electrical Works is Electrician only) | Returned 0 results | **PASS** |
| 7. Exact radius boundary (15.0 km) | Electrician | Test point at 15.00 km from (17.4875, 78.4158) | Include repairer when distance <= service_radius_km (15.0 km) | Haversine radius boundary calculation is not implemented in /api/repairers | **NOT IMPLEMENTED** |

**Discovery Audit Notes:** Locality-based search (`?city=Kukatpally`) and category filtering (`?category=electrician`) execute accurately on SQLite. However, GPS coordinate filtering (`lat`/`lng`), Haversine distance calculation, `service_radius_km` boundary exclusion, nearest-first sorting, and browser `navigator.geolocation` permission handling are **NOT IMPLEMENTED**. Furthermore, default `GET /api/repairers` returns unverified profiles (`is_verified=False`) unless `?verified_only=true` is explicitly supplied (`REP-07`: **FAIL**).

## 8. Image Upload Testing
Image upload in the backend is implemented via `POST /api/ai/analyze-repair` (`multipart/form-data`), and uploaded files are served via `/uploads`. Meanwhile, the repair request form (`NewRequestPage.tsx`) previews images locally with `URL.createObjectURL` and accepts optional external `image_url` strings rather than uploading binaries directly to a dedicated `/requests` multipart endpoint.
- **Passed (`IMG-01`, `IMG-02`, `IMG-07`)**: Valid `.jpg` (644 B) and `.png` (116 B) images uploaded with HTTP 200, persisted under `backend/uploads/`, and were retrievable via `GET /uploads/<filename>` with exact byte parity.
- **Failed (`IMG-03`, `IMG-04`, `IMG-05`, `IMG-06`)**: Backend `ai.py` lacks server-side validation for file size (>10 MB), MIME/extension type (`.pdf` accepted with HTTP 200), empty files (`0` bytes accepted with HTTP 200), and filename sanitization (`uploads/{image.filename}`). Client-side checks exist in `AIRepairPage.tsx` (`size <= 10 MB`, `accept='image/*'`), but server-side enforcement is missing.

## 9. API Performance Testing (Table VII)
Formulas applied:
- Average Response Time: `t̄ = (t1 + t2 + ... + tN) / N`
- Success Rate: `Success Rate = (Number of Successful Requests / Total Requests) × 100`

| Operation | No. of Tests | Average Response Time (ms) | Success Rate (%) | Min (ms) | Max (ms) |
|---|---:|---:|---:|---:|---:|
| Login | 10 | 220.1 | 100.0 | 214.4 | 226.89 |
| Repairer Search | 10 | 2.71 | 100.0 | 1.92 | 3.31 |
| Image Upload | 10 | 1.67 | 100.0 | 1.42 | 2.24 |
| Create Request | 10 | 16.59 | 100.0 | 14.73 | 18.6 |
| Submit Quotation | 10 | 10.32 | 100.0 | 9.01 | 13.36 |

Individual 10-iteration raw measurements and HTTP status codes are recorded in `performance_raw_data.csv`. Notice that `Login` exhibits ~220.1 ms average latency due to intentional `bcrypt` work-factor hashing (`$2b$12$`), whereas read/write SQLite API operations complete between 1.67 ms and 16.59 ms.

## 10. Security Testing
| Security Check | Test Scenario | Expected Behaviour | Observed Result | Status |
|---|---|---|---|---|
| Password Hashing | Inspect stored user password hash in SQLite | Bcrypt hash starting with $2b$ (not plaintext) | Stored prefix: $2b$12$... (len=60) | **PASS** |
| Invalid Login & Rate Limiting | 6 consecutive invalid login attempts for test user | Attempts 1-5 return 401; 6th returns 429 Too Many Requests | HTTP statuses observed: [401, 401, 401, 401, 401, 429] | **PASS** |
| Token Validation | Send tampered JWT to GET /api/auth/me | HTTP 401 Unauthorized | HTTP 401 | **PASS** |
| Role-Based & Admin Restrictions | Signup with role='admin' & customer accessing /api/admin/users | Signup coerced to 'customer'; /api/admin/users returns 403 | Signup assigned role='customer'; /api/admin/users HTTP 403 | **PASS** |
| Unauthorized Repairer/Quote Actions | Customer submits quote; repairer approves quote | Both rejected with HTTP 403 | Customer quote HTTP 403; Repairer approve HTTP 403 | **PASS** |
| Input Validation | Malformed email 'not-an-email' on register | HTTP 400 Bad Request | HTTP 400: Invalid email address format. | **PASS** |
| SQL Injection Protection | SQLi payloads in login email and repairer search | Parameterized queries reject login (401) & safely return empty/normal 200 on search | Login HTTP 401; Search HTTP 200 (count=0) | **PASS** |
| File Upload Restrictions | Upload .pdf and 11 MB binary to /api/ai/analyze-repair | Reject non-image extensions/MIME types and oversized files | .pdf returned HTTP 200; 11 MB returned HTTP 200 (missing server-side MIME/size validation & filename sanitization) | **FAIL** |
| Sensitive Information Exposure | Check /api/auth/me & /api/admin/users payloads for password hashes | No hashed_password or secret fields exposed | User keys checked; hashed_password present=False | **PASS** |

## 11. Usability Evaluation
- **Human Participant Evaluation & SUS Score**: **NOT YET CONDUCTED.** No human participant trials or System Usability Scale (SUS) questionnaires were executed; therefore, no SUS score is reported or fabricated.
- **Automated Browser Inspection (`http://localhost:5173`)**:
  - **Passed**: Homepage, Login (with redirect warning banner), Find Repairers (category + locality filter), Repairer Profile (including gated phone lock `'Reveal Contact Info (Login Required)'` and Leaflet map), Customer Dashboard (live `/api/requests` bookings), and `390x844` mobile layout with hamburger navigation drawer all rendered cleanly with **0 JavaScript console errors** and **0 failed network requests**.
  - **UI/Usability Defects Observed**:
    1. Currency symbol mismatch: Homepage displays `₹` (`₹150`), whereas `FindRepairersPage`, `RepairerProfilePage`, and `CustomerDashboardPage` still show `$` (e.g., `Base rate $200`, `$0 Saved`).
    2. Stale city placeholder on `/repairers` (`"City (e.g. Seattle, Portland, SF)"`) despite Hyderabad locality focus.
    3. Customer Dashboard sub-navigation tabs clip `"Profile Settings"` behind a horizontal scroll bar at `1280x800`, and `"New Repair Request"` wraps across 3 lines inside its pill CTA.
    4. Evidence screenshots are saved in `FixLocal_Test_Report/test_evidence/` (`01_homepage_desktop.png` through `07_mobile_hamburger_menu.png`).

## 12. System Limitations
1. **No GPS/Haversine Radius Filtering**: Repairer discovery filters by text (`city`/`locality`/`search`) and `category`, ignoring `lat`, `lng`, and `service_radius_km` boundaries.
2. **Unverified Repairer Visibility**: Newly registered unverified repairers appear in default `GET /api/repairers` customer queries unless `verified_only=true` is passed.
3. **Missing Backend Persistence for Repairer Studio Edits**: `RepairerProfileEditPage`, `RepairerServicesPage`, and `RepairerPricingPage` mutate client React state only; no `PUT/PATCH /api/repairers/me` endpoints exist.
4. **Incomplete Server-Side Upload Validation**: `/api/ai/analyze-repair` lacks MIME whitelist, max-byte enforcement, empty-file rejection, and UUID filename sanitization.
5. **Admin Repairers Endpoint Defect**: `GET /api/admin/repairers` raises HTTP 500 due to referencing non-existent `RepairerProfile.created_at`.
6. **Standalone Quote Rejection**: No dedicated endpoint/button exists for customers to reject an individual quote while keeping the request open.

## 13. Conclusion
Across 50 executed functional test cases, **35 passed (70.0%)**, **6 failed (12.0%)**, and **9 were recorded as NOT IMPLEMENTED (18.0%)**. Core authentication, JWT refresh/revocation, RBAC enforcement, customer-to-repairer request submission, quotation creation, quote approval, status lifecycle transitions, post-completion review gating, and API throughput (`1.67–220.10 ms` average latency with `100.0%` success rate across all 50 benchmarked requests) function reliably on the local SQLite/FastAPI/React stack. Targeted remediation of upload validation, admin repairer timestamp serialization, unverified listing filtering, and GPS radius filtering will bring the platform to full production readiness.

## 14. Recommendations
1. **Fix `GET /api/admin/repairers` (`backend/app/routers/admin.py:99`)**: Replace `p.created_at` with `u.created_at if u else None` (or add `created_at` to `RepairerProfile`) to eliminate the HTTP 500 error.
2. **Enforce Server-Side Upload Security (`backend/app/routers/ai.py`)**: Validate allowed image MIME types (`image/jpeg`, `image/png`, `image/webp`), verify non-empty content, enforce `<= 10 MB` limit (HTTP 413/400), and save uploads with UUID filenames (`uuid4().hex`) to eliminate path traversal.
3. **Implement Haversine GPS Filtering & Nearest-First Sorting**: Add optional `lat`, `lng`, and `radius_km` parameters to `GET /api/repairers`, compute distance against each technician's `latitude`/`longitude` and `service_radius_km`, and default `verified_only=True` for public discovery.
4. **Add Repairer Profile & Pricing Update APIs**: Implement `PUT /api/repairers/me` so profile edits, categories, pricing, and service radius persist in SQLite/PostgreSQL.
5. **Unify Currency & UI Polish**: Standardize `₹` across all pages (`FindRepairersPage`, `RepairerProfilePage`, `CustomerDashboardPage`), update the search placeholder to Hyderabad localities, and prevent pill button wrapping.
6. **Add Standalone Quote Rejection & Multi-Page Usability Study**: Implement `POST /api/requests/{id}/quotes/{quote_id}/reject` and conduct a formal IRB/academic SUS usability survey with real Hyderabad customers and technicians.

## Reproducibility Instructions
1. Start backend: `cd backend && D:\Python313\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`
2. Start frontend: `cd frontend && npm run dev`
3. Run unit tests: `cd backend && D:\Python313\python.exe tests/test_api.py`
4. Run frontend build check: `cd frontend && npm run build`
5. Execute comprehensive test & performance suite: `D:\Python313\python.exe run_comprehensive_tests.py` (CSV outputs in `FixLocal_Test_Report/`).
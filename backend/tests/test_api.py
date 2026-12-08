import os
import sys
import unittest
import uuid

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app import models

class AuthApiTestCase(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.test_suffix = uuid.uuid4().hex[:6]
        self.customer_email = f"ravi.teja.{self.test_suffix}@example.com"
        self.repairer_email = f"hydtech.{self.test_suffix}@example.com"

    def tearDown(self):
        db = SessionLocal()
        try:
            users = db.query(models.User).filter(
                models.User.email.in_([self.customer_email, self.repairer_email, "testweak@example.com"])
            ).all()
            user_ids = [u.id for u in users]
            if user_ids:
                db.query(models.RepairerProfile).filter(models.RepairerProfile.user_id.in_(user_ids)).delete(synchronize_session=False)
                db.query(models.RefreshToken).filter(models.RefreshToken.user_id.in_(user_ids)).delete(synchronize_session=False)
                db.query(models.PasswordResetToken).filter(models.PasswordResetToken.user_id.in_(user_ids)).delete(synchronize_session=False)
                db.query(models.EmailVerificationToken).filter(models.EmailVerificationToken.user_id.in_(user_ids)).delete(synchronize_session=False)
                db.query(models.User).filter(models.User.id.in_(user_ids)).delete(synchronize_session=False)
                db.commit()
        finally:
            db.close()

    def test_01_health_check(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "healthy")

    def test_02_register_customer_validation(self):
        # Test weak password
        res = self.client.post("/api/auth/register", json={
            "full_name": "Test User",
            "email": "testweak@example.com",
            "password": "123", # too short
            "role": "customer"
        })
        self.assertEqual(res.status_code, 400)
        self.assertIn("at least 8 characters", res.json()["detail"])

        # Test valid registration
        res2 = self.client.post("/api/auth/register", json={
            "full_name": "Ravi Teja",
            "email": self.customer_email,
            "password": "Password123",
            "phone": "+91 9988776655",
            "role": "customer"
        })
        self.assertEqual(res2.status_code, 200)
        data = res2.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["user"]["role"], "customer")

        # Test duplicate registration
        res3 = self.client.post("/api/auth/register", json={
            "full_name": "Ravi Teja",
            "email": self.customer_email,
            "password": "Password123",
            "role": "customer"
        })
        self.assertEqual(res3.status_code, 400)
        self.assertIn("already exists", res3.json()["detail"])

    def test_03_register_repairer(self):
        res = self.client.post("/api/auth/register", json={
            "full_name": "Hyd Tech Solutions",
            "email": self.repairer_email,
            "password": "SecurePassword1",
            "phone": "+91 9123456780",
            "role": "repairer"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["user"]["role"], "repairer")

    def test_04_login_and_logout(self):
        # First register customer
        self.client.post("/api/auth/register", json={
            "full_name": "Ravi Teja",
            "email": self.customer_email,
            "password": "Password123",
            "role": "customer"
        })

        # Invalid credentials
        bad_res = self.client.post("/api/auth/login", json={
            "email": self.customer_email,
            "password": "WrongPassword999"
        })
        self.assertEqual(bad_res.status_code, 401)

        # Successful login
        good_res = self.client.post("/api/auth/login", json={
            "email": self.customer_email,
            "password": "Password123"
        })
        self.assertEqual(good_res.status_code, 200)
        tokens = good_res.json()
        access_token = tokens["access_token"]
        refresh_token = tokens["refresh_token"]

        # Access /api/auth/me
        me_res = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {access_token}"})
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["email"], self.customer_email)

        # Token refresh
        refresh_res = self.client.post("/api/auth/refresh", json={"refresh_token": refresh_token})
        self.assertEqual(refresh_res.status_code, 200)
        self.assertIn("access_token", refresh_res.json())

        # Logout
        logout_res = self.client.post("/api/auth/logout", json={"refresh_token": refresh_token})
        self.assertEqual(logout_res.status_code, 200)

    def test_05_forgot_and_reset_password(self):
        # First register customer
        reg_res = self.client.post("/api/auth/register", json={
            "full_name": "Ravi Teja",
            "email": self.customer_email,
            "password": "Password123",
            "role": "customer"
        })
        self.assertEqual(reg_res.status_code, 200)

        forgot_res = self.client.post("/api/auth/forgot-password", json={
            "email": self.customer_email
        })
        self.assertEqual(forgot_res.status_code, 200)
        dev_url = forgot_res.json().get("dev_reset_url")
        self.assertIsNotNone(dev_url)
        token = dev_url.split("token=")[1]

        # Reset password
        reset_res = self.client.post("/api/auth/reset-password", json={
            "token": token,
            "new_password": "NewSecretPassword123"
        })
        self.assertEqual(reset_res.status_code, 200)

        # Try logging in with old password (should fail)
        old_login = self.client.post("/api/auth/login", json={
            "email": self.customer_email,
            "password": "Password123"
        })
        self.assertEqual(old_login.status_code, 401)

        # Try logging in with new password (should succeed)
        new_login = self.client.post("/api/auth/login", json={
            "email": self.customer_email,
            "password": "NewSecretPassword123"
        })
        self.assertEqual(new_login.status_code, 200)

    def test_06_unauthenticated_protected_endpoint(self):
        res = self.client.get("/api/auth/me")
        self.assertEqual(res.status_code, 401)

    def test_07_unauthenticated_request_rejected(self):
        # Accessing protected endpoint without token
        res = self.client.post("/api/requests", json={
            "category_id": 1,
            "item_name": "Test Fan",
            "damage_description": "Not spinning",
            "location_city": "Hyderabad, Telangana"
        })
        self.assertEqual(res.status_code, 401)

if __name__ == "__main__":
    unittest.main()

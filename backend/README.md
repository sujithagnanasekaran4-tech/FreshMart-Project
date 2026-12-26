# FreshMart API

Run from this directory:
```bash
python -m venv venv
venv\\Scripts\\activate
python -m pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API docs: http://127.0.0.1:8000/docs

SQLite database is created automatically as `freshmart.db`.
Demo accounts:
- User: user@freshmart.demo / User@12345
- Admin: admin@freshmart.demo / Admin@12345
Admin invite key for registration: FreshMartAdmin2026

Local demo only. Change demo credentials and admin key before any public deployment.

## Gmail SMTP OTP password reset

Forgot Password is enabled for both the User and Admin portals. Configure Gmail before testing:

1. Enable Google 2-Step Verification and create a Google App Password.
2. Copy `backend/.env.example` to `backend/.env` (keep the `.env` file private).
3. Set `SMTP_EMAIL` to your Gmail address, `SMTP_APP_PASSWORD` to the 16-character App Password, and `OTP_SECRET` to a long random secret. Do not use your normal Gmail password.
4. Install dependencies with `python -m pip install -r requirements.txt` from the backend folder.
5. Start the API with `python -m uvicorn main:app --reload --port 8000`.

The reset flow sends a 6-digit OTP to the registered email, expires the OTP after 5 minutes, limits verification attempts, and issues a short-lived reset token only after OTP verification. The user then chooses a new password. Passwords are never emailed. Keep `backend/.env` out of public repositories and never share it.

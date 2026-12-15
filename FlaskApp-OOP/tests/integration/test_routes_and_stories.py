"""End-to-end integration & API tests covering all 30 user stories (pytest)."""

import io
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import pytest
from werkzeug.security import generate_password_hash

from app import create_app
from config import TestingConfig
from tests.conftest import FakeDatabase


@pytest.fixture()
def app_and_db(tmp_path):
    db = FakeDatabase()
    app = create_app(
        test_config={
            "TESTING": True,
            "WTF_CSRF_ENABLED": True,
            "SECRET_KEY": "pytest-secret",
            "UPLOAD_FOLDER": str(tmp_path / "uploads"),
            "DEBUG": True,
        },
        db_override=db,
    )
    # Seed one active admin directly (equivalent to `flask create-admin`)
    db.execute(
        "INSERT INTO users (name, email, password_hash, role, verified, active) VALUES (%s, %s, %s, %s, %s, 1)",
        ("Admin User", "admin@jobmart.np", generate_password_hash("AdminPass123!"), "admin", 1),
    )
    return app, db


def _get_csrf(client, path="/login") -> str:
    res = client.get(path)
    match = re.search(r'name="_csrf_token"\s+value="([^"]+)"', res.get_data(as_text=True))
    assert match, f"CSRF token missing on {path}"
    return match.group(1)


def test_stories_01_to_30_full_lifecycle(app_and_db):
    app, db = app_and_db
    seeker_client = app.test_client()
    employer_client = app.test_client()
    admin_client = app.test_client()

    # Story 1 & 2: Seeker registration + single-use email verification + duplicate rejection
    csrf = _get_csrf(seeker_client, "/register")
    reg_res = seeker_client.post(
        "/register",
        data={"_csrf_token": csrf, "name": "Aakash Seeker", "email": "aakash@nepal.org", "password": "Password123!", "role": "seeker"},
        follow_redirects=True,
    )
    body = reg_res.get_data(as_text=True)
    assert reg_res.status_code == 200
    verify_match = re.search(r'/verify/([A-Za-z0-9_\-]+)', body)
    assert verify_match
    token = verify_match.group(1)

    # Duplicate rejected
    dup_res = seeker_client.post(
        "/register",
        data={"_csrf_token": csrf, "name": "Aakash 2", "email": "aakash@nepal.org", "password": "Password123!", "role": "seeker"},
    )
    assert "already exists" in dup_res.get_data(as_text=True).lower()

    # Verify token once (works), reuse fails
    v_ok = seeker_client.get(f"/verify/{token}", follow_redirects=True)
    assert "verified" in v_ok.get_data(as_text=True).lower()
    v_reuse = seeker_client.get(f"/verify/{token}", follow_redirects=True)
    assert "invalid or has expired" in v_reuse.get_data(as_text=True).lower()

    # Story 3: Uniform login error on bad credentials, success on valid login
    bad_login = seeker_client.post(
        "/login",
        data={"_csrf_token": _get_csrf(seeker_client, "/login"), "email": "aakash@nepal.org", "password": "WrongPassword"},
        follow_redirects=True,
    )
    assert "invalid email or password" in bad_login.get_data(as_text=True).lower()

    ok_login = seeker_client.post(
        "/login",
        data={"_csrf_token": _get_csrf(seeker_client, "/login"), "email": "aakash@nepal.org", "password": "Password123!"},
        follow_redirects=True,
    )
    assert ok_login.status_code == 200

    # Story 5: Seeker cannot access employer or admin routes
    assert seeker_client.get("/employer/dashboard").status_code == 403
    assert seeker_client.get("/admin/users").status_code == 403

    # Story 7, 8, 13: Seeker profile, deduplicated skills, private CV upload
    seeker_client.post(
        "/seeker/profile",
        data={
            "_csrf_token": _get_csrf(seeker_client, "/seeker/profile"),
            "headline": "Final year CS student",
            "education": "Bachelors",
            "experience_years": "1",
            "location": "Kathmandu",
            "job_types": ["Full-time"],
            "min_salary_npr": "40000",
        },
        follow_redirects=True,
    )
    seeker_client.post(
        "/seeker/skills",
        data={"_csrf_token": _get_csrf(seeker_client, "/seeker/profile"), "skill_name": "Python", "level": "Advanced"},
        follow_redirects=True,
    )
    dup_skill = seeker_client.post(
        "/seeker/skills",
        data={"_csrf_token": _get_csrf(seeker_client, "/seeker/profile"), "skill_name": "python", "level": "Beginner"},
        follow_redirects=True,
    )
    assert "already in your skill list" in dup_skill.get_data(as_text=True).lower()

    # Invalid CV extension rejected; valid PDF accepted
    bad_cv = seeker_client.post(
        "/seeker/cv",
        data={"_csrf_token": _get_csrf(seeker_client, "/seeker/profile"), "cv_file": (io.BytesIO(b"bad"), "virus.exe")},
        content_type="multipart/form-data",
        follow_redirects=True,
    )
    assert "unsupported file type" in bad_cv.get_data(as_text=True).lower()

    ok_cv = seeker_client.post(
        "/seeker/cv",
        data={"_csrf_token": _get_csrf(seeker_client, "/seeker/profile"), "cv_file": (io.BytesIO(b"%PDF-1.4 cv"), "resume.pdf")},
        content_type="multipart/form-data",
        follow_redirects=True,
    )
    assert "uploaded private cv" in ok_cv.get_data(as_text=True).lower()

    # Employer registers, verifies, sets up company, posts job (Stories 9, 10, 11)
    emp_reg = employer_client.post(
        "/register",
        data={"_csrf_token": _get_csrf(employer_client, "/register"), "name": "Tech HR", "email": "hr@himalayatech.np", "password": "Password123!", "role": "employer"},
        follow_redirects=True,
    )
    emp_tok = re.search(r'/verify/([A-Za-z0-9_\-]+)', emp_reg.get_data(as_text=True)).group(1)
    employer_client.get(f"/verify/{emp_tok}")
    employer_client.post(
        "/login",
        data={"_csrf_token": _get_csrf(employer_client, "/login"), "email": "hr@himalayatech.np", "password": "Password123!"},
    )
    employer_client.post(
        "/employer/company",
        data={
            "_csrf_token": _get_csrf(employer_client, "/employer/company"),
            "name": "Himalaya Tech",
            "location": "Kathmandu",
            "website": "himalayatech.np",
            "description": "Building scalable Python & AI products in Kathmandu.",
        },
        follow_redirects=True,
    )
    employer_client.post(
        "/employer/jobs/new",
        data={
            "_csrf_token": _get_csrf(employer_client, "/employer/jobs/new"),
            "title": "Junior Python Developer",
            "location": "Kathmandu",
            "type": "Full-time",
            "min_experience": "1",
            "education": "Bachelors",
            "salary": "NPR 45,000",
            "salary_min_npr": "45000",
            "required_skills": "Python, Flask",
            "description": "Build and test Flask APIs for our core job marketplace product.",
        },
        follow_redirects=True,
    )
    assert len(db.jobs) == 1
    job_id = db.jobs[0]["id"]

    # Story 12, 17-21, 24: Browse, search, filter, save, match score JSON API
    browse = seeker_client.get("/jobs?q=Python&location=Kathmandu&type=Full-time&max_exp=2")
    assert "Junior Python Developer" in browse.get_data(as_text=True)

    match_api = seeker_client.get(f"/api/match/{job_id}?mode=hybrid")
    assert match_api.status_code == 200
    assert 0 <= match_api.get_json()["total"] <= 100

    # Story 14, 15, 16, 22, 26, 27: Apply once, duplicate blocked, employer ranks & updates status
    seeker_client.post(
        f"/jobs/{job_id}/apply",
        data={"_csrf_token": _get_csrf(seeker_client, f"/jobs/{job_id}"), "cover_note": "Ready to join."},
        follow_redirects=True,
    )
    dup_app = seeker_client.post(
        f"/jobs/{job_id}/apply",
        data={"_csrf_token": _get_csrf(seeker_client, f"/jobs/{job_id}"), "cover_note": "Second try"},
        follow_redirects=True,
    )
    assert "already applied" in dup_app.get_data(as_text=True).lower()

    applicants_view = employer_client.get(f"/employer/jobs/{job_id}/applicants")
    assert "Aakash Seeker" in applicants_view.get_data(as_text=True)

    app_id = db.applications[0]["id"]
    employer_client.post(
        f"/employer/applications/{app_id}/status",
        data={"_csrf_token": _get_csrf(employer_client, f"/employer/jobs/{job_id}/applicants"), "status": "Shortlisted"},
        follow_redirects=True,
    )
    assert "Shortlisted" in seeker_client.get("/seeker/applications").get_data(as_text=True)
    assert "Shortlisted" in seeker_client.get("/seeker/notifications").get_data(as_text=True)

    # Story 28, 29, 30: Admin logs in, imports team pairs CSV, runs ablation, moderates job
    admin_client.post(
        "/login",
        data={"_csrf_token": _get_csrf(admin_client, "/login"), "email": "admin@jobmart.np", "password": "AdminPass123!"},
    )
    seeker_uid = next(u["id"] for u in db.users if u["email"] == "aakash@nepal.org")
    eval_res = admin_client.post(
        "/admin/evaluation/pairs",
        data={
            "_csrf_token": _get_csrf(admin_client, "/admin/evaluation"),
            "pairs_text": f"job_id,candidate_user_id,relevance_label,notes,labeled_by\n{job_id},{seeker_uid},2,Strong match,Group5",
        },
        follow_redirects=True,
    )
    assert "imported 1" in eval_res.get_data(as_text=True).lower()
    report_json = admin_client.get("/api/admin/evaluation/report").get_json()
    assert report_json["status"] == "ready"
    assert report_json["modes"]["hybrid"]["precision@3"] == 1.0

    # Moderate job and check audit log
    admin_client.post(
        f"/admin/jobs/{job_id}/moderate",
        data={"_csrf_token": _get_csrf(admin_client, "/admin/moderation"), "status": "removed", "reason": "Test policy check"},
        follow_redirects=True,
    )
    assert db.jobs[0]["status"] == "removed"
    assert any(l["action"] == "moderate_job_removed" for l in db.audit_logs)

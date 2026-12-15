"""Behave step definitions exercising all 30 Jobmart Nepal user stories."""

import io
import re
from behave import given, then, when
from werkzeug.security import generate_password_hash


def _csrf_for(context, path="/login"):
    res = context.client.get(path)
    match = re.search(r'name="_csrf_token"\s+value="([^"]+)"', res.get_data(as_text=True))
    assert match, f"Missing CSRF token at {path}"
    return match.group(1)


@given('a verified "{role}" user "{email}" with password "{password}"')
def step_seed_user(context, role, email, password):
    context.db.execute(
        "INSERT INTO users (name, email, password_hash, role, verified, active) VALUES (%s, %s, %s, %s, 1, 1)",
        (email.split("@")[0].title(), email.lower(), generate_password_hash(password), role),
    )


@given('an open job "{title}" by "{company}" in "{location}" requiring "{skills}"')
def step_seed_job(context, title, company, location, skills):
    emp_id = context.db.execute(
        "INSERT INTO users (name, email, password_hash, role, verified, active) VALUES (%s, %s, %s, 'employer', 1, 1)",
        (f"{company} Owner", f"{company.lower().replace(' ', '')}@co.np", generate_password_hash("Password123!")),
    )
    comp_id = context.db.execute(
        "INSERT INTO companies (owner_id, name, description, location, website) VALUES (%s, %s, %s, %s, %s)",
        (emp_id, company, "Engineering team in Nepal building software.", location, "https://example.np"),
    )
    job_id = context.db.execute(
        "INSERT INTO jobs (company_id, title, description, location, type, salary, salary_min_npr, min_experience, education, remote_ok) "
        "VALUES (%s, %s, %s, %s, 'Full-time', 'NPR 45,000', 45000, 1, 'Bachelors', 0)",
        (comp_id, title, "Full-stack and AI engineering responsibilities in Nepal.", location),
    )
    for sk in [s.strip() for s in skills.split(",") if s.strip()]:
        sid = context.db.execute("INSERT INTO skills (name, category, taxonomy_code) VALUES (%s, 'Technical', '')", (sk,))
        context.db.execute("INSERT INTO job_skills (job_id, skill_id, required) VALUES (%s, %s, 1)", (job_id, sid))


@when('I register as "{name}" with email "{email}", password "{password}", and role "{role}"')
def step_register(context, name, email, password, role):
    csrf = _csrf_for(context, "/register")
    context.last_response = context.client.post(
        "/register",
        data={"_csrf_token": csrf, "name": name, "email": email, "password": password, "role": role},
        follow_redirects=True,
    )
    body = context.last_response.get_data(as_text=True)
    m = re.search(r'/verify/([A-Za-z0-9_\-]+)', body)
    if m:
        context.tokens["verify"] = m.group(1)


@when("I visit my verification link")
def step_verify_link(context):
    tok = context.tokens["verify"]
    context.last_response = context.client.get(f"/verify/{tok}", follow_redirects=True)


@when('I log in with email "{email}" and password "{password}"')
def step_login(context, email, password):
    csrf = _csrf_for(context, "/login")
    context.last_response = context.client.post(
        "/login",
        data={"_csrf_token": csrf, "email": email, "password": password},
        follow_redirects=True,
    )


@when('I change my password from "{old_pw}" to "{new_pw}"')
def step_change_pw(context, old_pw, new_pw):
    csrf = _csrf_for(context, "/change-password")
    context.last_response = context.client.post(
        "/change-password",
        data={"_csrf_token": csrf, "old_password": old_pw, "new_password": new_pw},
        follow_redirects=True,
    )


@when('I visit "{path}"')
@when('browsing "{path}"')
def step_visit(context, path):
    context.last_response = context.client.get(path)


@when('I save my seeker profile in "{location}" with {years:d} year experience and "{education}"')
def step_save_seeker_profile(context, location, years, education):
    csrf = _csrf_for(context, "/seeker/profile")
    context.last_response = context.client.post(
        "/seeker/profile",
        data={
            "_csrf_token": csrf,
            "headline": "CS Student",
            "location": location,
            "experience_years": str(years),
            "education": education,
            "min_salary_npr": "35000",
            "job_types": ["Full-time"],
        },
        follow_redirects=True,
    )


@when('I add skill "{skill}" at level "{level}"')
def step_add_skill(context, skill, level):
    csrf = _csrf_for(context, "/seeker/profile")
    context.last_response = context.client.post(
        "/seeker/skills",
        data={"_csrf_token": csrf, "skill_name": skill, "level": level},
        follow_redirects=True,
    )


@when('I save company "{name}" in "{location}"')
def step_save_company(context, name, location):
    csrf = _csrf_for(context, "/employer/company")
    context.last_response = context.client.post(
        "/employer/company",
        data={
            "_csrf_token": csrf,
            "name": name,
            "location": location,
            "description": "Engineering company in Nepal building reliable software.",
            "website": "https://company.np",
        },
        follow_redirects=True,
    )


@when('I publish job "{title}" in "{location}" requiring "{skills}"')
def step_publish_job(context, title, location, skills):
    csrf = _csrf_for(context, "/employer/jobs/new")
    context.last_response = context.client.post(
        "/employer/jobs/new",
        data={
            "_csrf_token": csrf,
            "title": title,
            "location": location,
            "type": "Full-time",
            "min_experience": "1",
            "education": "Bachelors",
            "salary": "NPR 45,000",
            "salary_min_npr": "45000",
            "required_skills": skills,
            "description": "Build and test Python Flask applications for Jobmart Nepal.",
        },
        follow_redirects=True,
    )


@when('I upload a valid PDF CV "{filename}"')
def step_upload_cv(context, filename):
    csrf = _csrf_for(context, "/seeker/profile")
    context.last_response = context.client.post(
        "/seeker/cv",
        data={"_csrf_token": csrf, "cv_file": (io.BytesIO(b"%PDF-1.4 demo"), filename)},
        content_type="multipart/form-data",
        follow_redirects=True,
    )


@when("I toggle save on the first job")
def step_toggle_save(context):
    jid = context.db.jobs[0]["id"]
    csrf = _csrf_for(context, f"/jobs/{jid}")
    context.last_response = context.client.post(
        f"/jobs/{jid}/save",
        data={"_csrf_token": csrf},
        follow_redirects=True,
    )


@when('I apply to the first job with cover note "{note}"')
def step_apply_first(context, note):
    jid = context.db.jobs[0]["id"]
    csrf = _csrf_for(context, f"/jobs/{jid}")
    context.last_response = context.client.post(
        f"/jobs/{jid}/apply",
        data={"_csrf_token": csrf, "cover_note": note},
        follow_redirects=True,
    )


@when('I request the match API for the first job in "{mode}" mode')
def step_match_api(context, mode):
    jid = context.db.jobs[0]["id"]
    context.last_response = context.client.get(f"/api/match/{jid}?mode={mode}")


@when('I import team evaluation pairs CSV for the first job and "{email}"')
def step_import_pairs(context, email):
    jid = context.db.jobs[0]["id"]
    uid = next(u["id"] for u in context.db.users if u["email"] == email.lower())
    csrf = _csrf_for(context, "/admin/evaluation")
    context.last_response = context.client.post(
        "/admin/evaluation/pairs",
        data={
            "_csrf_token": csrf,
            "pairs_text": f"job_id,candidate_user_id,relevance_label,notes,labeled_by\n{jid},{uid},2,Fit,Group5",
        },
        follow_redirects=True,
    )


@when('I moderate the first job to "{status}" with reason "{reason}"')
def step_moderate_first(context, status, reason):
    jid = context.db.jobs[0]["id"]
    csrf = _csrf_for(context, "/admin/moderation")
    context.last_response = context.client.post(
        f"/admin/jobs/{jid}/moderate",
        data={"_csrf_token": csrf, "status": status, "reason": reason},
        follow_redirects=True,
    )


@then('the response should contain "{text}"')
@then('browsing "{path}" should contain "{text}"')
def step_assert_contains(context, text, path=None):
    if path:
        context.last_response = context.client.get(path)
    body = context.last_response.get_data(as_text=True)
    assert text.lower() in body.lower(), f"Expected '{text}' in response body."


@then("the response status should be {status:d}")
def step_assert_status(context, status):
    assert context.last_response.status_code == status


@then("the JSON match response should return a total between 0 and 100")
def step_assert_match_json(context):
    assert context.last_response.status_code == 200
    data = context.last_response.get_json()
    assert 0 <= data["total"] <= 100

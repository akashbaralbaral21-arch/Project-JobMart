import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

const PORT = Number(process.env.PORT || 3000);
const ROOT = process.cwd();
const FLASK_DIR = path.join(ROOT, "FlaskApp-OOP");
const STATIC_DIR = path.join(FLASK_DIR, "app", "static");

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const STORY_MATRIX = [
  {
    id: 1,
    title: "Registration",
    summary: "Valid details create a hashed-password account; duplicates rejected",
    backend: [
      { file: "schema.sql", start: 7, end: 18, label: "MySQL users table" },
      { file: "app/routes/auth_routes.py", start: 172, end: 186, label: "POST /api/auth/register" },
      { file: "app/controllers/auth_controller.py", start: 93, end: 136, label: "AuthController.register" },
    ],
    design: [
      { file: "app/templates/auth/register.html", start: 1, end: 44, label: "Registration HTML template" },
      { file: "app/static/css/styles.css", start: 362, end: 438, label: "Auth card & form control CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 81, end: 98, label: "test_story_01" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 141, end: 162, label: "Password reveal toggle JS" },
      { file: "app/static/js/app.js", start: 647, end: 668, label: "Submit loading state JS" },
      { file: "app/templates/auth/register.html", start: 10, end: 36, label: "CSRF + loading form attributes" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 3, end: 10, label: "@story_01 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 59, end: 69, label: "step_register" },
    ],
  },
  {
    id: 2,
    title: "Email Verification",
    summary: "Expiring single-use link verifies the account",
    backend: [
      { file: "schema.sql", start: 19, end: 30, label: "MySQL tokens table" },
      { file: "app/routes/auth_routes.py", start: 188, end: 191, label: "GET /api/auth/verify/<token>" },
      { file: "app/controllers/auth_controller.py", start: 138, end: 147, label: "verify_email_token" },
    ],
    design: [
      { file: "app/templates/auth/verify.html", start: 1, end: 23, label: "Verification result HTML" },
      { file: "app/static/css/styles.css", start: 876, end: 917, label: "Status toast & alert CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 101, end: 112, label: "test_story_02" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 58, end: 84, label: "showToast() feedback helper JS" },
      { file: "app/static/js/app.js", start: 133, end: 139, label: "Toast dismiss state JS" },
      { file: "app/templates/base.html", start: 65, end: 78, label: "Live toast container" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 12, end: 19, label: "@story_02 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 72, end: 75, label: "step_verify_link" },
    ],
  },
  {
    id: 3,
    title: "Login",
    summary: "Correct details start a session; errors reveal nothing",
    backend: [
      { file: "app/routes/auth_routes.py", start: 166, end: 216, label: "/api/auth/session, login & logout" },
      { file: "app/controllers/auth_controller.py", start: 149, end: 167, label: "AuthController.login" },
    ],
    design: [
      { file: "app/templates/auth/login.html", start: 1, end: 33, label: "Login HTML template" },
      { file: "app/static/css/styles.css", start: 362, end: 438, label: "Auth layout & password toggle CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 115, end: 124, label: "test_story_03" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 133, end: 162, label: "Password reveal & toast dismiss JS" },
      { file: "app/static/js/app.js", start: 647, end: 668, label: "Sign-in loading lock JS" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 20, end: 30, label: "@story_03 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 78, end: 85, label: "step_login" },
    ],
  },
  {
    id: 4,
    title: "Reset Password",
    summary: "Emailed expiring token sets a new password",
    backend: [
      { file: "schema.sql", start: 19, end: 30, label: "tokens(purpose='reset')" },
      { file: "app/routes/auth_routes.py", start: 218, end: 231, label: "/api/auth/forgot-password & reset" },
      { file: "app/controllers/auth_controller.py", start: 169, end: 201, label: "Reset token workflow" },
    ],
    design: [
      { file: "app/templates/auth/forgot_password.html", start: 1, end: 28, label: "Forgot password HTML" },
      { file: "app/templates/auth/reset_password.html", start: 1, end: 17, label: "Reset password HTML" },
      { file: "app/static/css/styles.css", start: 362, end: 438, label: "Auth form & input CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 127, end: 137, label: "test_story_04" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 141, end: 162, label: "Password reveal toggle JS" },
      { file: "app/static/js/app.js", start: 647, end: 668, label: "Form loading lock JS" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 31, end: 39, label: "@story_04 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 88, end: 110, label: "Reset password steps" },
    ],
  },
  {
    id: 5,
    title: "Role-Based Access",
    summary: "Each role reaches only its own pages",
    backend: [
      { file: "app/controllers/auth_controller.py", start: 25, end: 60, label: "login_required & role_required" },
      { file: "app/__init__.py", start: 50, end: 87, label: "CSRF & current_user loader" },
    ],
    design: [
      { file: "app/templates/errors/403.html", start: 1, end: 12, label: "403 Forbidden HTML" },
      { file: "app/templates/macros/ui.html", start: 102, end: 128, label: "Role-specific sidebar HTML" },
      { file: "app/static/css/styles.css", start: 146, end: 256, label: "Top bar & role nav CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 140, end: 146, label: "test_story_05" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 114, end: 131, label: "Active role nav & drawer state JS" },
      { file: "app/templates/base.html", start: 23, end: 44, label: "Role navigation & CSRF meta" },
    ],
    bdd: [{ file: "features/stories_01_06_auth.feature", start: 40, end: 48, label: "@story_05 scenario" }],
  },
  {
    id: 6,
    title: "Change Password",
    summary: "Old password checked before saving new one",
    backend: [
      { file: "app/routes/auth_routes.py", start: 233, end: 242, label: "POST /api/auth/change-password" },
      { file: "app/controllers/auth_controller.py", start: 203, end: 220, label: "AuthController.change_password" },
    ],
    design: [
      { file: "app/templates/auth/change_password.html", start: 1, end: 25, label: "Change password HTML" },
      { file: "app/static/css/styles.css", start: 362, end: 438, label: "Security form & input CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 149, end: 158, label: "test_story_06" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 141, end: 162, label: "Password reveal toggle JS" },
      { file: "app/static/js/app.js", start: 647, end: 668, label: "Submit loading state JS" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 49, end: 55, label: "@story_06 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 113, end: 120, label: "step_change_pw" },
    ],
  },
  {
    id: 7,
    title: "Candidate Profile",
    summary: "Seeker creates and edits profile",
    backend: [
      { file: "schema.sql", start: 31, end: 43, label: "candidate_profiles table" },
      { file: "app/routes/profile_routes.py", start: 140, end: 158, label: "GET/POST /api/seeker/profile" },
    ],
    design: [
      { file: "app/templates/seeker/profile.html", start: 10, end: 74, label: "Seeker profile form HTML" },
      { file: "app/static/css/styles.css", start: 654, end: 704, label: "Workspace & sidebar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 161, end: 172, label: "test_story_07" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 248, end: 282, label: "Async fetch /api/seeker/profile JS" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 3, end: 12, label: "@story_07 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 129, end: 144, label: "step_save_seeker_profile" },
    ],
  },
  {
    id: 8,
    title: "Skills Management",
    summary: "Add and remove skills without duplicates",
    backend: [
      { file: "schema.sql", start: 56, end: 83, label: "skills & candidate_skills tables" },
      { file: "app/routes/profile_routes.py", start: 160, end: 179, label: "GET/POST/DELETE /api/seeker/skills" },
    ],
    design: [
      { file: "app/templates/seeker/profile.html", start: 76, end: 108, label: "Skill chips & add form HTML" },
      { file: "app/static/css/styles.css", start: 705, end: 725, label: "Skill chip layout CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 175, end: 187, label: "test_story_08" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 284, end: 383, label: "renderSkillChips() + DELETE/POST JS" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 14, end: 23, label: "@story_08 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 147, end: 165, label: "Add/remove skill steps" },
    ],
  },
  {
    id: 9,
    title: "Company Profile",
    summary: "Employer creates and edits company",
    backend: [
      { file: "schema.sql", start: 44, end: 55, label: "companies table" },
      { file: "app/routes/profile_routes.py", start: 194, end: 208, label: "GET/POST /api/employer/company" },
    ],
    design: [
      { file: "app/templates/employer/company.html", start: 1, end: 47, label: "Company profile HTML" },
      { file: "app/static/css/styles.css", start: 338, end: 405, label: "Workspace card & form grid CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 190, end: 201, label: "test_story_09" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 577, end: 608, label: "data-api-company-form fetch JS" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 25, end: 33, label: "@story_09 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 168, end: 181, label: "step_save_company" },
    ],
  },
  {
    id: 10,
    title: "Post a Job",
    summary: "Validated job with required skills is published",
    backend: [
      { file: "schema.sql", start: 84, end: 111, label: "jobs & job_skills tables" },
      { file: "app/routes/job_routes.py", start: 263, end: 269, label: "POST /api/employer/jobs" },
      { file: "app/models/job_model.py", start: 55, end: 91, label: "JobModel.create_job" },
    ],
    design: [
      { file: "app/templates/employer/job_form.html", start: 1, end: 98, label: "Job posting form HTML" },
      { file: "app/static/css/styles.css", start: 368, end: 438, label: "Form grid & button CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 204, end: 217, label: "test_story_10" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 647, end: 668, label: "Form loading & validation state JS" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 35, end: 42, label: "@story_10 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 184, end: 202, label: "step_publish_job" },
    ],
  },
  {
    id: 11,
    title: "Manage Postings",
    summary: "Owner edits, closes or deletes own jobs",
    backend: [
      { file: "app/routes/job_routes.py", start: 272, end: 293, label: "PUT/DELETE/PATCH /api/employer/jobs/<id>" },
      { file: "app/models/job_model.py", start: 93, end: 147, label: "update_job / set_job_status / delete_job" },
    ],
    design: [
      { file: "app/templates/employer/dashboard.html", start: 29, end: 98, label: "Employer postings table HTML" },
      { file: "app/static/css/styles.css", start: 813, end: 846, label: "Data table & modal dialog CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 220, end: 233, label: "test_story_11" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 490, end: 518, label: "Live status badge toggle JS" },
      { file: "app/static/js/app.js", start: 670, end: 715, label: "Accessible delete modal JS" },
    ],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 44, end: 55, label: "@story_11 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 205, end: 246, label: "Edit/Close/Delete steps" },
    ],
  },
  {
    id: 12,
    title: "Browse Jobs",
    summary: "Open jobs listed with detail page",
    backend: [
      { file: "app/routes/job_routes.py", start: 219, end: 236, label: "GET /api/jobs & /api/jobs/<id>" },
      { file: "app/models/job_model.py", start: 149, end: 164, label: "JobModel.get_job_by_id" },
    ],
    design: [
      { file: "app/templates/jobs/list.html", start: 74, end: 133, label: "Open jobs list HTML" },
      { file: "app/templates/jobs/detail.html", start: 1, end: 66, label: "Job detail page HTML" },
      { file: "app/static/css/styles.css", start: 338, end: 361, label: "Interactive job card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 236, end: 243, label: "test_story_12" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 164, end: 178, label: "Match ring breakdown toggle JS" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 57, end: 63, label: "@story_12 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 249, end: 252, label: "step_open_first_job" },
    ],
  },
  {
    id: 13,
    title: "CV Upload",
    summary: "Type and size checked; file private",
    backend: [
      { file: "app/routes/profile_routes.py", start: 100, end: 113, label: "Private CV upload/download" },
      { file: "app/routes/profile_routes.py", start: 182, end: 192, label: "POST /api/seeker/cv" },
    ],
    design: [
      { file: "app/templates/seeker/profile.html", start: 110, end: 130, label: "CV upload card HTML" },
      { file: "app/static/css/styles.css", start: 876, end: 917, label: "Upload status & toast CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 246, end: 260, label: "test_story_13" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 180, end: 199, label: "CV file type & size validation JS" },
      { file: "app/templates/seeker/profile.html", start: 114, end: 128, label: "Private download & file checks" },
    ],
    bdd: [
      { file: "features/stories_13_20_applications_discovery.feature", start: 3, end: 16, label: "@story_13 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 255, end: 280, label: "CV upload & privacy steps" },
    ],
  },
  {
    id: 14,
    title: "Job Application",
    summary: "One application per job",
    backend: [
      { file: "schema.sql", start: 112, end: 125, label: "applications UNIQUE(job_id, user_id)" },
      { file: "app/routes/application_routes.py", start: 145, end: 153, label: "POST /api/jobs/<id>/apply" },
    ],
    design: [
      { file: "app/templates/jobs/detail.html", start: 78, end: 107, label: "Application cover note card HTML" },
      { file: "app/static/css/styles.css", start: 257, end: 337, label: "Amber CTA & form feedback CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 263, end: 271, label: "test_story_14" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 408, end: 442, label: "data-api-apply-form live card JS" }],
    bdd: [
      { file: "features/stories_13_20_applications_discovery.feature", start: 18, end: 26, label: "@story_14 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 294, end: 302, label: "step_apply_first" },
    ],
  },
  {
    id: 15,
    title: "View Applicants",
    summary: "Employer sees only own applicants",
    backend: [{ file: "app/routes/application_routes.py", start: 184, end: 189, label: "GET /api/employer/jobs/<id>/applicants" }],
    design: [
      { file: "app/templates/employer/applicants.html", start: 1, end: 78, label: "Employer applicants HTML" },
      { file: "app/static/css/styles.css", start: 654, end: 704, label: "Workspace & applicant card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 274, end: 285, label: "test_story_15" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 164, end: 178, label: "Expandable applicant breakdown JS" },
      { file: "app/templates/employer/applicants.html", start: 33, end: 70, label: "Scoped applicant cards & CV link" },
    ],
    bdd: [
      { file: "features/stories_13_20_applications_discovery.feature", start: 28, end: 41, label: "@story_15 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 305, end: 308, label: "step_view_applicants" },
    ],
  },
  {
    id: 16,
    title: "Application Status",
    summary: "Employer updates; seeker sees timeline",
    backend: [{ file: "app/routes/application_routes.py", start: 156, end: 201, label: "Seeker timeline & employer status API" }],
    design: [
      { file: "app/templates/seeker/applications.html", start: 1, end: 55, label: "Application timeline HTML" },
      { file: "app/static/css/styles.css", start: 847, end: 875, label: "Status timeline step CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 288, end: 298, label: "test_story_16" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 520, end: 542, label: "data-api-app-status live badge JS" }],
    bdd: [
      { file: "features/stories_13_20_applications_discovery.feature", start: 43, end: 54, label: "@story_16 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 311, end: 320, label: "step_update_app_status" },
    ],
  },
  {
    id: 17,
    title: "Keyword Search",
    summary: "Title, skill and company search",
    backend: [
      { file: "app/models/job_model.py", start: 193, end: 235, label: "JobModel.search_jobs keyword SQL" },
      { file: "app/routes/job_routes.py", start: 219, end: 229, label: "GET /api/jobs?q=" },
    ],
    design: [
      { file: "app/templates/landing.html", start: 5, end: 35, label: "Hero search bar HTML" },
      { file: "app/static/css/styles.css", start: 473, end: 579, label: "Atmospheric hero & search CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 301, end: 307, label: "test_story_17" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 201, end: 208, label: "Auto-submit & filter state JS" },
      { file: "app/templates/jobs/list.html", start: 31, end: 45, label: "Search query state persistence" },
    ],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 56, end: 62, label: "@story_17 scenario" }],
  },
  {
    id: 18,
    title: "Filters",
    summary: "Location, type and experience combine",
    backend: [{ file: "app/models/job_model.py", start: 213, end: 245, label: "Combined parameterized WHERE" }],
    design: [
      { file: "app/templates/jobs/list.html", start: 31, end: 72, label: "Multi-filter form bar HTML" },
      { file: "app/static/css/styles.css", start: 368, end: 425, label: "2-column filter grid CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 310, end: 316, label: "test_story_18" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 201, end: 208, label: "Filter change state JS" },
      { file: "app/templates/jobs/list.html", start: 31, end: 72, label: "Combined filter state" },
    ],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 64, end: 69, label: "@story_18 scenario" }],
  },
  {
    id: 19,
    title: "Sort and Pagination",
    summary: "Order and page keep filters",
    backend: [{ file: "app/models/job_model.py", start: 236, end: 271, label: "ORDER BY + LIMIT/OFFSET" }],
    design: [
      { file: "app/templates/jobs/list.html", start: 134, end: 150, label: "Sort & pagination HTML" },
      { file: "app/static/css/styles.css", start: 959, end: 968, label: "Pagination bar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 319, end: 325, label: "test_story_19" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 201, end: 208, label: "Sort change auto-submit JS" },
      { file: "app/templates/jobs/list.html", start: 134, end: 150, label: "Query-preserving pagination URLs" },
    ],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 71, end: 76, label: "@story_19 scenario" }],
  },
  {
    id: 20,
    title: "Save Jobs",
    summary: "Save, list and unsave",
    backend: [
      { file: "schema.sql", start: 126, end: 134, label: "saved_jobs table" },
      { file: "app/routes/job_routes.py", start: 239, end: 253, label: "POST /api/jobs/<id>/save & list" },
    ],
    design: [
      { file: "app/templates/seeker/saved.html", start: 1, end: 48, label: "Saved jobs list HTML" },
      { file: "app/static/css/styles.css", start: 338, end: 361, label: "Saved job card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 328, end: 337, label: "test_story_20" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 226, end: 246, label: "data-async-save toggle JS" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 78, end: 87, label: "@story_20 scenario" }],
  },
  {
    id: 21,
    title: "Rule-Based Match",
    summary: "Five weighted scores total 0 to 100",
    backend: [
      { file: "app/matching/rules.py", start: 44, end: 225, label: "5 weighted dimension scorers" },
      { file: "app/routes/matching_routes.py", start: 87, end: 95, label: "GET /api/match/<id>" },
    ],
    design: [
      { file: "app/templates/macros/ui.html", start: 1, end: 67, label: "Circular SVG match ring HTML" },
      { file: "app/static/css/styles.css", start: 726, end: 812, label: "SVG match ring & progress bars CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_core_rules_and_validation.py", start: 23, end: 44, label: "Weight sum & bounds tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 340, end: 349, label: "test_story_21" },
    ],
    frontend_state: [{ file: "app/static/js/app.js", start: 164, end: 178, label: "Expandable match score panel JS" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 3, end: 14, label: "@story_21 scenario" }],
  },
  {
    id: 22,
    title: "Notifications",
    summary: "Status changes notify; mark as read",
    backend: [
      { file: "schema.sql", start: 151, end: 161, label: "notifications table" },
      { file: "app/routes/application_routes.py", start: 162, end: 181, label: "/api/notifications/*" },
    ],
    design: [
      { file: "app/templates/seeker/notifications.html", start: 1, end: 52, label: "Notifications list HTML" },
      { file: "app/static/css/styles.css", start: 440, end: 472, label: "Notification badge & status CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 352, end: 364, label: "test_story_22" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 444, end: 488, label: "Live #header-unread-badge & read JS" }],
    bdd: [
      { file: "features/stories_21_25_matching.feature", start: 16, end: 29, label: "@story_22 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 329, end: 336, label: "step_mark_all_notif" },
    ],
  },
  {
    id: 23,
    title: "Semantic Matching",
    summary: "Similar skills earn partial credit (all-MiniLM-L6-v2 + ESCO/O*NET)",
    backend: [
      { file: "app/matching/semantic.py", start: 55, end: 137, label: "SemanticSkillScorer" },
      { file: "app/matching/taxonomy.py", start: 67, end: 126, label: "ESCO/O*NET graph lookup" },
    ],
    design: [
      { file: "app/templates/jobs/detail.html", start: 31, end: 43, label: "Scoring level selector HTML" },
      { file: "app/static/css/styles.css", start: 726, end: 812, label: "Match ring & partial credit CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 94, end: 116, label: "Semantic & taxonomy unit tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 367, end: 377, label: "test_story_23" },
    ],
    frontend_state: [
      { file: "app/static/js/app.js", start: 164, end: 178, label: "Mode breakdown toggle JS" },
      { file: "app/templates/jobs/detail.html", start: 31, end: 43, label: "Mode switch state (rules/semantic/hybrid)" },
    ],
    bdd: [
      { file: "features/stories_21_25_matching.feature", start: 31, end: 41, label: "@story_23 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 339, end: 347, label: "step_import_taxonomy" },
    ],
  },
  {
    id: 24,
    title: "Match Explanation",
    summary: "Matched, partial, missing shown",
    backend: [{ file: "app/matching/explain.py", start: 91, end: 219, label: "evaluate_match explanation builder" }],
    design: [
      { file: "app/templates/macros/ui.html", start: 69, end: 98, label: "Matched/Partial/Missing HTML" },
      { file: "app/static/css/styles.css", start: 769, end: 812, label: "Dimension breakdown bar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 367, end: 377, label: "test_story_24" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 164, end: 178, label: "Expandable breakdown DOM toggle JS" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 43, end: 51, label: "@story_24 scenario" }],
  },
  {
    id: 25,
    title: "Skill Guidance",
    summary: "Suggests skills missing for target jobs",
    backend: [
      { file: "app/matching/explain.py", start: 222, end: 295, label: "suggest_skill_guidance" },
      { file: "app/routes/matching_routes.py", start: 79, end: 84, label: "GET /api/seeker/guidance" },
    ],
    design: [
      { file: "app/templates/seeker/skills_guidance.html", start: 1, end: 65, label: "Skill gap guidance table HTML" },
      { file: "app/static/css/styles.css", start: 813, end: 846, label: "Guidance table & badge CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 118, end: 128, label: "test_skill_guidance_ranks_missing" },
      { file: "tests/integration/test_routes_and_stories.py", start: 380, end: 389, label: "test_story_25" },
    ],
    frontend_state: [{ file: "app/static/js/app.js", start: 385, end: 406, label: "data-api-quick-skill add JS" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 53, end: 61, label: "@story_25 scenario" }],
  },
  {
    id: 26,
    title: "Employer Dashboard",
    summary: "Counts of jobs and applicants",
    backend: [{ file: "app/routes/job_routes.py", start: 256, end: 260, label: "GET /api/employer/dashboard" }],
    design: [
      { file: "app/templates/employer/dashboard.html", start: 1, end: 98, label: "Dashboard metric cards HTML" },
      { file: "app/static/css/styles.css", start: 626, end: 653, label: "Tabular stat card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 392, end: 401, label: "test_story_26" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 490, end: 518, label: "Async status updates in table JS" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 3, end: 12, label: "@story_26 scenario" }],
  },
  {
    id: 27,
    title: "Applicant Ranking",
    summary: "Sorted by score with reasons",
    backend: [{ file: "app/routes/matching_routes.py", start: 98, end: 106, label: "GET /api/employer/jobs/<id>/rank" }],
    design: [
      { file: "app/templates/employer/applicants.html", start: 1, end: 78, label: "Ranked applicant cards HTML" },
      { file: "app/static/css/styles.css", start: 726, end: 812, label: "Applicant match ring & bars CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 404, end: 419, label: "test_story_27" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 164, end: 178, label: "Expandable score breakdown JS" }],
    bdd: [
      { file: "features/stories_26_30_employer_admin.feature", start: 14, end: 29, label: "@story_27 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 350, end: 353, label: "step_rank_applicants_api" },
    ],
  },
  {
    id: 28,
    title: "Matching Evaluation",
    summary: "Precision@K, NDCG@K and ablation report on team CSV pairs",
    backend: [
      { file: "app/matching/evaluate.py", start: 59, end: 182, label: "Precision@K, NDCG@K, ablation" },
      { file: "app/routes/matching_routes.py", start: 140, end: 174, label: "/api/admin/evaluation/*" },
    ],
    design: [
      { file: "app/templates/admin/evaluation.html", start: 1, end: 103, label: "CSV importer & ablation table HTML" },
      { file: "app/static/css/styles.css", start: 813, end: 846, label: "Ablation metrics data table CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 130, end: 170, label: "IR metrics & non-fabrication tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 422, end: 440, label: "test_story_28" },
    ],
    frontend_state: [
      { file: "app/static/js/app.js", start: 210, end: 224, label: "CSV pre-flight validation JS" },
      { file: "app/templates/admin/evaluation.html", start: 53, end: 100, label: "Waiting-for-data & CSV state" },
    ],
    bdd: [
      { file: "features/stories_26_30_employer_admin.feature", start: 31, end: 40, label: "@story_28 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 356, end: 368, label: "step_import_pairs" },
    ],
  },
  {
    id: 29,
    title: "User Management",
    summary: "Admin searches and deactivates users",
    backend: [{ file: "app/routes/admin_routes.py", start: 92, end: 111, label: "GET /api/admin/users & toggle" }],
    design: [
      { file: "app/templates/admin/users.html", start: 1, end: 100, label: "Admin user directory HTML" },
      { file: "app/static/css/styles.css", start: 813, end: 846, label: "Admin directory table CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 443, end: 450, label: "test_story_29" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 544, end: 575, label: "data-api-user-toggle instant badge JS" }],
    bdd: [
      { file: "features/stories_26_30_employer_admin.feature", start: 42, end: 51, label: "@story_29 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 371, end: 379, label: "step_deactivate_user" },
    ],
  },
  {
    id: 30,
    title: "Moderation and Logs",
    summary: "Admin removes jobs; actions logged",
    backend: [
      { file: "schema.sql", start: 162, end: 172, label: "audit_logs table" },
      { file: "app/routes/admin_routes.py", start: 114, end: 130, label: "/api/admin/moderation & moderate" },
    ],
    design: [
      { file: "app/templates/admin/moderation_logs.html", start: 1, end: 104, label: "Moderation & audit logs HTML" },
      { file: "app/static/css/styles.css", start: 813, end: 846, label: "Audit log table & status CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 453, end: 462, label: "test_story_30" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 610, end: 645, label: "data-api-job-moderate live badge JS" }],
    bdd: [
      { file: "features/stories_26_30_employer_admin.feature", start: 53, end: 58, label: "@story_30 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 382, end: 390, label: "step_moderate_first" },
    ],
  },
];

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function listTree(dir, baseRel = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  const out = [];
  for (const ent of entries) {
    if (ent.name === "__pycache__" || ent.name.startsWith(".pytest")) continue;
    const rel = baseRel ? `${baseRel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      out.push({ type: "dir", name: ent.name, path: rel, children: listTree(path.join(dir, ent.name), rel) });
    } else {
      out.push({ type: "file", name: ent.name, path: rel });
    }
  }
  return out;
}

function readFileSlice(relPath, startLine, endLine) {
  const safePath = path.resolve(FLASK_DIR, relPath || "");
  if (!safePath.startsWith(FLASK_DIR + path.sep) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    return null;
  }
  const lines = fs.readFileSync(safePath, "utf8").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  const s = Math.max(1, Number(startLine) || 1);
  const e = Math.min(lines.length, Number(endLine) || lines.length);
  const sliced = lines.slice(s - 1, e).map((line, i) => `${String(s + i).padStart(4, " ")} | ${line}`).join("\n");
  return { path: relPath, start: s, end: e, totalLines: lines.length, content: sliced };
}

function runPythonMatch(payload) {
  return new Promise((resolve, reject) => {
    const pyScript = [
      "import json, sys",
      "from app.matching.explain import evaluate_match",
      "from app.matching.taxonomy import build_taxonomy_lookup",
      "data = json.load(sys.stdin)",
      "tax_rows = data.get('taxonomy', [])",
      "tax_map = build_taxonomy_lookup(tax_rows)",
      "res = evaluate_match(data['candidate'], data['job'], mode=data.get('mode', 'hybrid'), taxonomy_lookup=tax_map)",
      "print(json.dumps(res))",
    ].join("\n");

    const child = execFile(
      "python3",
      ["-c", pyScript],
      { cwd: ROOT, env: { ...process.env, PYTHONPATH: FLASK_DIR }, timeout: 10_000 },
      (err, stdout, stderr) => {
        if (err) return reject(new Error(stderr || err.message));
        try {
          resolve(JSON.parse(stdout));
        } catch (parseErr) {
          reject(parseErr);
        }
      }
    );
    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

function runUnitTests() {
  return new Promise((resolve) => {
    execFile(
      "python3",
      ["-m", "unittest", "discover", "-s", "FlaskApp-OOP/tests/unit", "-v"],
      { cwd: ROOT, timeout: 15_000 },
      (err, stdout, stderr) => {
        resolve({
          ok: !err,
          exitCode: err ? err.code || 1 : 0,
          output: (stdout + "\n" + stderr).trim(),
        });
      }
    );
  });
}

function renderHtml() {
  const storyItems = STORY_MATRIX.map(
    (st) => `
      <button type="button" class="sidebar-link story-pick-btn" data-story-id="${st.id}" data-story-title="${st.title.toLowerCase()}" style="width:100%; border:none; background:transparent; text-align:left; cursor:pointer;">
        <span><strong class="tabular">${String(st.id).padStart(2, "0")}.</strong> ${st.title}</span>
      </button>`
  ).join("");

  return `<!doctype html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Jobmart Nepal — Explainable AI Job Marketplace</title>
    <meta name="description" content="Your Career. Our Priority. Explainable two-way job and candidate matching platform for early-career technical roles in Nepal." />
    <meta property="og:title" content="Jobmart Nepal — Explainable AI Job Marketplace" />
    <meta property="og:description" content="Your Career. Our Priority. Explainable two-way job and candidate matching platform for early-career technical roles in Nepal." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/static/css/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand">
          <span class="brand-mark" aria-hidden="true">JN</span>
          <span>Jobmart Nepal</span>
        </a>
        <nav class="nav-links" aria-label="Workspace sections">
          <a href="#story-code-explorer" class="nav-link">30-Story Explorer</a>
          <a href="#folder-explorer" class="nav-link">Folder Tree</a>
          <a href="#matching-sandbox" class="nav-link">Live Match Engine</a>
          <a href="#unit-tests" class="nav-link">TDD Verification</a>
        </nav>
        <div class="header-actions">
          <button id="theme-toggle" type="button" class="btn btn-secondary btn-sm" aria-pressed="false">Dark mode</button>
        </div>
      </div>
    </header>

    <section class="hero">
      <div class="container hero-split">
        <div style="display:flex; flex-direction:column; justify-content:center;">
          <span class="hero-eyebrow">ST4005CMD Integrative Project &middot; AI 40A Group 5 &middot; Your Career. Our Priority.</span>
          <h1 class="hero-title">Explainable Two-Way Career Matching</h1>
          <p class="hero-subtitle">
            Complete OOP Python Flask + MySQL (<code>flask_crud</code>) MVC architecture inside <code>FlaskApp-OOP/</code>.
            Inspect all 30 user stories across Backend, Design (HTML + CSS), TDD, Frontend State (JS), and BDD, or test the Python matching engine live below.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:0.75rem;">
            <a href="#story-code-explorer" class="btn btn-amber">Explore 30 User Stories</a>
            <a href="#matching-sandbox" class="btn btn-secondary" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.24);">Run Live Python Match</a>
          </div>
        </div>

        <div class="hero-showcase">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem;">
            <div>
              <div style="font-size:0.78rem; color:#fde68a; font-weight:600;">Architecture Overview</div>
              <h2 style="margin:0.2rem 0 0; font-size:1.15rem; color:#ffffff;">5 Layers Per User Story</h2>
            </div>
            <span class="tabular" style="font-family:var(--font-display); font-size:1.4rem; font-weight:800; color:#34d399;">30 &times; 5</span>
          </div>
          <div style="display:grid; gap:0.65rem; font-size:0.84rem;">
            <div>
              <div style="display:flex; justify-content:space-between;"><span>01. Backend (MySQL + OOP Routes/Controllers)</span><span class="tabular">100%</span></div>
              <div class="hero-showcase-bar"><div class="hero-showcase-fill" style="width:100%;"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between;"><span>02. Frontend Design (Jinja2 HTML + styles.css)</span><span class="tabular">100%</span></div>
              <div class="hero-showcase-bar"><div class="hero-showcase-fill" style="width:100%;"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between;"><span>03. TDD Testing (Unit &amp; Integration Suites)</span><span class="tabular">100%</span></div>
              <div class="hero-showcase-bar"><div class="hero-showcase-fill" style="width:100%;"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between;"><span>04. Frontend State (Vanilla app.js + CSRF API)</span><span class="tabular">100%</span></div>
              <div class="hero-showcase-bar"><div class="hero-showcase-fill" style="width:100%;"></div></div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between;"><span>05. BDD Scenarios (Behave Feature + Steps)</span><span class="tabular">100%</span></div>
              <div class="hero-showcase-bar"><div class="hero-showcase-fill" style="width:100%;"></div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-bottom:0;">
      <div class="container">
        <div class="kpi-strip">
          <div class="kpi-card">
            <div class="kpi-value">30 Stories</div>
            <div class="kpi-label">Auth, Profiles, Jobs, Matching, Admin</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">HTML + CSS + JS</div>
            <div class="kpi-label">Responsive templates, styles.css &amp; app.js linked per story</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">5 Dimensions</div>
            <div class="kpi-label">Skills 40 · Exp 20 · Edu 15 · Loc 15 · Pref 10</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-value">3 Modes</div>
            <div class="kpi-label">Rules baseline, MiniLM semantic, ESCO/O*NET hybrid</div>
          </div>
        </div>
      </div>
    </section>

    <main class="container section" style="display:grid; gap:1.75rem;">
      <section id="story-code-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">30-Story &times; 5-Layer Code Explorer</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Select any story (1–30) and switch across Backend, Frontend Design (HTML &amp; CSS), TDD, Frontend State (JS), and BDD.</p>
          </div>
          <input id="story-filter" type="search" class="form-control" style="max-width:260px;" placeholder="Filter stories (e.g. Match, CV, Admin)..." aria-label="Filter user stories" />
        </div>

        <div class="workspace-layout" style="padding:0;">
          <aside class="sidebar" style="max-height:560px; overflow-y:auto;">
            <div class="sidebar-title">User Stories (01–30)</div>
            ${storyItems}
          </aside>

          <div style="display:grid; gap:1rem; min-width:0;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.75rem; align-items:center;">
              <div>
                <h3 id="active-story-heading" style="margin:0;">Story #1: Registration</h3>
                <div id="active-story-summary" class="form-hint"></div>
              </div>
              <div id="layer-tabs" class="explorer-tabs">
                <button type="button" class="btn btn-primary btn-sm layer-tab" data-layer="backend">1. Backend (DB &amp; API)</button>
                <button type="button" class="btn btn-ghost btn-sm layer-tab" data-layer="design">2. Design (HTML + CSS)</button>
                <button type="button" class="btn btn-ghost btn-sm layer-tab" data-layer="tdd">3. TDD Testing</button>
                <button type="button" class="btn btn-ghost btn-sm layer-tab" data-layer="frontend_state">4. State (JS + API)</button>
                <button type="button" class="btn btn-ghost btn-sm layer-tab" data-layer="bdd">5. BDD Testing</button>
              </div>
            </div>
            <div id="story-code-panels" style="display:grid; gap:1rem;"></div>
          </div>
        </div>
      </section>

      <section id="folder-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">FlaskApp-OOP/ Folder Structure &amp; Source Viewer</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Click any file in the project tree to inspect its full source code.</p>
          </div>
          <button id="copy-full-file-btn" type="button" class="btn btn-secondary btn-sm">Copy File</button>
        </div>
        <div class="workspace-layout" style="padding:0;">
          <aside id="tree-container" class="sidebar" style="max-height:500px; overflow-y:auto; font-family:var(--font-mono); font-size:0.82rem;"></aside>
          <div style="min-width:0;">
            <div class="code-panel">
              <div class="code-panel-head">
                <strong id="viewer-filename" style="font-family:var(--font-mono);">Select a file...</strong>
                <span id="viewer-lines" class="badge badge-neutral tabular"></span>
              </div>
              <pre id="viewer-code" class="code-pre" style="max-height:460px;"></pre>
            </div>
          </div>
        </div>
      </section>

      <section id="matching-sandbox" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">Live Python 5-Dimension Matching Sandbox</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Executes <code>FlaskApp-OOP/app/matching/explain.py</code> directly with Python 3.11.</p>
          </div>
          <div id="score-ring-wrap" class="match-widget"></div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem;">
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="Python, Django, MySQL, Docker" data-job="Python, Django, MySQL, Docker" data-exp="2" data-mode="hybrid">Preset: Strong Fit</button>
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="Python, Flask, PostgreSQL" data-job="Python, Django, Docker" data-exp="1" data-mode="hybrid">Preset: ESCO/O*NET Partial</button>
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="HTML, CSS" data-job="Python, FastAPI, Docker, PyTorch" data-exp="0" data-mode="hybrid">Preset: Skill Gap</button>
        </div>

        <form id="match-form" class="form-grid">
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="cand-skills">Candidate Skills (comma-separated)</label>
              <input id="cand-skills" class="form-control" value="Python, Flask, PostgreSQL" />
            </div>
            <div class="form-group">
              <label class="form-label" for="job-skills">Job Required Skills (comma-separated)</label>
              <input id="job-skills" class="form-control" value="Python, Django, Docker" />
            </div>
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="match-mode">Scoring Mode</label>
              <select id="match-mode" class="form-control">
                <option value="hybrid">Hybrid (Rules + Semantic + ESCO/O*NET)</option>
                <option value="semantic">Semantic Similarity</option>
                <option value="rules">Rule-Based Baseline</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="cand-exp">Candidate Years Experience (Job min: 1)</label>
              <input id="cand-exp" type="number" min="0" max="15" class="form-control" value="1" />
            </div>
          </div>
          <div>
            <button id="run-match-btn" type="submit" class="btn btn-amber">Evaluate Match via Python</button>
          </div>
        </form>
        <div id="match-output" class="match-breakdown" hidden></div>
      </section>

      <section id="unit-tests" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">TDD Unit Suite Verification</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Executes <code>python3 -m unittest discover -s FlaskApp-OOP/tests/unit -v</code>.</p>
          </div>
          <button id="run-tests-btn" type="button" class="btn btn-primary btn-sm">Run Python Unit Tests</button>
        </div>
        <pre id="test-output" class="code-pre" style="border-radius:var(--radius-sm); min-height:90px;">Click "Run Python Unit Tests" to execute the matching &amp; validation tests live.</pre>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container" style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:1rem;">
        <div><strong>Jobmart Nepal</strong> — Your Career. Our Priority. (ST4005CMD AI 40A Group 5)</div>
        <div>OOP Flask + MySQL (flask_crud) &middot; Jinja2 HTML + styles.css + app.js</div>
      </div>
    </footer>

    <script>
      (function () {
        const STORIES = ${JSON.stringify(STORY_MATRIX)};
        const root = document.documentElement;
        const themeBtn = document.getElementById("theme-toggle");
        if (themeBtn) {
          themeBtn.addEventListener("click", function () {
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            themeBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
            themeBtn.textContent = next === "dark" ? "Light mode" : "Dark mode";
          });
        }

        function esc(str) {
          return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        }

        function fileExtTag(filePath) {
          if (filePath.endsWith(".css")) return "CSS";
          if (filePath.endsWith(".js")) return "JS";
          if (filePath.endsWith(".html")) return "HTML";
          if (filePath.endsWith(".py")) return "PYTHON";
          if (filePath.endsWith(".sql")) return "SQL";
          if (filePath.endsWith(".feature")) return "BDD";
          return "FILE";
        }

        let activeStoryId = 1;
        let activeLayer = "backend";

        async function loadStoryCode() {
          const st = STORIES.find(x => x.id === activeStoryId) || STORIES[0];
          document.getElementById("active-story-heading").textContent = "Story #" + st.id + ": " + st.title;
          document.getElementById("active-story-summary").textContent = st.summary;

          document.querySelectorAll(".story-pick-btn").forEach(b => {
            b.classList.toggle("is-active", Number(b.getAttribute("data-story-id")) === activeStoryId);
          });
          document.querySelectorAll(".layer-tab").forEach(b => {
            const on = b.getAttribute("data-layer") === activeLayer;
            b.className = "btn btn-sm layer-tab " + (on ? "btn-primary" : "btn-ghost");
          });

          const panels = document.getElementById("story-code-panels");
          const refs = st[activeLayer] || [];
          panels.innerHTML = "<div class='form-hint'>Loading source code...</div>";

          const blocks = await Promise.all(refs.map(async (ref) => {
            const res = await fetch("/api/preview/file?path=" + encodeURIComponent(ref.file) + "&start=" + ref.start + "&end=" + ref.end);
            const data = await res.json();
            if (!res.ok) return "<div class='toast toast-error'>Could not load " + esc(ref.file) + "</div>";
            const ext = fileExtTag(ref.file);
            return (
              "<div class='code-panel'>" +
              "<div class='code-panel-head'>" +
              "<span><span class='badge badge-indigo' style='margin-right:0.45rem;'>" + ext + "</span><strong>" + esc(ref.label) + "</strong> &middot; <code>FlaskApp-OOP/" + esc(ref.file) + "</code> <span class='tabular'>(L" + data.start + "–L" + data.end + ")</span></span>" +
              "<div style='display:flex; gap:0.35rem;'>" +
              "<button type='button' class='btn btn-secondary btn-sm copy-snippet-btn'>Copy</button>" +
              "<button type='button' class='btn btn-ghost btn-sm open-full-file' data-file='" + esc(ref.file) + "'>Full file</button>" +
              "</div>" +
              "</div>" +
              "<pre class='code-pre'>" + esc(data.content) + "</pre>" +
              "</div>"
            );
          }));
          panels.innerHTML = blocks.join("");

          panels.querySelectorAll(".copy-snippet-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
              const pre = btn.closest(".code-panel")?.querySelector("pre");
              if (!pre || !navigator.clipboard) return;
              await navigator.clipboard.writeText(pre.textContent || "");
              const orig = btn.textContent;
              btn.textContent = "Copied";
              setTimeout(() => { btn.textContent = orig; }, 1200);
            });
          });
          panels.querySelectorAll(".open-full-file").forEach(btn => {
            btn.addEventListener("click", () => {
              openFullFile(btn.getAttribute("data-file"));
              document.getElementById("folder-explorer").scrollIntoView({ behavior: "smooth" });
            });
          });
        }

        document.querySelectorAll(".story-pick-btn").forEach(b => {
          b.addEventListener("click", () => {
            activeStoryId = Number(b.getAttribute("data-story-id"));
            loadStoryCode();
          });
        });
        document.querySelectorAll(".layer-tab").forEach(b => {
          b.addEventListener("click", () => {
            activeLayer = b.getAttribute("data-layer");
            loadStoryCode();
          });
        });

        const storyFilter = document.getElementById("story-filter");
        if (storyFilter) {
          storyFilter.addEventListener("input", () => {
            const q = storyFilter.value.trim().toLowerCase();
            document.querySelectorAll(".story-pick-btn").forEach(b => {
              const id = b.getAttribute("data-story-id") || "";
              const title = b.getAttribute("data-story-title") || "";
              const match = !q || title.includes(q) || id === q;
              b.style.display = match ? "flex" : "none";
            });
          });
        }

        loadStoryCode();

        // Folder tree + full file viewer
        let currentFullText = "";
        async function openFullFile(relPath) {
          const res = await fetch("/api/preview/file?path=" + encodeURIComponent(relPath));
          const data = await res.json();
          if (!res.ok) return;
          currentFullText = data.content || "";
          document.getElementById("viewer-filename").textContent = "FlaskApp-OOP/" + data.path;
          document.getElementById("viewer-lines").textContent = data.totalLines + " lines";
          document.getElementById("viewer-code").textContent = currentFullText;
          document.querySelectorAll(".tree-file-btn").forEach(b => {
            b.classList.toggle("is-active", b.getAttribute("data-file") === relPath);
          });
        }

        const copyFullBtn = document.getElementById("copy-full-file-btn");
        if (copyFullBtn) {
          copyFullBtn.addEventListener("click", async () => {
            if (!currentFullText || !navigator.clipboard) return;
            await navigator.clipboard.writeText(currentFullText);
            copyFullBtn.textContent = "Copied";
            setTimeout(() => { copyFullBtn.textContent = "Copy File"; }, 1200);
          });
        }

        function renderTreeNodes(nodes, depth) {
          return nodes.map(n => {
            const pad = depth * 12;
            if (n.type === "dir") {
              return "<div class='tree-dir' style='padding-left:" + (pad + 4) + "px;'>" + esc(n.name) + "/</div>" + renderTreeNodes(n.children || [], depth + 1);
            }
            return "<button type='button' class='sidebar-link tree-file-btn' data-file='" + esc(n.path) + "' style='width:100%; border:none; background:transparent; text-align:left; cursor:pointer; padding:3px 8px 3px " + (pad + 6) + "px; font-family:inherit; font-size:0.8rem;'>" + esc(n.name) + "</button>";
          }).join("");
        }

        fetch("/api/preview/tree").then(r => r.json()).then(tree => {
          const box = document.getElementById("tree-container");
          box.innerHTML = "<div class='sidebar-title'>FlaskApp-OOP/</div>" + renderTreeNodes(tree, 0);
          box.querySelectorAll(".tree-file-btn").forEach(btn => {
            btn.addEventListener("click", () => openFullFile(btn.getAttribute("data-file")));
          });
          openFullFile("app/static/css/styles.css");
        });

        // Live Python match sandbox
        const form = document.getElementById("match-form");
        const out = document.getElementById("match-output");
        const ringWrap = document.getElementById("score-ring-wrap");

        document.querySelectorAll(".preset-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            document.getElementById("cand-skills").value = btn.getAttribute("data-cand") || "";
            document.getElementById("job-skills").value = btn.getAttribute("data-job") || "";
            document.getElementById("cand-exp").value = btn.getAttribute("data-exp") || "1";
            document.getElementById("match-mode").value = btn.getAttribute("data-mode") || "hybrid";
            runMatch();
          });
        });

        async function runMatch() {
          const candSkills = document.getElementById("cand-skills").value.split(",").map(s => s.trim()).filter(Boolean);
          const jobSkills = document.getElementById("job-skills").value.split(",").map(s => s.trim()).filter(Boolean);
          const mode = document.getElementById("match-mode").value;
          const exp = Number(document.getElementById("cand-exp").value || 0);

          const res = await fetch("/api/preview/match", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode,
              taxonomy: [
                { source_skill: "Flask", target_skill: "Django", relation_type: "same_framework_family", similarity_weight: 0.78, source_standard: "ESCO" },
                { source_skill: "PostgreSQL", target_skill: "MySQL", relation_type: "relational_sql_sibling", similarity_weight: 0.80, source_standard: "ONET" }
              ],
              candidate: {
                skills: candSkills.map(name => ({ name, level: "Intermediate" })),
                experience_years: exp,
                education: "Bachelors",
                location: "Kathmandu",
                preferences: { job_types: ["Full-time"], min_salary_npr: 35000, remote_preferred: false }
              },
              job: {
                title: "Junior Backend Developer",
                skills: jobSkills.map(name => ({ name, required: 1 })),
                min_experience: 1,
                education: "Bachelors",
                location: "Kathmandu",
                type: "Full-time",
                salary_min_npr: 45000,
                remote_ok: false
              }
            })
          });
          const data = await res.json();
          const circ = 113.1;
          const offset = (circ * (1 - data.total / 100)).toFixed(2);
          ringWrap.innerHTML =
            '<div class="match-ring-btn">' +
            '<svg class="match-ring-svg" viewBox="0 0 44 44"><circle class="match-ring-bg" cx="22" cy="22" r="18"></circle>' +
            '<circle class="match-ring-fg ' + (data.total >= 75 ? 'is-high' : 'is-mid') + '" cx="22" cy="22" r="18" stroke-dasharray="113.1" stroke-dashoffset="' + offset + '"></circle></svg>' +
            '<div><strong class="tabular">' + data.total + '/100</strong><div style="font-size:0.75rem;color:var(--text-muted);">' + esc(mode) + '</div></div></div>';

          const expObj = data.explanation || {};
          const reasons = expObj.reasons || {};
          const dims = [
            ["Skills", data.skills, data.weights.skills, reasons.skills],
            ["Experience", data.experience, data.weights.experience, reasons.experience],
            ["Education", data.education, data.weights.education, reasons.education],
            ["Location", data.location, data.weights.location, reasons.location],
            ["Preferences", data.preferences, data.weights.preferences, reasons.preferences]
          ];
          const bars = dims.map(([label, val, max, reason]) => {
            const pct = max ? Math.round((val / max) * 100) : 0;
            return '<div><div class="dim-bar-head"><span>' + label + '</span><span class="tabular">' + val + '/' + max + '</span></div>' +
              '<div class="dim-track"><div class="dim-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="dim-reason">' + esc(reason || "") + '</div></div>';
          }).join("");

          const matched = (expObj.matched_skills || []).map(m => '<span class="badge badge-success">Matched: ' + esc(m.skill) + '</span>').join(" ");
          const partial = (expObj.partial_skills || []).map(p => '<span class="badge badge-warning">Partial (' + Math.round((p.credit || 0) * 100) + '%): ' + esc(p.required_skill) + ' &larr; ' + esc(p.candidate_skill) + '</span>').join(" ");
          const missing = (expObj.missing_skills || []).map(m => '<span class="badge badge-danger">Missing: ' + esc(m.skill) + '</span>').join(" ");

          out.removeAttribute("hidden");
          out.innerHTML =
            '<p style="margin-top:0;"><strong>Summary:</strong> ' + esc(reasons.summary || "") + '</p>' +
            '<div class="dim-bar-list">' + bars + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">' + matched + partial + missing + '</div>';
        }

        if (form) {
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            runMatch();
          });
          runMatch();
        }

        const testBtn = document.getElementById("run-tests-btn");
        const testOut = document.getElementById("test-output");
        if (testBtn && testOut) {
          testBtn.addEventListener("click", async function () {
            testBtn.disabled = true;
            testOut.textContent = "Running Python unit test suite...";
            const res = await fetch("/api/preview/tests", { method: "POST" });
            const data = await res.json();
            testOut.textContent = data.output || "Completed.";
            testBtn.disabled = false;
          });
        }
      })();
    </script>
  </body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || "/", "http://localhost");
    const reqPath = decodeURIComponent(parsedUrl.pathname);

    if (req.method === "OPTIONS") {
      res.writeHead(204, { Allow: "GET, HEAD, POST, OPTIONS" });
      return res.end();
    }

    if (reqPath === "/health") {
      const body = JSON.stringify({ ok: true, app: "Jobmart Nepal Preview" });
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": Buffer.byteLength(body),
      });
      return res.end(req.method === "HEAD" ? undefined : body);
    }

    if (reqPath === "/api/preview/tree") {
      return sendJson(res, 200, listTree(FLASK_DIR));
    }

    if (reqPath === "/api/preview/file") {
      const fileData = readFileSlice(
        parsedUrl.searchParams.get("path"),
        parsedUrl.searchParams.get("start"),
        parsedUrl.searchParams.get("end")
      );
      if (!fileData) return sendJson(res, 404, { ok: false, error: "File not found" });
      return sendJson(res, 200, fileData);
    }

    if (reqPath.startsWith("/static/")) {
      const rel = reqPath.slice("/static/".length);
      const fullPath = path.resolve(STATIC_DIR, rel);
      if (!fullPath.startsWith(STATIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        return res.end("Not found");
      }
      const ext = path.extname(fullPath);
      const stat = fs.statSync(fullPath);
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Content-Length": stat.size,
      });
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(fullPath).pipe(res);
    }

    if (req.method === "POST" && reqPath === "/api/preview/match") {
      try {
        const payload = await readJsonBody(req);
        const result = await runPythonMatch(payload);
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    if (req.method === "POST" && reqPath === "/api/preview/tests") {
      const result = await runUnitTests();
      return sendJson(res, 200, result);
    }

    const html = renderHtml();
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": Buffer.byteLength(html),
    });
    res.end(req.method === "HEAD" ? undefined : html);
  } catch (_err) {
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    }
    res.end("Internal preview error");
  }
});

server.on("clientError", (_err, socket) => {
  if (socket.writable) socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
});

server.on("error", (err) => {
  console.error("Preview server error:", err);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Jobmart Nepal preview gateway listening on port ${PORT}`);
});

function shutdown() {
  if (typeof server.closeAllConnections === "function") {
    server.closeAllConnections();
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

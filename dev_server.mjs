import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

const PORT = Number(process.env.PORT || 3000);
const ROOT = process.cwd();
const FLASK_DIR = path.join(ROOT, "JobMart-Updated");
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
      { file: "app/controllers/auth_controller.py", start: 75, end: 119, label: "AuthController.register" },
      { file: "app/validation.py", start: 67, end: 94, label: "Pure-Python registration validation" },
    ],
    design: [
      { file: "app/templates/auth/register.html", start: 1, end: 44, label: "Registration HTML template" },
      { file: "app/static/css/tokens.css", start: 1, end: 88, label: "Design tokens (neutrals, cobalt, semantic)" },
      { file: "app/static/css/styles.css", start: 295, end: 375, label: "Auth card, inputs & validation CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_github_validation_and_models.py", start: 40, end: 72, label: "GitHub role & password unit tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 81, end: 98, label: "test_story_01" },
    ],
    frontend_state: [
      { file: "app/static/js/app.js", start: 236, end: 279, label: "Password toggle & inline validation JS" },
      { file: "app/static/js/app.js", start: 761, end: 782, label: "Submit loading state JS" },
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
      { file: "app/controllers/auth_controller.py", start: 121, end: 130, label: "verify_email_token" },
      { file: "app/services/mailer.py", start: 10, end: 42, label: "Mailer.send_or_log service" },
    ],
    design: [
      { file: "app/templates/auth/verify.html", start: 1, end: 23, label: "Verification result HTML" },
      { file: "app/static/css/styles.css", start: 953, end: 988, label: "State banner & toast feedback CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 101, end: 112, label: "test_story_02" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 48, end: 72, label: "showToast() feedback helper JS" },
      { file: "app/static/js/app.js", start: 228, end: 234, label: "Toast dismiss state JS" },
      { file: "app/templates/base.html", start: 72, end: 85, label: "Live toast container" },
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
      { file: "app/controllers/auth_controller.py", start: 132, end: 150, label: "AuthController.login" },
    ],
    design: [
      { file: "app/templates/auth/login.html", start: 1, end: 33, label: "Login HTML template" },
      { file: "app/static/css/styles.css", start: 295, end: 375, label: "Auth layout & password toggle CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 115, end: 124, label: "test_story_03" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 228, end: 279, label: "Password reveal, validation & toast JS" },
      { file: "app/static/js/app.js", start: 761, end: 782, label: "Sign-in loading lock JS" },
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
      { file: "app/controllers/auth_controller.py", start: 152, end: 184, label: "Reset token workflow" },
    ],
    design: [
      { file: "app/templates/auth/forgot_password.html", start: 1, end: 28, label: "Forgot password HTML" },
      { file: "app/templates/auth/reset_password.html", start: 1, end: 17, label: "Reset password HTML" },
      { file: "app/static/css/styles.css", start: 295, end: 375, label: "Auth form & input CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 127, end: 137, label: "test_story_04" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 236, end: 279, label: "Password reveal & validation JS" },
      { file: "app/static/js/app.js", start: 761, end: 782, label: "Form loading lock JS" },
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
      { file: "app/auth.py", start: 17, end: 56, label: "Role aliases & role_required" },
      { file: "app/controllers/auth_controller.py", start: 24, end: 60, label: "login_required & role_required" },
      { file: "app/__init__.py", start: 50, end: 104, label: "CSRF, user loader & register_routes" },
    ],
    design: [
      { file: "app/templates/errors/403.html", start: 1, end: 17, label: "403 Forbidden HTML" },
      { file: "app/templates/macros/ui.html", start: 159, end: 185, label: "Role-specific sidebar HTML" },
      { file: "app/static/css/styles.css", start: 80, end: 202, label: "App shell, breadcrumbs & nav CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 140, end: 146, label: "test_story_05" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 103, end: 141, label: "Active role nav & dropdown state JS" },
      { file: "app/templates/base.html", start: 23, end: 66, label: "Role navigation & user menu" },
    ],
    bdd: [{ file: "features/stories_01_06_auth.feature", start: 40, end: 48, label: "@story_05 scenario" }],
  },
  {
    id: 6,
    title: "Change Password",
    summary: "Old password checked before saving new one",
    backend: [
      { file: "app/routes/auth_routes.py", start: 233, end: 242, label: "POST /api/auth/change-password" },
      { file: "app/controllers/auth_controller.py", start: 186, end: 204, label: "AuthController.change_password" },
    ],
    design: [
      { file: "app/templates/auth/change_password.html", start: 1, end: 25, label: "Change password HTML" },
      { file: "app/static/css/styles.css", start: 295, end: 375, label: "Security form & input CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 149, end: 158, label: "test_story_06" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 236, end: 279, label: "Password reveal & validation JS" },
      { file: "app/static/js/app.js", start: 761, end: 782, label: "Submit loading state JS" },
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
      { file: "app/static/css/styles.css", start: 623, end: 674, label: "Workspace layout & sidebar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 161, end: 172, label: "test_story_07" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 362, end: 396, label: "Async fetch /api/seeker/profile JS" }],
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
      { file: "app/static/css/styles.css", start: 750, end: 759, label: "Skill chip component CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 175, end: 187, label: "test_story_08" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 398, end: 497, label: "renderSkillChips() + DELETE/POST JS" }],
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
      { file: "app/static/css/styles.css", start: 429, end: 459, label: "Card surface & elevation CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 190, end: 201, label: "test_story_09" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 691, end: 722, label: "data-api-company-form fetch JS" }],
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
      { file: "app/models/job_model.py", start: 58, end: 94, label: "JobModel.create_job" },
    ],
    design: [
      { file: "app/templates/employer/job_form.html", start: 1, end: 98, label: "Job posting form HTML" },
      { file: "app/static/css/styles.css", start: 300, end: 375, label: "Form grid & field validation CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 204, end: 217, label: "test_story_10" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 761, end: 782, label: "Form loading & validation state JS" }],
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
      { file: "app/models/job_model.py", start: 96, end: 150, label: "update_job / set_job_status / delete_job" },
    ],
    design: [
      { file: "app/templates/employer/dashboard.html", start: 31, end: 102, label: "Employer postings table HTML" },
      { file: "app/static/css/styles.css", start: 805, end: 861, label: "Sortable table & bulk action bar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 220, end: 233, label: "test_story_11" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 180, end: 226, label: "Sortable columns & bulk selection JS" },
      { file: "app/static/js/app.js", start: 604, end: 632, label: "Live status badge toggle JS" },
      { file: "app/static/js/app.js", start: 784, end: 832, label: "Accessible delete modal JS" },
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
      { file: "app/models/job_model.py", start: 152, end: 167, label: "JobModel.get_job_by_id" },
    ],
    design: [
      { file: "app/templates/jobs/list.html", start: 74, end: 133, label: "Open jobs list HTML" },
      { file: "app/templates/jobs/detail.html", start: 1, end: 66, label: "Job detail page HTML" },
      { file: "app/static/css/styles.css", start: 576, end: 604, label: "Job feed & card surface CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 236, end: 243, label: "test_story_12" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 281, end: 292, label: "Match ring breakdown toggle JS" }],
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
      { file: "app/static/css/styles.css", start: 953, end: 988, label: "Upload status banner & toast CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 246, end: 260, label: "test_story_13" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 294, end: 313, label: "CV file type & size validation JS" },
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
      { file: "app/static/css/styles.css", start: 204, end: 294, label: "Button variants & states CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 263, end: 271, label: "test_story_14" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 522, end: 556, label: "data-api-apply-form live banner JS" }],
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
      { file: "app/static/css/styles.css", start: 623, end: 690, label: "Workspace & avatar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 274, end: 285, label: "test_story_15" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 281, end: 292, label: "Expandable applicant breakdown JS" },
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
      { file: "app/static/css/styles.css", start: 864, end: 890, label: "Status timeline steps CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 288, end: 298, label: "test_story_16" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 634, end: 656, label: "data-api-app-status live badge JS" }],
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
      { file: "app/models/job_model.py", start: 196, end: 238, label: "JobModel.search_jobs keyword SQL" },
      { file: "app/routes/job_routes.py", start: 219, end: 229, label: "GET /api/jobs?q=" },
    ],
    design: [
      { file: "app/templates/landing.html", start: 5, end: 29, label: "Clean SaaS hero search HTML" },
      { file: "app/static/css/styles.css", start: 460, end: 528, label: "Hero search & signature matrix CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 301, end: 307, label: "test_story_17" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 315, end: 322, label: "Sort & search state JS" },
      { file: "app/templates/jobs/list.html", start: 31, end: 45, label: "Search query state persistence" },
    ],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 56, end: 62, label: "@story_17 scenario" }],
  },
  {
    id: 18,
    title: "Filters",
    summary: "Location, type and experience combine",
    backend: [{ file: "app/models/job_model.py", start: 216, end: 248, label: "Combined parameterized WHERE" }],
    design: [
      { file: "app/templates/jobs/list.html", start: 31, end: 72, label: "Multi-filter form bar HTML" },
      { file: "app/static/css/styles.css", start: 300, end: 375, label: "2-column filter grid & select CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 310, end: 316, label: "test_story_18" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 315, end: 322, label: "Filter state handler JS" },
      { file: "app/templates/jobs/list.html", start: 31, end: 72, label: "Combined filter state" },
    ],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 64, end: 69, label: "@story_18 scenario" }],
  },
  {
    id: 19,
    title: "Sort and Pagination",
    summary: "Order and page keep filters",
    backend: [{ file: "app/models/job_model.py", start: 239, end: 274, label: "ORDER BY + LIMIT/OFFSET" }],
    design: [
      { file: "app/templates/jobs/list.html", start: 134, end: 150, label: "Sort & pagination HTML" },
      { file: "app/static/css/styles.css", start: 1032, end: 1039, label: "Pagination bar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 319, end: 325, label: "test_story_19" }],
    frontend_state: [
      { file: "app/static/js/app.js", start: 315, end: 322, label: "Sort change auto-submit JS" },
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
      { file: "app/static/css/styles.css", start: 429, end: 459, label: "Saved job card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 328, end: 337, label: "test_story_20" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 340, end: 360, label: "data-async-save toggle JS" }],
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
      { file: "app/templates/macros/ui.html", start: 52, end: 85, label: "Circular SVG match ring HTML" },
      { file: "app/static/css/styles.css", start: 761, end: 803, label: "SVG match ring & progress bars CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_core_rules_and_validation.py", start: 23, end: 44, label: "Weight sum & bounds tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 340, end: 349, label: "test_story_21" },
    ],
    frontend_state: [{ file: "app/static/js/app.js", start: 281, end: 292, label: "Expandable match score panel JS" }],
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
      { file: "app/static/css/styles.css", start: 721, end: 740, label: "Accessible status badge CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 352, end: 364, label: "test_story_22" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 558, end: 602, label: "Live #header-unread-badge & read JS" }],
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
      { file: "app/static/css/styles.css", start: 953, end: 968, label: "Stale/fallback & partial notice CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 94, end: 116, label: "Semantic & taxonomy unit tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 367, end: 377, label: "test_story_23" },
    ],
    frontend_state: [
      { file: "app/static/js/app.js", start: 281, end: 292, label: "Mode breakdown toggle JS" },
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
      { file: "app/templates/macros/ui.html", start: 87, end: 157, label: "Matched/Partial/Missing HTML" },
      { file: "app/static/css/styles.css", start: 792, end: 803, label: "Dimension breakdown bar CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 367, end: 377, label: "test_story_24" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 281, end: 292, label: "Expandable breakdown DOM toggle JS" }],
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
      { file: "app/static/css/styles.css", start: 805, end: 861, label: "Guidance table & badge CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 118, end: 128, label: "test_skill_guidance_ranks_missing" },
      { file: "tests/integration/test_routes_and_stories.py", start: 380, end: 389, label: "test_story_25" },
    ],
    frontend_state: [{ file: "app/static/js/app.js", start: 499, end: 520, label: "data-api-quick-skill add JS" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 53, end: 61, label: "@story_25 scenario" }],
  },
  {
    id: 26,
    title: "Employer Dashboard",
    summary: "Counts of jobs and applicants",
    backend: [{ file: "app/routes/job_routes.py", start: 256, end: 260, label: "GET /api/employer/dashboard" }],
    design: [
      { file: "app/templates/employer/dashboard.html", start: 1, end: 102, label: "Dashboard metric cards & table HTML" },
      { file: "app/static/css/styles.css", start: 605, end: 622, label: "Tabular stat card CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 392, end: 401, label: "test_story_26" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 604, end: 632, label: "Async status updates in table JS" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 3, end: 12, label: "@story_26 scenario" }],
  },
  {
    id: 27,
    title: "Applicant Ranking",
    summary: "Sorted by score with reasons",
    backend: [{ file: "app/routes/matching_routes.py", start: 98, end: 106, label: "GET /api/employer/jobs/<id>/rank" }],
    design: [
      { file: "app/templates/employer/applicants.html", start: 1, end: 78, label: "Ranked applicant cards HTML" },
      { file: "app/static/css/styles.css", start: 761, end: 803, label: "Applicant match ring & bars CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 404, end: 419, label: "test_story_27" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 281, end: 292, label: "Expandable score breakdown JS" }],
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
      { file: "app/static/css/styles.css", start: 805, end: 861, label: "Ablation metrics data table CSS" },
    ],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 130, end: 170, label: "IR metrics & non-fabrication tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 422, end: 440, label: "test_story_28" },
    ],
    frontend_state: [
      { file: "app/static/js/app.js", start: 324, end: 338, label: "CSV pre-flight validation JS" },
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
      { file: "app/static/css/styles.css", start: 805, end: 861, label: "Admin directory table CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 443, end: 450, label: "test_story_29" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 658, end: 689, label: "data-api-user-toggle instant badge JS" }],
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
      { file: "app/static/css/styles.css", start: 805, end: 861, label: "Audit log table & status CSS" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 453, end: 462, label: "test_story_30" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 724, end: 759, label: "data-api-job-moderate live badge JS" }],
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
      ["-m", "unittest", "discover", "-s", "JobMart-Updated/tests/unit", "-v"],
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
          <a href="#story-code-explorer" class="nav-link">User stories</a>
          <a href="#folder-explorer" class="nav-link">Folder tree</a>
          <a href="#matching-sandbox" class="nav-link">Match sandbox</a>
          <a href="#unit-tests" class="nav-link">Unit tests</a>
        </nav>
        <div class="header-actions">
          <button id="theme-toggle" type="button" class="btn btn-secondary btn-sm" aria-pressed="false">Dark mode</button>
          <a href="#story-code-explorer" class="btn btn-primary btn-sm">Inspect code</a>
        </div>
      </div>
    </header>

    <section class="hero">
      <div class="container hero-split">
        <div style="display:flex; flex-direction:column; justify-content:center;">
          <h1 class="hero-title">Explainable two-way career matching for Nepal tech roles.</h1>
          <p class="hero-subtitle">
            Clean separate project folder in <code>JobMart-Updated/</code> (original <code>FlaskApp-OOP/</code> kept untouched as backup). Merges the GitHub OOP Flask + MySQL repo with all 30 user stories across 5 engineering layers.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <a href="#story-code-explorer" class="btn btn-primary">Explore 30 user stories</a>
            <a href="#matching-sandbox" class="btn btn-secondary">Test match engine</a>
          </div>
        </div>

        <div class="signature-matrix" aria-label="Five-layer architecture breakdown">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px;">
            <div>
              <div style="font-size:var(--text-xs); color:var(--text-muted); font-weight:600;">Architecture coverage</div>
              <h2 style="margin:4px 0 0; font-size:var(--text-lg);">Five engineering layers per story</h2>
            </div>
            <span class="badge badge-success tabular">30 stories</span>
          </div>

          <div style="display:grid; gap:10px;">
            <div class="matrix-row">
              <span>Backend &amp; DB</span>
              <div class="dim-track"><div class="dim-fill" style="width:100%;"></div></div>
              <span class="tabular" style="font-weight:600;">30/30</span>
            </div>
            <div class="matrix-row">
              <span>Design (HTML+CSS)</span>
              <div class="dim-track"><div class="dim-fill" style="width:100%;"></div></div>
              <span class="tabular" style="font-weight:600;">30/30</span>
            </div>
            <div class="matrix-row">
              <span>TDD tests</span>
              <div class="dim-track"><div class="dim-fill" style="width:100%;"></div></div>
              <span class="tabular" style="font-weight:600;">30/30</span>
            </div>
            <div class="matrix-row">
              <span>Frontend JS state</span>
              <div class="dim-track"><div class="dim-fill" style="width:100%;"></div></div>
              <span class="tabular" style="font-weight:600;">30/30</span>
            </div>
            <div class="matrix-row">
              <span>BDD scenarios</span>
              <div class="dim-track"><div class="dim-fill" style="width:100%;"></div></div>
              <span class="tabular" style="font-weight:600;">30/30</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-bottom:0;">
      <div class="container">
        <div class="kpi-strip">
          <div class="kpi-cell">
            <div class="kpi-value">30 stories</div>
            <div class="kpi-label">Auth, profiles, jobs, matching, admin</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-value">tokens.css + styles.css</div>
            <div class="kpi-label">10-step neutral scale, 4/8/12 radii, 3 elevations</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-value">app.js state</div>
            <div class="kpi-label">CSRF fetch handlers, modals, drawers, sortable tables</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-value">5 dimensions</div>
            <div class="kpi-label">Skills 40 · Exp 20 · Edu 15 · Loc 15 · Pref 10</div>
          </div>
        </div>
      </div>
    </section>

    <main class="container section" style="display:grid; gap:24px;">
      <section id="story-code-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">30-Story &times; 5-Layer Code Explorer</h2>
            <p class="form-hint" style="margin:4px 0 0;">Select any story (01–30) and switch across Backend, Design (HTML + CSS), TDD, Frontend State (JS), and BDD.</p>
          </div>
          <input id="story-filter" type="search" class="form-control" style="max-width:260px;" placeholder="Filter stories (e.g. Match, CV, Admin)..." aria-label="Filter user stories" />
        </div>

        <div class="workspace-layout" style="padding:0;">
          <aside class="sidebar" style="max-height:560px; overflow-y:auto;">
            <div class="sidebar-title">User stories (01–30)</div>
            ${storyItems}
          </aside>

          <div style="display:grid; gap:16px; min-width:0;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; align-items:center;">
              <div>
                <h3 id="active-story-heading" style="margin:0;">Story #1: Registration</h3>
                <div id="active-story-summary" class="form-hint"></div>
              </div>
              <div id="layer-tabs" class="tabs" role="tablist" aria-label="Story engineering layers">
                <button type="button" role="tab" aria-selected="true" class="tab-btn is-active layer-tab" data-layer="backend">1. Backend</button>
                <button type="button" role="tab" aria-selected="false" class="tab-btn layer-tab" data-layer="design">2. Design (HTML + CSS)</button>
                <button type="button" role="tab" aria-selected="false" class="tab-btn layer-tab" data-layer="tdd">3. TDD</button>
                <button type="button" role="tab" aria-selected="false" class="tab-btn layer-tab" data-layer="frontend_state">4. State (JS + API)</button>
                <button type="button" role="tab" aria-selected="false" class="tab-btn layer-tab" data-layer="bdd">5. BDD</button>
              </div>
            </div>
            <div id="story-code-panels" style="display:grid; gap:12px;"></div>
          </div>
        </div>
      </section>

      <section id="folder-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">JobMart-Updated/ Full File Structure &amp; Source Viewer</h2>
            <p class="form-hint" style="margin:4px 0 0;">Click any file in the tree to inspect where each module lives. Original <code>FlaskApp-OOP/</code> backup is untouched.</p>
          </div>
          <button id="copy-full-file-btn" type="button" class="btn btn-secondary btn-sm">Copy file</button>
        </div>
        <div class="workspace-layout" style="padding:0;">
          <aside id="tree-container" class="sidebar" style="max-height:500px; overflow-y:auto; font-family:var(--font-mono); font-size:0.82rem;"></aside>
          <div style="min-width:0;">
            <div class="code-panel">
              <div class="code-panel-head">
                <strong id="viewer-filename" style="font-family:var(--font-mono);">Select a file...</strong>
                <span id="viewer-lines" class="badge badge-neutral tabular"></span>
              </div>
              <div id="viewer-state" style="padding:12px;" hidden></div>
              <pre id="viewer-code" class="code-pre" style="max-height:460px;"></pre>
            </div>
          </div>
        </div>
      </section>

      <section id="cleanup-guide" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">GitHub Cleanup Guide: What to Remove vs. What to Keep</h2>
            <p class="form-hint" style="margin:4px 0 0;">Redundant, duplicate, and syntax-broken files from <code>AI_40A_Group_5_Job-Marketplace</code> consolidated cleanly into <code>JobMart-Updated/</code>.</p>
          </div>
          <span class="badge badge-info">Clean OOP layout</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Remove from old GitHub repo</th>
                <th>Reason</th>
                <th>Clean file / folder kept in JobMart-Updated/</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>README (1).md</code></td>
                <td>Duplicate renamed documentation file</td>
                <td><code>README.md</code></td>
              </tr>
              <tr>
                <td><code>app/application_rules.py</code>, <code>app/applications_feature.py</code>, <code>app/job_filters.py</code></td>
                <td>Unmounted root scripts with static mock list</td>
                <td><code>app/validation.py</code>, <code>app/models/job_model.py</code>, <code>app/models/application_model.py</code></td>
              </tr>
              <tr>
                <td><code>app/controllers/application.py</code>, <code>applicationcontrollers.py</code>, <code>applicant_controller.py</code>, <code>cv_controller.py</code>, <code>search_controller.py</code>, <code>candidate_controller.py</code>, <code>company_controller.py</code></td>
                <td>Duplicate teammate controller files</td>
                <td><code>app/controllers/{base,auth,profile,job,application,matching,admin}_controller.py</code></td>
              </tr>
              <tr>
                <td><code>app/routes/auth/</code>, <code>applicant_routes.py</code>, <code>candidate_profile.py</code>, <code>company.py</code>, <code>company_profile.py</code>, <code>cv_routes.py</code>, <code>dashboard.py</code>, <code>filter_routes.py</code>, <code>search_routes.py</code></td>
                <td>Broken/duplicate route aliases &amp; unmounted blueprints</td>
                <td><code>app/routes/__init__.py</code> (<code>register_routes</code>) + 6 OOP Router files</td>
              </tr>
              <tr>
                <td><code>app/static/auth/</code>, <code>landing/</code>, <code>seeker/</code>, <code>company/</code>, <code>applications/</code>, <code>application_status/</code>, <code>css/cv.css</code>, <code>css/search.css</code>, <code>js/*.js</code>, <code>style.css</code></td>
                <td>Conflicting per-feature CSS/JS clutter</td>
                <td><code>app/static/css/tokens.css</code>, <code>styles.css</code>, <code>app/static/js/app.js</code></td>
              </tr>
              <tr>
                <td><code>app/templates/upload.html</code>, <code>upload-cv.html</code>, <code>cv/</code>, <code>search/</code>, <code>applications/</code>, <code>application_status/</code>, <code>browse_jobs.html</code>, <code>dashboard.html</code>, <code>skills.html</code></td>
                <td>Duplicate teammate HTML templates</td>
                <td><code>app/templates/{admin,auth,employer,errors,jobs,macros,seeker}/</code></td>
              </tr>
              <tr>
                <td><code>app/tests/</code>, <code>app/features/</code>, <code>app/pytest.ini</code>, <code>tests/applications/</code>, <code>tests/bdd/</code></td>
                <td>Fragmented duplicate test &amp; BDD folders</td>
                <td><code>tests/{unit,integration}/</code> and <code>features/</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="matching-sandbox" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">Live Python 5-Dimension Matching Sandbox</h2>
            <p class="form-hint" style="margin:4px 0 0;">Executes <code>JobMart-Updated/app/matching/explain.py</code> directly with Python 3.11.</p>
          </div>
          <div id="score-ring-wrap" class="match-widget"></div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="Python, Django, MySQL, Docker" data-job="Python, Django, MySQL, Docker" data-exp="2" data-mode="hybrid">Strong fit</button>
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="Python, Flask, PostgreSQL" data-job="Python, Django, Docker" data-exp="1" data-mode="hybrid">ESCO/O*NET partial</button>
          <button type="button" class="btn btn-secondary btn-sm preset-btn" data-cand="HTML, CSS" data-job="Python, FastAPI, Docker, PyTorch" data-exp="0" data-mode="hybrid">Skill gap</button>
        </div>

        <form id="match-form" class="form-grid">
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="cand-skills">Candidate skills (comma-separated)</label>
              <input id="cand-skills" class="form-control" value="Python, Flask, PostgreSQL" />
            </div>
            <div class="form-group">
              <label class="form-label" for="job-skills">Job required skills (comma-separated)</label>
              <input id="job-skills" class="form-control" value="Python, Django, Docker" />
            </div>
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="match-mode">Scoring mode</label>
              <select id="match-mode" class="form-select">
                <option value="hybrid">Hybrid (Rules + Semantic + ESCO/O*NET)</option>
                <option value="semantic">Semantic similarity</option>
                <option value="rules">Rule-based baseline</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="cand-exp">Candidate years experience (job min: 1)</label>
              <input id="cand-exp" type="number" min="0" max="15" class="form-control" value="1" />
            </div>
          </div>
          <div>
            <button id="run-match-btn" type="submit" class="btn btn-accent">Evaluate match</button>
          </div>
        </form>
        <div id="match-output" class="match-breakdown" hidden></div>
      </section>

      <section id="unit-tests" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">TDD Unit Suite Verification</h2>
            <p class="form-hint" style="margin:4px 0 0;">Executes <code>python3 -m unittest discover -s JobMart-Updated/tests/unit -v</code>.</p>
          </div>
          <button id="run-tests-btn" type="button" class="btn btn-primary btn-sm">Run Python unit tests</button>
        </div>
        <pre id="test-output" class="code-pre" style="border-radius:var(--radius-sm); min-height:90px;">Select "Run Python unit tests" to execute matching and validation tests live.</pre>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container" style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:16px;">
        <div><strong>Jobmart Nepal</strong> — Your Career. Our Priority. · ST4005CMD AI 40A Group 5</div>
        <div>OOP Flask + MySQL (flask_crud) · Jinja2 HTML + tokens.css + styles.css + app.js</div>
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
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });

          const panels = document.getElementById("story-code-panels");
          const refs = st[activeLayer] || [];
          panels.innerHTML = "<div class='skeleton skeleton-card'></div><div class='skeleton skeleton-card'></div>";

          const blocks = await Promise.all(refs.map(async (ref) => {
            try {
              const res = await fetch("/api/preview/file?path=" + encodeURIComponent(ref.file) + "&start=" + ref.start + "&end=" + ref.end);
              const data = await res.json();
              if (!res.ok) {
                return "<div class='state-banner state-banner--error'><span>Failed to load " + esc(ref.file) + ".</span><button type='button' class='btn btn-secondary btn-sm retry-story-btn'>Retry</button></div>";
              }
              const ext = fileExtTag(ref.file);
              return (
                "<div class='code-panel'>" +
                "<div class='code-panel-head'>" +
                "<span><span class='badge badge-indigo' style='margin-right:6px;'>" + ext + "</span><strong>" + esc(ref.label) + "</strong> &middot; <code>JobMart-Updated/" + esc(ref.file) + "</code> <span class='tabular'>(L" + data.start + "–L" + data.end + ")</span></span>" +
                "<div style='display:flex; gap:6px;'>" +
                "<button type='button' class='btn btn-secondary btn-sm copy-snippet-btn'>Copy</button>" +
                "<button type='button' class='btn btn-ghost btn-sm open-full-file' data-file='" + esc(ref.file) + "'>Open file</button>" +
                "</div>" +
                "</div>" +
                "<pre class='code-pre'>" + esc(data.content) + "</pre>" +
                "</div>"
              );
            } catch (_err) {
              return "<div class='state-banner state-banner--error'><span>Network error loading " + esc(ref.file) + ".</span><button type='button' class='btn btn-secondary btn-sm retry-story-btn'>Retry</button></div>";
            }
          }));
          panels.innerHTML = blocks.join("");

          panels.querySelectorAll(".retry-story-btn").forEach(btn => {
            btn.addEventListener("click", loadStoryCode);
          });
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
          const codeBox = document.getElementById("viewer-code");
          const stateBox = document.getElementById("viewer-state");
          codeBox.hidden = true;
          stateBox.hidden = false;
          stateBox.innerHTML = "<div class='skeleton skeleton-line'></div><div class='skeleton skeleton-line' style='width:85%;'></div><div class='skeleton skeleton-line' style='width:65%;'></div>";
          try {
            const res = await fetch("/api/preview/file?path=" + encodeURIComponent(relPath));
            const data = await res.json();
            if (!res.ok) {
              stateBox.innerHTML = "<div class='state-banner state-banner--error'><span>Could not open " + esc(relPath) + ".</span><button type='button' id='retry-full-file' class='btn btn-secondary btn-sm'>Retry</button></div>";
              document.getElementById("retry-full-file")?.addEventListener("click", () => openFullFile(relPath));
              return;
            }
            stateBox.hidden = true;
            codeBox.hidden = false;
            currentFullText = data.content || "";
            document.getElementById("viewer-filename").textContent = "JobMart-Updated/" + data.path;
            document.getElementById("viewer-lines").textContent = data.totalLines + " lines";
            codeBox.textContent = currentFullText;
            document.querySelectorAll(".tree-file-btn").forEach(b => {
              b.classList.toggle("is-active", b.getAttribute("data-file") === relPath);
            });
          } catch (_err) {
            stateBox.innerHTML = "<div class='state-banner state-banner--error'><span>Network error loading file.</span><button type='button' id='retry-full-file' class='btn btn-secondary btn-sm'>Retry</button></div>";
            document.getElementById("retry-full-file")?.addEventListener("click", () => openFullFile(relPath));
          }
        }

        const copyFullBtn = document.getElementById("copy-full-file-btn");
        if (copyFullBtn) {
          copyFullBtn.addEventListener("click", async () => {
            if (!currentFullText || !navigator.clipboard) return;
            await navigator.clipboard.writeText(currentFullText);
            copyFullBtn.textContent = "Copied";
            setTimeout(() => { copyFullBtn.textContent = "Copy file"; }, 1200);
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
          box.innerHTML = "<div class='sidebar-title'>JobMart-Updated/</div>" + renderTreeNodes(tree, 0);
          box.querySelectorAll(".tree-file-btn").forEach(btn => {
            btn.addEventListener("click", () => openFullFile(btn.getAttribute("data-file")));
          });
          openFullFile("app/static/css/tokens.css");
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

          out.removeAttribute("hidden");
          out.innerHTML = "<div class='skeleton skeleton-line'></div><div class='skeleton skeleton-line' style='width:75%;'></div>";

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
          if (!res.ok) {
            out.innerHTML = "<div class='state-banner state-banner--error'><span>Match calculation failed: " + esc(data.error || "Unknown error") + "</span><button type='button' id='retry-match-btn' class='btn btn-secondary btn-sm'>Retry</button></div>";
            document.getElementById("retry-match-btn")?.addEventListener("click", runMatch);
            return;
          }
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

          out.innerHTML =
            '<p style="margin-top:0;"><strong>Summary:</strong> ' + esc(reasons.summary || "") + '</p>' +
            '<div class="dim-bar-list">' + bars + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + matched + partial + missing + '</div>';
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

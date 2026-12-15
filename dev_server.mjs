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
      { file: "app/routes/auth_routes.py", start: 172, end: 187, label: "POST /api/auth/register" },
      { file: "app/controllers/auth_controller.py", start: 1, end: 95, label: "AuthController.register" },
    ],
    design: [{ file: "app/templates/auth/register.html", start: 1, end: 80, label: "Registration UI" }],
    tdd: [
      { file: "tests/integration/test_routes_and_stories.py", start: 81, end: 100, label: "test_story_01" },
    ],
    frontend_state: [
      { file: "app/templates/auth/register.html", start: 1, end: 80, label: "CSRF + loading form state" },
      { file: "app/static/js/app.js", start: 565, end: 590, label: "Submit loading handler" },
    ],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 3, end: 10, label: "@story_01 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 53, end: 64, label: "Step definition" },
    ],
  },
  {
    id: 2,
    title: "Email Verification",
    summary: "Expiring single-use link verifies the account",
    backend: [
      { file: "schema.sql", start: 19, end: 30, label: "MySQL tokens table" },
      { file: "app/routes/auth_routes.py", start: 188, end: 192, label: "GET /api/auth/verify/<token>" },
    ],
    design: [{ file: "app/templates/auth/verify.html", start: 1, end: 40, label: "Verification result UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 101, end: 114, label: "test_story_02" }],
    frontend_state: [{ file: "app/templates/base.html", start: 50, end: 90, label: "Toast & verification state" }],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 12, end: 19, label: "@story_02 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 67, end: 71, label: "Step definition" },
    ],
  },
  {
    id: 3,
    title: "Login",
    summary: "Correct details start a session; errors reveal nothing",
    backend: [
      { file: "app/routes/auth_routes.py", start: 193, end: 217, label: "POST /api/auth/login & logout" },
      { file: "app/routes/auth_routes.py", start: 166, end: 171, label: "GET /api/auth/session" },
    ],
    design: [{ file: "app/templates/auth/login.html", start: 1, end: 70, label: "Login UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 115, end: 126, label: "test_story_03" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 120, end: 127, label: "Toast dismiss & session state" }],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 20, end: 30, label: "@story_03 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 73, end: 81, label: "Step definition" },
    ],
  },
  {
    id: 4,
    title: "Reset Password",
    summary: "Emailed expiring token sets a new password",
    backend: [
      { file: "schema.sql", start: 19, end: 30, label: "tokens(purpose='reset')" },
      { file: "app/routes/auth_routes.py", start: 218, end: 233, label: "/api/auth/forgot-password & reset" },
    ],
    design: [
      { file: "app/templates/auth/forgot_password.html", start: 1, end: 60, label: "Forgot password UI" },
      { file: "app/templates/auth/reset_password.html", start: 1, end: 60, label: "Reset password UI" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 127, end: 139, label: "test_story_04" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 565, end: 590, label: "Form loading state" }],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 31, end: 39, label: "@story_04 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 84, end: 105, label: "Step definition" },
    ],
  },
  {
    id: 5,
    title: "Role-Based Access",
    summary: "Each role reaches only its own pages",
    backend: [
      { file: "app/controllers/auth_controller.py", start: 1, end: 60, label: "login_required & role_required" },
      { file: "app/__init__.py", start: 1, end: 95, label: "CSRF & current_user loader" },
    ],
    design: [
      { file: "app/templates/errors/403.html", start: 1, end: 40, label: "403 Forbidden page" },
      { file: "app/templates/macros/ui.html", start: 1, end: 55, label: "Role-specific sidebar" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 140, end: 148, label: "test_story_05" }],
    frontend_state: [{ file: "app/templates/base.html", start: 15, end: 60, label: "Role navigation & CSRF meta" }],
    bdd: [{ file: "features/stories_01_06_auth.feature", start: 40, end: 48, label: "@story_05 scenario" }],
  },
  {
    id: 6,
    title: "Change Password",
    summary: "Old password checked before saving new one",
    backend: [{ file: "app/routes/auth_routes.py", start: 234, end: 255, label: "POST /api/auth/change-password" }],
    design: [{ file: "app/templates/auth/change_password.html", start: 1, end: 60, label: "Change password UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 149, end: 160, label: "test_story_06" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 565, end: 590, label: "Validation & submit loading" }],
    bdd: [
      { file: "features/stories_01_06_auth.feature", start: 49, end: 58, label: "@story_06 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 108, end: 116, label: "Step definition" },
    ],
  },
  {
    id: 7,
    title: "Candidate Profile",
    summary: "Seeker creates and edits profile",
    backend: [
      { file: "schema.sql", start: 31, end: 43, label: "candidate_profiles table" },
      { file: "app/routes/profile_routes.py", start: 140, end: 159, label: "GET/POST /api/seeker/profile" },
    ],
    design: [{ file: "app/templates/seeker/profile.html", start: 1, end: 90, label: "Seeker profile form UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 161, end: 174, label: "test_story_07" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 166, end: 201, label: "Async fetch /api/seeker/profile" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 3, end: 13, label: "@story_07 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 124, end: 141, label: "Step definition" },
    ],
  },
  {
    id: 8,
    title: "Skills Management",
    summary: "Add and remove skills without duplicates",
    backend: [
      { file: "schema.sql", start: 63, end: 83, label: "skills & candidate_skills tables" },
      { file: "app/routes/profile_routes.py", start: 160, end: 180, label: "GET/POST/DELETE /api/seeker/skills" },
    ],
    design: [{ file: "app/templates/seeker/profile.html", start: 91, end: 165, label: "Skill chips & add form" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 175, end: 189, label: "test_story_08" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 202, end: 304, label: "renderSkillChips() + DELETE/POST" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 14, end: 24, label: "@story_08 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 143, end: 162, label: "Step definitions" },
    ],
  },
  {
    id: 9,
    title: "Company Profile",
    summary: "Employer creates and edits company",
    backend: [
      { file: "schema.sql", start: 44, end: 55, label: "companies table" },
      { file: "app/routes/profile_routes.py", start: 194, end: 209, label: "GET/POST /api/employer/company" },
    ],
    design: [{ file: "app/templates/employer/company.html", start: 1, end: 50, label: "Company profile UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 190, end: 203, label: "test_story_09" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 497, end: 529, label: "data-api-company-form fetch" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 25, end: 34, label: "@story_09 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 164, end: 179, label: "Step definition" },
    ],
  },
  {
    id: 10,
    title: "Post a Job",
    summary: "Validated job with required skills is published",
    backend: [
      { file: "schema.sql", start: 84, end: 111, label: "jobs & job_skills tables" },
      { file: "app/routes/job_routes.py", start: 263, end: 271, label: "POST /api/employer/jobs" },
    ],
    design: [{ file: "app/templates/employer/job_form.html", start: 1, end: 90, label: "Job posting form UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 204, end: 219, label: "test_story_10" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 565, end: 590, label: "Form loading & validation state" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 35, end: 43, label: "@story_10 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 181, end: 200, label: "Step definition" },
    ],
  },
  {
    id: 11,
    title: "Manage Postings",
    summary: "Owner edits, closes or deletes own jobs",
    backend: [{ file: "app/routes/job_routes.py", start: 272, end: 299, label: "PUT/DELETE/PATCH /api/employer/jobs/<id>" }],
    design: [{ file: "app/templates/employer/dashboard.html", start: 1, end: 95, label: "Employer postings table" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 220, end: 235, label: "test_story_11" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 410, end: 439, label: "Live status badge toggle + modal" }],
    bdd: [
      { file: "features/stories_07_12_profiles_jobs.feature", start: 44, end: 56, label: "@story_11 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 202, end: 245, label: "Edit/Close/Delete steps" },
    ],
  },
  {
    id: 12,
    title: "Browse Jobs",
    summary: "Open jobs listed with detail page",
    backend: [{ file: "app/routes/job_routes.py", start: 219, end: 238, label: "GET /api/jobs & /api/jobs/<id>" }],
    design: [
      { file: "app/templates/jobs/list.html", start: 1, end: 90, label: "Open jobs list" },
      { file: "app/templates/jobs/detail.html", start: 1, end: 75, label: "Job detail page" },
    ],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 236, end: 245, label: "test_story_12" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 128, end: 143, label: "Match ring breakdown toggle" }],
    bdd: [{ file: "features/stories_07_12_profiles_jobs.feature", start: 57, end: 64, label: "@story_12 scenario" }],
  },
  {
    id: 13,
    title: "CV Upload",
    summary: "Type and size checked; file private",
    backend: [
      { file: "app/routes/profile_routes.py", start: 100, end: 114, label: "Private CV upload/download" },
      { file: "app/routes/profile_routes.py", start: 181, end: 193, label: "POST /api/seeker/cv" },
    ],
    design: [{ file: "app/templates/seeker/profile.html", start: 150, end: 205, label: "CV upload card" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 246, end: 262, label: "test_story_13" }],
    frontend_state: [{ file: "app/templates/seeker/profile.html", start: 150, end: 205, label: "Private download & file checks" }],
    bdd: [
      { file: "features/stories_13_20_applications_discovery.feature", start: 3, end: 17, label: "@story_13 scenario" },
      { file: "features/steps/jobmart_steps.py", start: 254, end: 279, label: "CV upload & privacy steps" },
    ],
  },
  {
    id: 14,
    title: "Job Application",
    summary: "One application per job",
    backend: [
      { file: "schema.sql", start: 112, end: 125, label: "applications UNIQUE(job_id, user_id)" },
      { file: "app/routes/application_routes.py", start: 145, end: 155, label: "POST /api/jobs/<id>/apply" },
    ],
    design: [{ file: "app/templates/jobs/detail.html", start: 76, end: 110, label: "Application cover note card" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 263, end: 273, label: "test_story_14" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 328, end: 363, label: "data-api-apply-form live card" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 18, end: 27, label: "@story_14 scenario" }],
  },
  {
    id: 15,
    title: "View Applicants",
    summary: "Employer sees only own applicants",
    backend: [{ file: "app/routes/application_routes.py", start: 184, end: 191, label: "GET /api/employer/jobs/<id>/applicants" }],
    design: [{ file: "app/templates/employer/applicants.html", start: 1, end: 95, label: "Employer applicants view" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 274, end: 287, label: "test_story_15" }],
    frontend_state: [{ file: "app/templates/employer/applicants.html", start: 50, end: 115, label: "Scoped applicant cards & CV link" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 28, end: 42, label: "@story_15 scenario" }],
  },
  {
    id: 16,
    title: "Application Status",
    summary: "Employer updates; seeker sees timeline",
    backend: [{ file: "app/routes/application_routes.py", start: 156, end: 205, label: "Seeker timeline & employer status API" }],
    design: [{ file: "app/templates/seeker/applications.html", start: 1, end: 80, label: "Application timeline steps" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 288, end: 300, label: "test_story_16" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 440, end: 463, label: "data-api-app-status live badge" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 43, end: 55, label: "@story_16 scenario" }],
  },
  {
    id: 17,
    title: "Keyword Search",
    summary: "Title, skill and company search",
    backend: [
      { file: "app/models/job_model.py", start: 1, end: 95, label: "JobModel.search_jobs SQL" },
      { file: "app/routes/job_routes.py", start: 219, end: 230, label: "GET /api/jobs?q=" },
    ],
    design: [{ file: "app/templates/landing.html", start: 1, end: 70, label: "Hero search bar" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 301, end: 309, label: "test_story_17" }],
    frontend_state: [{ file: "app/templates/jobs/list.html", start: 1, end: 75, label: "Search query state persistence" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 56, end: 63, label: "@story_17 scenario" }],
  },
  {
    id: 18,
    title: "Filters",
    summary: "Location, type and experience combine",
    backend: [{ file: "app/models/job_model.py", start: 50, end: 130, label: "Combined parameterized WHERE" }],
    design: [{ file: "app/templates/jobs/list.html", start: 20, end: 80, label: "Multi-filter form bar" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 310, end: 318, label: "test_story_18" }],
    frontend_state: [{ file: "app/templates/jobs/list.html", start: 20, end: 80, label: "Combined filter state" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 64, end: 70, label: "@story_18 scenario" }],
  },
  {
    id: 19,
    title: "Sort and Pagination",
    summary: "Order and page keep filters",
    backend: [{ file: "app/models/job_model.py", start: 90, end: 155, label: "ORDER BY + LIMIT/OFFSET" }],
    design: [{ file: "app/templates/jobs/list.html", start: 110, end: 170, label: "Sort & pagination links" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 319, end: 327, label: "test_story_19" }],
    frontend_state: [{ file: "app/templates/jobs/list.html", start: 110, end: 170, label: "Query-preserving pagination URLs" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 71, end: 77, label: "@story_19 scenario" }],
  },
  {
    id: 20,
    title: "Save Jobs",
    summary: "Save, list and unsave",
    backend: [
      { file: "schema.sql", start: 126, end: 134, label: "saved_jobs table" },
      { file: "app/routes/job_routes.py", start: 239, end: 255, label: "POST /api/jobs/<id>/save & list" },
    ],
    design: [{ file: "app/templates/seeker/saved.html", start: 1, end: 75, label: "Saved jobs list UI" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 328, end: 339, label: "test_story_20" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 144, end: 165, label: "data-async-save toggle button" }],
    bdd: [{ file: "features/stories_13_20_applications_discovery.feature", start: 78, end: 88, label: "@story_20 scenario" }],
  },
  {
    id: 21,
    title: "Rule-Based Match",
    summary: "Five weighted scores total 0 to 100",
    backend: [
      { file: "app/matching/rules.py", start: 1, end: 140, label: "5 weighted dimension scorers" },
      { file: "app/routes/matching_routes.py", start: 87, end: 97, label: "GET /api/match/<id>" },
    ],
    design: [{ file: "app/templates/macros/ui.html", start: 1, end: 110, label: "Circular SVG match ring" }],
    tdd: [
      { file: "tests/unit/test_core_rules_and_validation.py", start: 1, end: 70, label: "Weight sum & bounds tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 340, end: 351, label: "test_story_21" },
    ],
    frontend_state: [{ file: "app/static/js/app.js", start: 128, end: 143, label: "Expandable match score panel" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 3, end: 15, label: "@story_21 scenario" }],
  },
  {
    id: 22,
    title: "Notifications",
    summary: "Status changes notify; mark as read",
    backend: [
      { file: "schema.sql", start: 151, end: 161, label: "notifications table" },
      { file: "app/routes/application_routes.py", start: 162, end: 183, label: "/api/notifications/*" },
    ],
    design: [{ file: "app/templates/seeker/notifications.html", start: 1, end: 75, label: "Notifications list & unread badge" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 352, end: 366, label: "test_story_22" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 364, end: 409, label: "Live #header-unread-badge & read" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 16, end: 30, label: "@story_22 scenario" }],
  },
  {
    id: 23,
    title: "Semantic Matching",
    summary: "Similar skills earn partial credit (all-MiniLM-L6-v2 + ESCO/O*NET)",
    backend: [
      { file: "app/matching/semantic.py", start: 1, end: 120, label: "SemanticSkillScorer" },
      { file: "app/matching/taxonomy.py", start: 1, end: 127, label: "ESCO/O*NET graph lookup" },
    ],
    design: [{ file: "app/templates/jobs/detail.html", start: 30, end: 50, label: "Scoring level selector" }],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 1, end: 95, label: "Semantic & taxonomy unit tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 367, end: 379, label: "test_story_23" },
    ],
    frontend_state: [{ file: "app/templates/jobs/detail.html", start: 30, end: 50, label: "Mode switch state (rules/semantic/hybrid)" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 31, end: 42, label: "@story_23 scenario" }],
  },
  {
    id: 24,
    title: "Match Explanation",
    summary: "Matched, partial, missing shown",
    backend: [{ file: "app/matching/explain.py", start: 100, end: 221, label: "evaluate_match explanation builder" }],
    design: [{ file: "app/templates/macros/ui.html", start: 55, end: 135, label: "Matched / Partial / Missing badges" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 367, end: 379, label: "test_story_24" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 128, end: 143, label: "Expandable breakdown DOM toggle" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 43, end: 52, label: "@story_24 scenario" }],
  },
  {
    id: 25,
    title: "Skill Guidance",
    summary: "Suggests skills missing for target jobs",
    backend: [
      { file: "app/matching/explain.py", start: 222, end: 296, label: "suggest_skill_guidance" },
      { file: "app/routes/matching_routes.py", start: 79, end: 86, label: "GET /api/seeker/guidance" },
    ],
    design: [{ file: "app/templates/seeker/skills_guidance.html", start: 1, end: 80, label: "Skill gap guidance table" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 380, end: 391, label: "test_story_25" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 305, end: 327, label: "data-api-quick-skill one-click add" }],
    bdd: [{ file: "features/stories_21_25_matching.feature", start: 53, end: 64, label: "@story_25 scenario" }],
  },
  {
    id: 26,
    title: "Employer Dashboard",
    summary: "Counts of jobs and applicants",
    backend: [{ file: "app/routes/job_routes.py", start: 256, end: 262, label: "GET /api/employer/dashboard" }],
    design: [{ file: "app/templates/employer/dashboard.html", start: 1, end: 75, label: "Dashboard metric cards" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 392, end: 403, label: "test_story_26" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 410, end: 439, label: "Async status updates in table" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 3, end: 13, label: "@story_26 scenario" }],
  },
  {
    id: 27,
    title: "Applicant Ranking",
    summary: "Sorted by score with reasons",
    backend: [{ file: "app/routes/matching_routes.py", start: 98, end: 139, label: "GET /api/employer/jobs/<id>/rank" }],
    design: [{ file: "app/templates/employer/applicants.html", start: 1, end: 95, label: "Ranked applicant cards" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 404, end: 421, label: "test_story_27" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 128, end: 143, label: "Expandable score breakdown per applicant" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 14, end: 30, label: "@story_27 scenario" }],
  },
  {
    id: 28,
    title: "Matching Evaluation",
    summary: "Precision@K, NDCG@K and ablation report on team CSV pairs",
    backend: [
      { file: "app/matching/evaluate.py", start: 1, end: 165, label: "Precision@K, NDCG@K, ablation" },
      { file: "app/routes/matching_routes.py", start: 140, end: 190, label: "/api/admin/evaluation/*" },
    ],
    design: [{ file: "app/templates/admin/evaluation.html", start: 1, end: 110, label: "CSV importer & ablation table" }],
    tdd: [
      { file: "tests/unit/test_matching.py", start: 85, end: 160, label: "IR metrics & non-fabrication tests" },
      { file: "tests/integration/test_routes_and_stories.py", start: 422, end: 442, label: "test_story_28" },
    ],
    frontend_state: [{ file: "app/templates/admin/evaluation.html", start: 1, end: 110, label: "Waiting-for-data & CSV validation state" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 31, end: 41, label: "@story_28 scenario" }],
  },
  {
    id: 29,
    title: "User Management",
    summary: "Admin searches and deactivates users",
    backend: [{ file: "app/routes/admin_routes.py", start: 92, end: 113, label: "GET /api/admin/users & toggle" }],
    design: [{ file: "app/templates/admin/users.html", start: 1, end: 90, label: "Admin user directory table" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 443, end: 452, label: "test_story_29" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 464, end: 496, label: "data-api-user-toggle instant badge" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 42, end: 52, label: "@story_29 scenario" }],
  },
  {
    id: 30,
    title: "Moderation and Logs",
    summary: "Admin removes jobs; actions logged",
    backend: [
      { file: "schema.sql", start: 162, end: 172, label: "audit_logs table" },
      { file: "app/routes/admin_routes.py", start: 114, end: 131, label: "/api/admin/moderation & moderate" },
    ],
    design: [{ file: "app/templates/admin/moderation_logs.html", start: 1, end: 105, label: "Moderation & audit logs table" }],
    tdd: [{ file: "tests/integration/test_routes_and_stories.py", start: 453, end: 470, label: "test_story_30" }],
    frontend_state: [{ file: "app/static/js/app.js", start: 530, end: 564, label: "data-api-job-moderate live badge" }],
    bdd: [{ file: "features/stories_26_30_employer_admin.feature", start: 53, end: 60, label: "@story_30 scenario" }],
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
      <button type="button" class="sidebar-link story-pick-btn" data-story-id="${st.id}" style="width:100%; border:none; background:transparent; text-align:left; cursor:pointer;">
        <span><strong>#${st.id}</strong> ${st.title}</span>
      </button>`
  ).join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Jobmart Nepal — Explainable AI Job Marketplace</title>
    <meta name="description" content="Your Career. Our Priority. Explainable two-way job and candidate matching platform for early-career technical roles in Nepal." />
    <meta property="og:title" content="Jobmart Nepal — Explainable AI Job Marketplace" />
    <meta property="og:description" content="Your Career. Our Priority. Explainable two-way job and candidate matching platform for early-career technical roles in Nepal." />
    <link rel="stylesheet" href="/static/css/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand">
          <span class="brand-mark">JN</span>
          <span>Jobmart Nepal</span>
          <span class="brand-tag">Your Career. Our Priority.</span>
        </a>
        <div class="header-actions">
          <button id="theme-toggle" type="button" class="btn btn-ghost btn-sm" aria-pressed="false">Dark mode</button>
          <a href="#story-code-explorer" class="btn btn-secondary btn-sm">30-Story Code</a>
          <a href="#folder-explorer" class="btn btn-primary btn-sm">Folder Structure</a>
        </div>
      </div>
    </header>

    <section class="hero">
      <div class="container">
        <span class="hero-eyebrow">ST4005CMD Integrative Project &middot; AI 40A Group 5</span>
        <h1 class="hero-title">Explainable Two-Way Career Matching</h1>
        <p class="hero-subtitle">
          Complete OOP Python Flask + MySQL (<code>flask_crud</code>) MVC codebase in <code>FlaskApp-OOP/</code>.
          Inspect every folder, explore the 5 required layers for all 30 user stories, and run the live Python matching engine &amp; unit tests below.
        </p>
      </div>
    </section>

    <main class="container section" style="display:grid; gap:1.5rem;">
      <section id="story-code-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">30-Story &times; 5-Layer Code Explorer</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Pick any story (1–30) and switch between Backend (DB &amp; API), Frontend (Design), TDD Testing, Frontend (API Integration &amp; State), and BDD Testing.</p>
          </div>
        </div>

        <div class="workspace-layout" style="padding:0;">
          <aside class="sidebar" style="max-height:540px; overflow-y:auto;">
            <div class="sidebar-title">User Stories (1–30)</div>
            ${storyItems}
          </aside>

          <div style="display:grid; gap:1rem; min-width:0;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem; align-items:center;">
              <div>
                <h3 id="active-story-heading" style="margin:0;">Story #1: Registration</h3>
                <div id="active-story-summary" class="form-hint"></div>
              </div>
              <div id="layer-tabs" style="display:flex; flex-wrap:wrap; gap:0.4rem;">
                <button type="button" class="btn btn-primary btn-sm layer-tab" data-layer="backend">1. Backend (DB &amp; API)</button>
                <button type="button" class="btn btn-secondary btn-sm layer-tab" data-layer="design">2. Frontend (Design)</button>
                <button type="button" class="btn btn-secondary btn-sm layer-tab" data-layer="tdd">3. TDD Testing</button>
                <button type="button" class="btn btn-secondary btn-sm layer-tab" data-layer="frontend_state">4. Frontend (API &amp; State)</button>
                <button type="button" class="btn btn-secondary btn-sm layer-tab" data-layer="bdd">5. BDD Testing</button>
              </div>
            </div>
            <div id="story-code-panels" style="display:grid; gap:1rem;"></div>
          </div>
        </div>
      </section>

      <section id="folder-explorer" class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">FlaskApp-OOP/ Folder Structure &amp; File Viewer</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Click any file in the project tree to inspect its full source code.</p>
          </div>
        </div>
        <div class="workspace-layout" style="padding:0;">
          <aside id="tree-container" class="sidebar" style="max-height:480px; overflow-y:auto; font-family:var(--font-mono); font-size:0.82rem;"></aside>
          <div style="min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
              <strong id="viewer-filename" style="font-family:var(--font-mono);">Select a file...</strong>
              <span id="viewer-lines" class="badge badge-neutral"></span>
            </div>
            <pre id="viewer-code" style="background:var(--surface-alt); border:1px solid var(--border); padding:1rem; border-radius:var(--radius-sm); max-height:440px; overflow:auto; font-family:var(--font-mono); font-size:0.8rem; margin:0;"></pre>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">Live Python 5-Dimension Matching Sandbox</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Runs <code>FlaskApp-OOP/app/matching/explain.py</code> directly with Python 3.11.</p>
          </div>
          <div id="score-ring-wrap" class="match-widget"></div>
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

      <section class="card">
        <div class="card-header">
          <div>
            <h2 style="margin:0;">TDD Unit Suite Verification</h2>
            <p class="form-hint" style="margin:0.25rem 0 0;">Executes <code>python3 -m unittest discover -s FlaskApp-OOP/tests/unit -v</code>.</p>
          </div>
          <button id="run-tests-btn" type="button" class="btn btn-primary btn-sm">Run Python Unit Tests</button>
        </div>
        <pre id="test-output" class="empty-state" style="text-align:left; font-family:var(--font-mono); font-size:0.82rem; overflow-x:auto; margin:0;">Click "Run Python Unit Tests" to execute the matching &amp; validation tests live.</pre>
      </section>
    </main>

    <script>
      (function () {
        const STORIES = ${JSON.stringify(STORY_MATRIX)};
        const root = document.documentElement;
        const themeBtn = document.getElementById("theme-toggle");
        if (themeBtn) {
          themeBtn.addEventListener("click", function () {
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            themeBtn.textContent = next === "dark" ? "Light mode" : "Dark mode";
          });
        }

        function esc(str) {
          return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        }

        // 30-story x 5-layer code viewer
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
            b.className = "btn btn-sm layer-tab " + (on ? "btn-primary" : "btn-secondary");
          });

          const panels = document.getElementById("story-code-panels");
          const refs = st[activeLayer] || [];
          panels.innerHTML = "<div class='form-hint'>Loading source code...</div>";

          const blocks = await Promise.all(refs.map(async (ref) => {
            const res = await fetch("/api/preview/file?path=" + encodeURIComponent(ref.file) + "&start=" + ref.start + "&end=" + ref.end);
            const data = await res.json();
            if (!res.ok) return "<div class='toast toast-error'>Could not load " + esc(ref.file) + "</div>";
            return (
              "<div style='border:1px solid var(--border); border-radius:var(--radius-sm); overflow:hidden;'>" +
              "<div style='display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0.75rem; background:var(--surface-alt); border-bottom:1px solid var(--border);'>" +
              "<span><strong>" + esc(ref.label) + "</strong> &mdash; <code>FlaskApp-OOP/" + esc(ref.file) + "</code> (L" + data.start + "–L" + data.end + ")</span>" +
              "<button type='button' class='btn btn-ghost btn-sm open-full-file' data-file='" + esc(ref.file) + "'>Full file</button>" +
              "</div>" +
              "<pre style='margin:0; padding:0.75rem; overflow-x:auto; font-family:var(--font-mono); font-size:0.78rem; max-height:320px;'>" + esc(data.content) + "</pre>" +
              "</div>"
            );
          }));
          panels.innerHTML = blocks.join("");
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
        loadStoryCode();

        // Folder tree + full file viewer
        async function openFullFile(relPath) {
          const res = await fetch("/api/preview/file?path=" + encodeURIComponent(relPath));
          const data = await res.json();
          if (!res.ok) return;
          document.getElementById("viewer-filename").textContent = "FlaskApp-OOP/" + data.path;
          document.getElementById("viewer-lines").textContent = data.totalLines + " lines";
          document.getElementById("viewer-code").textContent = data.content;
        }

        function renderTreeNodes(nodes, depth) {
          return nodes.map(n => {
            const pad = depth * 12;
            if (n.type === "dir") {
              return "<div style='padding:2px 4px 2px " + pad + "px; font-weight:700; color:var(--primary);'>" + esc(n.name) + "/</div>" + renderTreeNodes(n.children || [], depth + 1);
            }
            return "<button type='button' class='sidebar-link tree-file-btn' data-file='" + esc(n.path) + "' style='width:100%; border:none; background:transparent; text-align:left; cursor:pointer; padding:2px 6px 2px " + pad + "px; font-family:inherit; font-size:0.8rem;'>" + esc(n.name) + "</button>";
          }).join("");
        }

        fetch("/api/preview/tree").then(r => r.json()).then(tree => {
          const box = document.getElementById("tree-container");
          box.innerHTML = "<div class='sidebar-title'>FlaskApp-OOP/</div>" + renderTreeNodes(tree, 0);
          box.querySelectorAll(".tree-file-btn").forEach(btn => {
            btn.addEventListener("click", () => openFullFile(btn.getAttribute("data-file")));
          });
          openFullFile("README.md");
        });

        // Live Python match sandbox
        const form = document.getElementById("match-form");
        const out = document.getElementById("match-output");
        const ringWrap = document.getElementById("score-ring-wrap");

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
            '<div><strong>' + data.total + '/100</strong><div style="font-size:0.75rem;color:var(--text-muted);">' + esc(mode) + '</div></div></div>';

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

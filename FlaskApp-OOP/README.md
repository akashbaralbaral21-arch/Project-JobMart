# Jobmart Nepal — *Your Career. Our Priority.*

Explainable two-way job and candidate matching platform built with **Python Flask (OOP Blueprints + MVC)** and **MySQL (`PyMySQL`, database `flask_crud`)** for **ST4005CMD Integrative Project (AI 40A Group 5)**.

> **Important Note on AI Studio Preview:** AI Studio's web preview container runs Node.js only and cannot execute Python Flask or MySQL natively. Clone or download `FlaskApp-OOP/` and follow the local steps below to run the application, MySQL database, `pytest` suite, and `behave` BDD suite.

---

## Project Architecture (`FlaskApp-OOP/`)

- `run.py` — Flask entry point (`create_app()`).
- `config.py` — Environment config and matching dimension weights (`skills: 40`, `experience: 20`, `education: 15`, `location: 15`, `preferences: 10`).
- `schema.sql` — MySQL 8 / InnoDB DDL (`users`, `tokens`, `candidate_profiles`, `companies`, `skills`, `taxonomy_relations`, `candidate_skills`, `jobs`, `job_skills`, `applications`, `saved_jobs`, `match_scores`, `notifications`, `audit_logs`, `evaluation_pairs`).
- `app/__init__.py` — Application factory, `before_request` CSRF protection, session user loader, CLI commands (`init-db`, `create-admin`).
- `app/database.py` — Parameterized `PyMySQL` `Database` wrapper with `DictCursor` and `transaction()`.
- `app/matching/` — Strictly decoupled matching engine:
  - `rules.py` (Level 1 rule-based baseline across 5 weighted dimensions)
  - `semantic.py` (Level 2 `all-MiniLM-L6-v2` via `sentence-transformers` with offline lexical cosine fallback)
  - `taxonomy.py` (Level 3 ESCO / O*NET CSV importer & graph lookup)
  - `explain.py` (Unified `0..100` scoring + `matched`/`partial`/`missing` explanations + Story 25 skill guidance)
  - `evaluate.py` (Team evaluation pairs CSV importer + `Precision@K`, `NDCG@K`, and ablation runner — zero fabricated data)
- `app/models/`, `app/controllers/`, `app/routes/` — MVC layers & 6 OOP Blueprint router classes (`AuthRouter`, `ProfileRouter`, `JobRouter`, `ApplicationRouter`, `MatchingRouter`, `AdminRouter`).
- `app/templates/`, `app/static/css/`, `app/static/js/` — Responsive Jinja2 UI (360px+, light & dark mode, circular match score breakdown rings, application timelines).
- `tests/` & `features/` — `pytest` unit/integration tests and `behave` BDD feature scenarios covering Stories 1–30.

---

## Quick Start (Fresh Clone)

### 1. Create virtual environment & install dependencies

```bash
cd FlaskApp-OOP
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure environment & MySQL database (`flask_crud`)

```bash
cp .env.example .env
# Edit .env with your SECRET_KEY and MySQL DB_USER / DB_PASSWORD
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS flask_crud CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p flask_crud < schema.sql
```

### 3. Create an Administrator account & run the app

```bash
flask --app run create-admin
python run.py
```

Open `http://127.0.0.1:5000` in your browser.

---

## Importing Team Data (No Fabricated Metrics)

Log in as Admin and open **Admin → Evaluation & Taxonomy (`/admin/evaluation`)**:

1. **ESCO / O*NET Taxonomy CSV** columns:
   ```csv
   source_skill,target_skill,relation_type,similarity_weight,source_standard
   Flask,Django,same_framework_family,0.75,ESCO
   PostgreSQL,MySQL,relational_sql_sibling,0.80,ONET
   ```
2. **Team Hand-Labelled Evaluation Pairs CSV (200+ pairs)** columns:
   ```csv
   job_id,candidate_user_id,relevance_label,notes,labeled_by
   1,4,2,Exact Python & Flask match,Aakash
   1,5,1,Partial match via Django,Rachana
   ```
   `relevance_label` accepts `0` (not relevant), `1` (partial fit), or `2` (strong fit). The ablation table compares `rules`, `semantic`, and `hybrid` modes using `Precision@3/5/10` and `NDCG@3/5/10` computed strictly from your imported pairs.

---

## Running Automated Tests

```bash
# Unit tests (also works with python -m unittest discover -s tests/unit -v)
pytest tests/unit -v

# Full end-to-end integration tests across Stories 1-30
pytest tests/integration -v

# Behave BDD scenarios across all 30 stories
behave
```

---

## 30-Story × 5-Layer Traceability Matrix

Every user story (`1`–`30`) includes all 5 engineering layers: **Backend (DB & API)**, **Frontend (Design)**, **Frontend (API Integration & State)**, **TDD Testing**, and **BDD Testing**.

| # | Story | Backend (DB & API) | Frontend (Design) | Frontend (API Integration & State) | TDD Tests | BDD Scenario |
|---|---|---|---|---|---|---|
| 1 | Registration | `users`, `/register`, `/api/auth/register` | `auth/register.html` | Progressive form loading/validation + CSRF | `test_story_01_registration_and_duplicate_rejection` | `@story_01` |
| 2 | Email Verification | `tokens`, `/verify/<t>`, `/api/auth/verify/<t>` | Flash + `auth/login.html` | Token status redirect/feedback state | `test_story_02_email_verification_single_use` | `@story_02` |
| 3 | Login | Session cookie, `/login`, `/api/auth/login`, `/api/auth/session` | `auth/login.html` | Generic error toast & session state | `test_story_03_login_generic_errors_and_session` | `@story_03` |
| 4 | Reset Password | `tokens (reset)`, `/forgot-password`, `/reset-password/<t>`, `/api/auth/*` | `auth/forgot_password.html`, `auth/reset_password.html` | Submit loading lock & reset state feedback | `test_story_04_forgot_and_reset_password` | `@story_04` |
| 5 | Role-Based Access | `role_required()`, `/api/auth/session` | `errors/403.html` + role sidebars | Role-gated navigation & 403 error UI | `test_story_05_role_based_access_control` | `@story_05` |
| 6 | Change Password | `PasswordHasher`, `/change-password`, `/api/auth/change-password` | `auth/change_password.html` | Old-password validation & toast state | `test_story_06_change_password_verifies_old` | `@story_06` |
| 7 | Candidate Profile | `candidate_profiles`, `/seeker/profile`, `/api/seeker/profile` | `seeker/profile.html` | `data-api-profile-form` (`fetch` + toast) | `test_story_07_candidate_profile_create_and_edit` | `@story_07` |
| 8 | Skills Management | `skills`, `candidate_skills`, `/api/seeker/skills` (`GET/POST/DELETE`) | `seeker/profile.html` skill chips | `renderSkillChips()` live add/remove DOM | `test_story_08_skills_deduplicated_add_and_remove` | `@story_08` |
| 9 | Company Profile | `companies`, `/employer/company`, `/api/employer/company` | `employer/company.html` | `data-api-company-form` (`fetch` + toast) | `test_story_09_company_profile_create_and_edit` | `@story_09` |
| 10 | Post a Job | `jobs`, `job_skills`, `/employer/jobs/new`, `/api/employer/jobs` | `employer/job_form.html` | Client form validation + loading lock | `test_story_10_post_job_validation_and_publish` | `@story_10` |
| 11 | Manage Postings | Ownership check, `/api/employer/jobs/<id>` (`PUT/DELETE/PATCH`) | `employer/dashboard.html` | `data-api-job-status` + confirm modal | `test_story_11_manage_job_edit_close_delete` | `@story_11` |
| 12 | Browse Jobs | `jobs` query, `/jobs`, `/jobs/<id>`, `/api/jobs`, `/api/jobs/<id>` | `jobs/list.html`, `jobs/detail.html` | Match score widget toggle & mode select | `test_story_12_browse_open_jobs_and_detail` | `@story_12` |
| 13 | CV Upload | `UPLOAD_FOLDER`, `/seeker/cv`, `/cv/<id>`, `/api/seeker/cv` | `seeker/profile.html` CV card | File-type/size UI & private download link | `test_story_13_cv_upload_validation_and_privacy` | `@story_13` |
| 14 | Job Application | `applications` (`UNIQUE`), `/jobs/<id>/apply`, `/api/jobs/<id>/apply` | `jobs/detail.html` apply box | `data-api-apply-form` live applied card | `test_story_14_single_application_per_job` | `@story_14` |
| 15 | View Applicants | Ownership join, `/employer/jobs/<id>/applicants`, `/api/employer/jobs/<id>/applicants` | `employer/applicants.html` | Scoped applicant list + private CV action | `test_story_15_employer_sees_only_own_applicants` | `@story_15` |
| 16 | Application Status | Status workflow, `/api/employer/applications/<id>/status`, `/api/seeker/applications` | `seeker/applications.html`, `employer/applicants.html` | `data-api-app-status` live badge + timeline | `test_story_16_application_status_and_timeline` | `@story_16` |
| 17 | Keyword Search | `LIKE` title/company/skills, `/jobs?q=`, `/api/jobs?q=` | `landing.html`, `jobs/list.html` | Hero search bar & query chip persistence | `test_story_17_keyword_search_title_skill_company` | `@story_17` |
| 18 | Filters | `location`, `type`, `max_exp` SQL composition, `/api/jobs` | `jobs/list.html` filter grid | Combined multi-filter state preservation | `test_story_18_combined_filters` | `@story_18` |
| 19 | Sort & Pagination | `LIMIT/OFFSET` + `sort`, `/jobs?sort=&page=`, `/api/jobs` | `jobs/list.html` pagination bar | Query-preserving page & sort URL state | `test_story_19_sort_and_pagination_preserve_filters` | `@story_19` |
| 20 | Save Jobs | `saved_jobs`, `/jobs/<id>/save`, `/api/jobs/<id>/save`, `/api/seeker/saved` | `seeker/saved_jobs.html`, `jobs/detail.html` | `[data-async-save]` toggle button + toast | `test_story_20_save_list_unsave_jobs` | `@story_20` |
| 21 | Rule-Based Match | `match_scores`, `rules.py`, `/api/match/<id>?mode=rules` | `macros/ui.html` SVG score ring | Expandable `[data-match-toggle]` panel | `test_story_21_rule_based_5_dimension_score` + `test_matching.py` | `@story_21` |
| 22 | Notifications | `notifications`, `/api/notifications`, `/api/notifications/*/read` | `base.html` badge, `seeker/notifications.html` | Live `#header-unread-badge` + mark-read DOM | `test_story_22_notifications_and_mark_read` | `@story_22` |
| 23 | Semantic Matching | `semantic.py` (`all-MiniLM-L6-v2`) + `taxonomy.py` (ESCO/O*NET) | `jobs/detail.html` mode switch | Live scoring mode selector + partial badge | `test_story_23_semantic_and_taxonomy_partial_credit` + unit tests | `@story_23` |
| 24 | Match Explanation | `explain.py`, `explanation_json`, `/api/match/<id>` | `macros/ui.html` matched/partial/missing | Toggleable 5-bar & reason chips | `test_story_24_match_explanation_matched_partial_missing` | `@story_24` |
| 25 | Skill Guidance | `explain.suggest_missing_skills`, `/seeker/guidance`, `/api/seeker/guidance` | `seeker/skills_guidance.html` | `data-api-quick-skill` one-click profile add | `test_story_25_skill_guidance_missing_skills` | `@story_25` |
| 26 | Employer Dashboard | Aggregated SQL counts, `/employer/dashboard`, `/api/employer/dashboard` | `employer/dashboard.html` metric cards | Live status updates without reload | `test_story_26_employer_dashboard_counts` | `@story_26` |
| 27 | Applicant Ranking | Dynamic scoring + sort desc, `/api/employer/jobs/<id>/rank` | `employer/applicants.html` mode bar | Expandable candidate match breakdown | `test_story_27_applicant_ranking_by_score` | `@story_27` |
| 28 | Matching Evaluation | `evaluation_pairs`, `evaluate.py`, `/api/admin/evaluation/*` | `admin/evaluation.html` | CSV upload state, no-fabricated-data guard | `test_story_28_evaluation_csv_precision_ndcg_ablation` + unit tests | `@story_28` |
| 29 | User Management | `users` search/toggle, `/api/admin/users`, `/api/admin/users/<id>/toggle` | `admin/users.html` | `data-api-user-toggle` instant badge swap | `test_story_29_admin_user_search_and_deactivate` | `@story_29` |
| 30 | Moderation & Logs | `audit_logs`, `/api/admin/moderation`, `/api/admin/jobs/<id>/moderate` | `admin/moderation_logs.html` | `data-api-job-moderate` live badge & log toast | `test_story_30_admin_moderation_and_audit_logs` | `@story_30` |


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

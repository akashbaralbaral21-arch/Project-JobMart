"""OOP AuthRouter Blueprint (Landing + Stories 1-6)."""

from flask import (
    Blueprint,
    current_app,
    flash,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

from app.controllers.auth_controller import AuthController, login_required
from app.models.job_model import JobModel


class AuthRouter:
    """Encapsulates public landing and authentication routes."""

    def __init__(self) -> None:
        self.blueprint = Blueprint("auth", __name__)
        self._register_routes()

    def _db(self):
        return current_app.extensions["db"]

    def _register_routes(self) -> None:
        bp = self.blueprint
        bp.add_url_rule("/", view_func=self.landing, methods=["GET"])
        bp.add_url_rule("/register", view_func=self.register, methods=["GET", "POST"])
        bp.add_url_rule("/verify/<token>", view_func=self.verify_email, methods=["GET"])
        bp.add_url_rule("/login", view_func=self.login, methods=["GET", "POST"])
        bp.add_url_rule("/logout", view_func=self.logout, methods=["POST"])
        bp.add_url_rule("/forgot-password", view_func=self.forgot_password, methods=["GET", "POST"])
        bp.add_url_rule("/reset-password/<token>", view_func=self.reset_password, methods=["GET", "POST"])
        bp.add_url_rule("/change-password", view_func=self.change_password, methods=["GET", "POST"])
        bp.add_url_rule("/forbidden", view_func=self.forbidden_notice, methods=["GET"])
        bp.add_url_rule("/api/auth/session", view_func=self.api_session, methods=["GET"])

    def landing(self):
        jobs_model = JobModel(self._db())
        featured_jobs = jobs_model.get_featured_jobs(limit=6)
        locations = current_app.config.get("ALLOWED_LOCATIONS", [])
        return render_template(
            "landing.html",
            featured_jobs=featured_jobs,
            locations=locations,
        )

    def register(self):
        if getattr(g, "current_user", None):
            return redirect(url_for("auth.landing"))
        if request.method == "POST":
            ctrl = AuthController(self._db())
            ok, msg, payload = ctrl.register(
                name=request.form.get("name", ""),
                email=request.form.get("email", ""),
                password=request.form.get("password", ""),
                role=request.form.get("role", "seeker"),
            )
            if ok:
                flash(msg, "success")
                return render_template(
                    "auth/verify.html",
                    verify_url=payload["verify_url"] if payload else None,
                    email=request.form.get("email", ""),
                )
            flash(msg, "error")
        return render_template("auth/register.html")

    def verify_email(self, token: str):
        ctrl = AuthController(self._db())
        ok, msg = ctrl.verify_email_token(token)
        flash(msg, "success" if ok else "error")
        return redirect(url_for("auth.login"))

    def login(self):
        if getattr(g, "current_user", None):
            return self._redirect_by_role(g.current_user["role"])

        if request.method == "POST":
            ctrl = AuthController(self._db())
            ok, msg, user = ctrl.login(
                email=request.form.get("email", ""),
                password=request.form.get("password", ""),
            )
            if ok and user:
                flash(msg, "success")
                next_url = request.args.get("next", "")
                if next_url and next_url.startswith("/") and not next_url.startswith("//"):
                    return redirect(next_url)
                return self._redirect_by_role(user["role"])
            flash(msg, "error")
        return render_template("auth/login.html")

    @staticmethod
    def _redirect_by_role(role: str):
        if role == "employer":
            return redirect(url_for("jobs.employer_dashboard"))
        if role == "admin":
            return redirect(url_for("admin.users"))
        return redirect(url_for("jobs.list_jobs"))

    def logout(self):
        session.clear()
        flash("You have been signed out.", "success")
        return redirect(url_for("auth.login"))

    def forgot_password(self):
        reset_preview_url = None
        if request.method == "POST":
            ctrl = AuthController(self._db())
            ok, msg, raw_token = ctrl.request_password_reset(request.form.get("email", ""))
            flash(msg, "success" if ok else "error")
            if raw_token and current_app.config.get("DEBUG", False):
                reset_preview_url = url_for("auth.reset_password", token=raw_token)
        return render_template("auth/forgot_password.html", reset_preview_url=reset_preview_url)

    def reset_password(self, token: str):
        if request.method == "POST":
            ctrl = AuthController(self._db())
            ok, msg = ctrl.reset_password_with_token(
                raw_token=token,
                new_password=request.form.get("password", ""),
            )
            flash(msg, "success" if ok else "error")
            if ok:
                return redirect(url_for("auth.login"))
        return render_template("auth/reset_password.html", token=token)

    @login_required
    def change_password(self):
        if request.method == "POST":
            ctrl = AuthController(self._db())
            ok, msg = ctrl.change_password(
                user_id=int(g.current_user["id"]),
                old_password=request.form.get("old_password", ""),
                new_password=request.form.get("new_password", ""),
            )
            flash(msg, "success" if ok else "error")
            if ok:
                return redirect(url_for("auth.change_password"))
        return render_template("auth/change_password.html")

    def forbidden_notice(self):
        return render_template(
            "errors/403.html",
            message="Access restricted: your current role does not permit viewing this page.",
        ), 403

    def api_session(self):
        return jsonify({"user": getattr(g, "current_user", None)})

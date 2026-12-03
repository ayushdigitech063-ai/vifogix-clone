// src/pages/admin/PackageManagerLogin.jsx
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Lock, Mail, Loader2 } from "lucide-react";
import { loginSchema } from "../../schemas/auth.schema";
import { packageManagerLogin } from "../../services/packageManagerService";
import { setAccessToken, setUserRole } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const PackageManagerLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const auth = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const from = location.state?.from?.pathname || "/package-manager/packages";

  const handleChange = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (serverError) {
      setServerError("");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError("");

    const validation = loginSchema.safeParse(form);
    if (!validation.success) {
      const fieldErrors = {};
      validation.error.errors.forEach((err) => {
        const path = err.path[0] || "general";
        fieldErrors[path] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await packageManagerLogin({
        email: validation.data.email,
        password: validation.data.password,
      });

      const payload = response?.data || response;
      const token = payload?.accessToken || payload?.token;
      const user = payload?.packageManager || payload?.user || {
        email: validation.data.email,
        role: "PACKAGE_MANAGER",
      };

      if (token) {
        setAccessToken(token);
      }
      setUserRole(user.role || "PACKAGE_MANAGER");

      try {
        localStorage.setItem("user", JSON.stringify(user));
      } catch {
        // ignore
      }

      if (auth?.user !== undefined) {
        window.dispatchEvent(new Event("storage"));
      }

      toast.success("Welcome back! Signed in to Package Manager Admin.");
      navigate(from, { replace: true });
      window.location.reload();
    } catch (err) {
      const msg = err.message || "Failed to sign in. Please verify your credentials.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 font-sans">
      <div className="w-full max-w-md">
        {/* Brand strip */}
        <div className="mb-6 flex flex-col items-center justify-center text-center">
          <div className="inline-flex items-center gap-2.5 rounded-xl bg-navy-900 p-2 shadow-md">
            <div className="flex items-center rounded-lg bg-white p-1.5 shadow-xs">
              <img
                src="/images/logo.png"
                alt="Sumit DevTech"
                className="h-6 w-auto object-contain"
              />
            </div>
            <span className="mr-1 rounded bg-accent-yellow/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-yellow">
              Package Manager
            </span>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-white p-7 shadow-xl md:p-9">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-fg md:text-3xl">
              Package Manager sign in
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Enter your credentials to access the package manager panel.
            </p>
          </div>

          {/* Server Error Alert */}
          {serverError && (
            <div
              role="alert"
              className="mt-6 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-accent-red"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-accent-red" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="pm-email"
                className="block text-xs font-semibold uppercase tracking-wider text-fg"
              >
                Email Address
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <input
                  id="pm-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="package.manager@vefogix.com"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3 text-sm text-fg outline-none transition-colors placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-primary ${
                    errors.email ? "border-accent-red" : "border-border hover:border-gray-400 focus:border-primary"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-accent-red">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="pm-password"
                className="block text-xs font-semibold uppercase tracking-wider text-fg"
              >
                Password
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <input
                  id="pm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange("password")}
                  placeholder="••••••••"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-10 text-sm text-fg outline-none transition-colors placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-primary ${
                    errors.password ? "border-accent-red" : "border-border hover:border-gray-400 focus:border-primary"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-fg"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-accent-red">{errors.password}</p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={handleChange("remember")}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                Remember me
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
              )}
              {submitting ? "Signing in..." : "Sign in to Package Manager"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PackageManagerLogin;


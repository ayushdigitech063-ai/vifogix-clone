import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import {
  User,
  ArrowLeft,
  Loader2,
  Camera,
  Save,
  AlertCircle,
  Plus,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { getUserProfile, updateProfile } from "../../services/authServices";

const optionalUrl = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional()
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: "URL must start with http:// or https://",
  });

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters long" })
    .max(80, { message: "Name cannot exceed 80 characters" })
    .optional(),
  companyName: z
    .string()
    .trim()
    .max(120, { message: "Company name cannot exceed 120 characters" })
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  tagline: z
    .string()
    .trim()
    .max(140, { message: "Tagline cannot exceed 140 characters" })
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  bio: z
    .string()
    .trim()
    .max(1500, { message: "Bio cannot exceed 1500 characters" })
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  country: z
    .string()
    .trim()
    .max(80, { message: "Country cannot exceed 80 characters" })
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  city: z
    .string()
    .trim()
    .max(80, { message: "City cannot exceed 80 characters" })
    .transform((val) => (val === "" ? null : val))
    .nullable()
    .optional(),
  specializations: z
    .array(z.string().trim().min(1).max(60))
    .max(15, { message: "Maximum 15 specializations allowed" })
    .optional(),
  experienceYears: z.coerce
    .number()
    .min(0, { message: "Experience years cannot be negative" })
    .max(50, { message: "Experience years cannot exceed 50" })
    .optional(),
  responseTime: z
    .string()
    .trim()
    .max(60, { message: "Response time cannot exceed 60 characters" })
    .transform((val) => (val === "" ? "Within 24 hours" : val))
    .optional(),
  websiteUrl: optionalUrl,
  socialProfiles: z
    .object({
      linkedin: optionalUrl,
      facebook: optionalUrl,
      instagram: optionalUrl,
      twitter: optionalUrl,
      youtube: optionalUrl,
    })
    .optional(),
  showEmailPublicly: z.boolean().optional(),
  showSocialLinksPublicly: z.boolean().optional(),
});

const Profile = () => {
  const { user: authUser } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const isBuyerRoute = location.pathname.startsWith("/buyer-dashboard");
  const dashboardHome = isBuyerRoute ? "/buyer-dashboard" : "/publisher-dashboard";

  const [profile, setProfile] = useState(authUser || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [specInput, setSpecInput] = useState("");

  const [form, setForm] = useState({
    name: "",
    companyName: "",
    tagline: "",
    bio: "",
    country: "",
    city: "",
    specializations: [],
    experienceYears: 0,
    responseTime: "Within 24 hours",
    websiteUrl: "",
    socialProfiles: {
      linkedin: "",
      facebook: "",
      instagram: "",
      twitter: "",
      youtube: "",
    },
    showEmailPublicly: false,
    showSocialLinksPublicly: true,
  });

  const hydrateForm = (u) => {
    if (!u) return;
    setForm({
      name: u.name || "",
      companyName: u.companyName || "",
      tagline: u.tagline || "",
      bio: u.bio || "",
      country: u.country || "",
      city: u.city || "",
      specializations: Array.isArray(u.specializations) ? u.specializations : [],
      experienceYears: u.experienceYears ?? 0,
      responseTime: u.responseTime || "Within 24 hours",
      websiteUrl: u.websiteUrl || "",
      socialProfiles: {
        linkedin: u.socialProfiles?.linkedin || "",
        facebook: u.socialProfiles?.facebook || "",
        instagram: u.socialProfiles?.instagram || "",
        twitter: u.socialProfiles?.twitter || "",
        youtube: u.socialProfiles?.youtube || "",
      },
      showEmailPublicly: Boolean(u.showEmailPublicly),
      showSocialLinksPublicly: u.showSocialLinksPublicly ?? true,
    });
    setAvatarPreview(u.avatar || u.profilePicture || "");
  };

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getUserProfile()
      .then((res) => {
        if (ignore) return;
        const userData = res?.data?.user || res?.user || res?.data;
        if (userData) {
          setProfile(userData);
          hydrateForm(userData);
        } else if (authUser) {
          hydrateForm(authUser);
        }
      })
      .catch(() => {
        if (!ignore && authUser) {
          hydrateForm(authUser);
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [authUser]);

  const effectiveUser = profile || authUser;
  const role = effectiveUser?.role?.toUpperCase() || (isBuyerRoute ? "BUYER" : "SELLER");
  const isSeller = role === "SELLER";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSocialChange = (platform, value) => {
    setForm((prev) => ({
      ...prev,
      socialProfiles: {
        ...prev.socialProfiles,
        [platform]: value,
      },
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleAddSpec = () => {
    const trimmed = specInput.trim();
    if (!trimmed) return;
    if (form.specializations.length >= 15) {
      toast.error("Maximum 15 specializations allowed.");
      return;
    }
    if (!form.specializations.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        specializations: [...prev.specializations, trimmed],
      }));
    }
    setSpecInput("");
  };

  const handleRemoveSpec = (spec) => {
    setForm((prev) => ({
      ...prev,
      specializations: prev.specializations.filter((s) => s !== spec),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const candidate = isSeller
      ? form
      : {
          name: form.name,
          companyName: form.companyName,
          country: form.country,
          city: form.city,
          bio: form.bio,
          websiteUrl: form.websiteUrl,
        };

    const parsed = updateProfileSchema.safeParse(candidate);
    if (!parsed.success) {
      const next = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (key && !next[key]) {
          next[key] = issue.message;
        }
      }
      setErrors(next);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const fd = new FormData();
    const data = parsed.data;
    if (data.name !== undefined) fd.append("name", data.name);
    if (data.companyName !== undefined) fd.append("companyName", data.companyName ?? "");
    if (data.country !== undefined) fd.append("country", data.country ?? "");
    if (data.city !== undefined) fd.append("city", data.city ?? "");
    if (data.bio !== undefined) fd.append("bio", data.bio ?? "");
    if (data.websiteUrl !== undefined) fd.append("websiteUrl", data.websiteUrl ?? "");

    if (isSeller) {
      if (data.tagline !== undefined) fd.append("tagline", data.tagline ?? "");
      if (data.specializations !== undefined) {
        fd.append("specializations", JSON.stringify(data.specializations));
      }
      if (data.experienceYears !== undefined) {
        fd.append("experienceYears", String(data.experienceYears));
      }
      if (data.responseTime !== undefined) {
        fd.append("responseTime", data.responseTime);
      }
      if (data.socialProfiles !== undefined) {
        fd.append("socialProfiles", JSON.stringify(data.socialProfiles));
      }
      if (data.showEmailPublicly !== undefined) {
        fd.append("showEmailPublicly", String(data.showEmailPublicly));
      }
      if (data.showSocialLinksPublicly !== undefined) {
        fd.append("showSocialLinksPublicly", String(data.showSocialLinksPublicly));
      }
    }

    if (avatarFile) {
      fd.append("avatar", avatarFile);
    }

    setSaving(true);
    try {
      const res = await updateProfile(fd);
      const updatedUser = res?.data?.user || res?.user || res?.data;
      if (updatedUser) {
        setProfile(updatedUser);
        hydrateForm(updatedUser);
      }
      setAvatarFile(null);
      toast.success(res?.message || "Profile updated successfully!");
      navigate(`${dashboardHome}/profile/details`);
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !effectiveUser) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={dashboardHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Avatar & Basic Identity */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-primary/10 flex items-center justify-center">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={form.name || "Profile avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-primary" />
                )}
              </div>
              <div>
                <h1 className="text-lg font-bold text-fg">
                  {isSeller ? "Publisher Profile" : "Buyer Profile"}
                </h1>
                <p className="text-xs text-muted">{effectiveUser?.email || ""}</p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-gray-50 px-3 py-1.5 text-xs font-semibold text-fg transition hover:bg-gray-100">
                  <Camera className="h-3.5 w-3.5 text-primary" />
                  <span>Change Profile Picture</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-fg mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.name ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="companyName" className="block text-xs font-semibold text-fg mb-1.5">
                Company Name
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                value={form.companyName}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.companyName ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.companyName && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.companyName}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="country" className="block text-xs font-semibold text-fg mb-1.5">
                Country
              </label>
              <input
                id="country"
                name="country"
                type="text"
                value={form.country}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.country ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.country && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.country}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="city" className="block text-xs font-semibold text-fg mb-1.5">
                City
              </label>
              <input
                id="city"
                name="city"
                type="text"
                value={form.city}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.city ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.city && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.city}</span>
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="websiteUrl" className="block text-xs font-semibold text-fg mb-1.5">
                Website URL
              </label>
              <input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                placeholder="https://example.com"
                value={form.websiteUrl}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.websiteUrl ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.websiteUrl && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.websiteUrl}</span>
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="bio" className="block text-xs font-semibold text-fg mb-1.5">
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                value={form.bio}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.bio ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.bio && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.bio}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Seller-only fields */}
        {isSeller && (
          <>
            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs space-y-5">
              <h2 className="text-base font-bold text-fg border-b border-border pb-3">
                Publisher Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="tagline" className="block text-xs font-semibold text-fg mb-1.5">
                    Tagline
                  </label>
                  <input
                    id="tagline"
                    name="tagline"
                    type="text"
                    placeholder="Short professional headline"
                    value={form.tagline}
                    onChange={handleChange}
                    className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                      errors.tagline ? "border-accent-red" : "border-border"
                    }`}
                  />
                  {errors.tagline && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.tagline}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="experienceYears"
                    className="block text-xs font-semibold text-fg mb-1.5"
                  >
                    Experience (Years)
                  </label>
                  <input
                    id="experienceYears"
                    name="experienceYears"
                    type="number"
                    min="0"
                    max="50"
                    value={form.experienceYears}
                    onChange={handleChange}
                    className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                      errors.experienceYears ? "border-accent-red" : "border-border"
                    }`}
                  />
                  {errors.experienceYears && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.experienceYears}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="responseTime"
                    className="block text-xs font-semibold text-fg mb-1.5"
                  >
                    Response Time
                  </label>
                  <input
                    id="responseTime"
                    name="responseTime"
                    type="text"
                    value={form.responseTime}
                    onChange={handleChange}
                    className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                      errors.responseTime ? "border-accent-red" : "border-border"
                    }`}
                  />
                  {errors.responseTime && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.responseTime}</span>
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-fg">
                    Specializations (Max 15)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={specInput}
                      onChange={(e) => setSpecInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSpec();
                        }
                      }}
                      placeholder="e.g., SaaS, Tech, Digital Marketing"
                      className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-fg outline-none transition focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={handleAddSpec}
                      className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                  {form.specializations.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {form.specializations.map((spec) => (
                        <span
                          key={spec}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                        >
                          {spec}
                          <button
                            type="button"
                            onClick={() => handleRemoveSpec(spec)}
                            className="rounded-full p-0.5 hover:bg-primary/20 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs space-y-5">
              <h2 className="text-base font-bold text-fg border-b border-border pb-3">
                Social Profiles &amp; Privacy
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {["linkedin", "facebook", "instagram", "twitter", "youtube"].map(
                  (platform) => (
                    <div key={platform}>
                      <label
                        htmlFor={`social-${platform}`}
                        className="block text-xs font-semibold capitalize text-fg mb-1.5"
                      >
                        {platform}
                      </label>
                      <input
                        id={`social-${platform}`}
                        type="url"
                        placeholder={`https://${platform}.com/...`}
                        value={form.socialProfiles[platform] || ""}
                        onChange={(e) => handleSocialChange(platform, e.target.value)}
                        className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                          errors[`socialProfiles.${platform}`] ? "border-accent-red" : "border-border"
                        }`}
                      />
                      {errors[`socialProfiles.${platform}`] && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-accent-red">
                          <AlertCircle className="h-3.5 w-3.5" />
                          <span>{errors[`socialProfiles.${platform}`]}</span>
                        </p>
                      )}
                    </div>
                  )
                )}
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                  <input
                    type="checkbox"
                    name="showEmailPublicly"
                    checked={form.showEmailPublicly}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Show email publicly</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                  <input
                    type="checkbox"
                    name="showSocialLinksPublicly"
                    checked={form.showSocialLinksPublicly}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Show social links publicly</span>
                </label>
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;

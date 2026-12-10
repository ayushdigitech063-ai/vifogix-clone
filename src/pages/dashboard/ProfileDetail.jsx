import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Mail,
  MapPin,
  Building2,
  Globe,
  Clock,
  Briefcase,
  ArrowLeft,
  Edit3,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getUserProfile } from "../../services/authServices";

const ProfileDetail = () => {
  const { user: authUser } = useAuth();
  const location = useLocation();

  const isBuyerRoute = location.pathname.startsWith("/buyer-dashboard");
  const dashboardHome = isBuyerRoute ? "/buyer-dashboard" : "/publisher-dashboard";
  const editProfilePath = `${dashboardHome}/profile`;

  const [profile, setProfile] = useState(authUser || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    getUserProfile()
      .then((res) => {
        if (ignore) return;
        const userData = res?.data?.user || res?.user || res?.data;
        if (userData) setProfile(userData);
      })
      .catch((err) => {
        if (!ignore && !authUser) {
          setError(err.message || "Failed to load profile details.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [authUser]);

  if (loading && !profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        <AlertCircle className="mx-auto mb-2 h-6 w-6" />
        <p>{error}</p>
      </div>
    );
  }

  const u = profile || {};
  const isSeller = (u.role || (isBuyerRoute ? "BUYER" : "SELLER")).toUpperCase() === "SELLER";
  const locationText = [u.city, u.country].filter(Boolean).join(", ");
  const socials = u.socialProfiles || {};
  const socialLinks = [
    { key: "linkedin", label: "LinkedIn", url: socials.linkedin },
    { key: "facebook", label: "Facebook", url: socials.facebook },
    { key: "instagram", label: "Instagram", url: socials.instagram },
    { key: "twitter", label: "Twitter", url: socials.twitter },
    { key: "youtube", label: "YouTube", url: socials.youtube },
  ].filter((s) => Boolean(s.url));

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

        <Link
          to={editProfilePath}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-90"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit Profile
        </Link>
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-primary/10">
              {u.avatar || u.profilePicture ? (
                <img
                  src={u.avatar || u.profilePicture}
                  alt={u.name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-8 w-8 text-primary" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-fg">{u.name || "—"}</h1>
                <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  {u.role || (isSeller ? "SELLER" : "BUYER")}
                </span>
                {u.status && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {u.status}
                  </span>
                )}
              </div>
              {isSeller && u.tagline && (
                <p className="mt-1 text-sm text-gray-600">{u.tagline}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                {u.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    {u.email}
                  </span>
                )}
                {u.companyName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {u.companyName}
                  </span>
                )}
                {locationText && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {locationText}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {u.bio && (
          <div className="mt-5 border-t border-border pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              About
            </h2>
            <p className="mt-1.5 whitespace-pre-line text-sm text-gray-700">{u.bio}</p>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-fg border-b border-border pb-3">
            Account Information
          </h2>
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">Website</dt>
              <dd className="font-semibold text-fg">
                {u.websiteUrl ? (
                  <a
                    href={u.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {u.websiteUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            {isSeller && (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Experience</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-fg">
                    <Briefcase className="h-3.5 w-3.5 text-gray-400" />
                    {u.experienceYears ?? 0} years
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Response Time</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-fg">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    {u.responseTime || "Within 24 hours"}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </div>

        {isSeller && (
          <div className="rounded-2xl border border-border bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-fg border-b border-border pb-3">
              Specializations &amp; Socials
            </h2>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Specializations</p>
              {Array.isArray(u.specializations) && u.specializations.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {u.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">No specializations added.</p>
              )}
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Social Profiles</p>
              {socialLinks.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {socialLinks.map((s) => (
                    <a
                      key={s.key}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-gray-50 px-3 py-1.5 text-xs font-semibold text-fg transition hover:border-primary hover:text-primary"
                    >
                      <span>{s.label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">No social profiles linked.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileDetail;

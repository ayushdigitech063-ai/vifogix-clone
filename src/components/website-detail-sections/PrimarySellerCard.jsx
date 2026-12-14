import { Link } from "react-router-dom";
import { User, MapPin, Clock, Mail, BadgeCheck, LayoutList, Handshake, CalendarDays } from "lucide-react";

const PrimarySellerCard = ({ seller }) => {
  if (!seller) return null;

  const sellerSlug = seller.slug;
  const locationText = [seller.city, seller.country].filter(Boolean).join(", ");
  const socials = seller.socialProfiles || {};
  const socialLinks = [
    { key: "linkedin", label: "LinkedIn", url: socials.linkedin },
    { key: "twitter", label: "Twitter", url: socials.twitter },
    { key: "facebook", label: "Facebook", url: socials.facebook },
    { key: "instagram", label: "Instagram", url: socials.instagram },
    { key: "youtube", label: "YouTube", url: socials.youtube },
  ].filter((s) => Boolean(s.url));

  // NOTE: field names neeche apne API ke hisaab se check kar lena.
  // Jo field nahi hoga, wo stat apne aap hide ho jayega.
  const joined = seller.createdAt
    ? new Date(seller.createdAt).toLocaleDateString("en-IN")
    : null;
  const stats = [
    { label: "Sites Listed", value: seller.totalListed ?? seller.sitesListed, icon: LayoutList },
    { label: "Deals Completed", value: seller.dealsCompleted ?? seller.totalDeals, icon: Handshake },
    { label: "Joined", value: joined, icon: CalendarDays },
  ].filter((s) => s.value !== undefined && s.value !== null && s.value !== "");

  return (
    <div className="mb-5 rounded-3xl border border-[#DCE7FB] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.25)] sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-[#0F1B3D]">Seller Overview</h3>
        {sellerSlug && (
          <Link
            to={`/sellers/${sellerSlug}`}
            className="text-xs font-semibold text-[#2056B5] hover:underline"
          >
            View Profile →
          </Link>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#EAF1FF] shadow-md ring-1 ring-[#DCE7FB]">
          {seller.avatar ? (
            <img src={seller.avatar} alt={seller.name || "Seller"} className="h-full w-full object-cover" />
          ) : (
            <User className="h-6 w-6 text-[#2056B5]" />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="flex items-center gap-1.5 truncate text-sm font-extrabold text-[#0F1B3D]">
            <span className="truncate">{seller.name || "Verified Publisher"}</span>
            <BadgeCheck className="h-4 w-4 shrink-0 text-[#2056B5]" />
          </h4>
          {seller.companyName && (
            <p className="truncate text-xs text-[#334155]">{seller.companyName}</p>
          )}
          {seller.tagline && (
            <p className="mt-0.5 truncate text-xs text-[#334155]">{seller.tagline}</p>
          )}
        </div>
      </div>

      {stats.length > 0 && (
        <div className="mt-4 grid grid-cols-3 divide-x divide-[#E3EBFA] rounded-2xl bg-[#F5F8FF] py-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex flex-col items-center px-1 text-center">
                <Icon className="h-4 w-4 text-[#2056B5]" />
                <p className="mt-1 text-sm font-extrabold text-[#0F1B3D]">{s.value}</p>
                <p className="text-[10px] font-medium text-[#334155]">{s.label}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 space-y-2 text-xs text-[#1E293B]">
        {locationText && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
            <span>{locationText}</span>
          </div>
        )}
        {seller.responseTime && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>Replies {seller.responseTime}</span>
          </div>
        )}
        {seller.email && (
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
            <span className="truncate">{seller.email}</span>
          </div>
        )}
      </div>

      {socialLinks.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EEF2FA] pt-4">
          {socialLinks.map((s) => (
            <a
              key={s.key}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[#E3EBFA] bg-[#F8FAFF] px-2.5 py-1 text-[11px] font-semibold text-[#172033] transition hover:border-[#2056B5] hover:text-[#2056B5]"
            >
              {s.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrimarySellerCard;
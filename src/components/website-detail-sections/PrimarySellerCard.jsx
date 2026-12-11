import { Link } from "react-router-dom";
import { User, MapPin, Clock, Mail, Building2 } from "lucide-react";

const PrimarySellerCard = ({ seller }) => {
  if (!seller) return null;

  const sellerSlug = seller.slug;
  console.log("PrimarySellerCard - sellerSlug:", sellerSlug);

  const locationText = [seller.city, seller.country].filter(Boolean).join(", ");
  const socials = seller.socialProfiles || {};
  const socialLinks = [
    { key: "linkedin", label: "LinkedIn", url: socials.linkedin },
    { key: "twitter", label: "Twitter", url: socials.twitter },
    { key: "facebook", label: "Facebook", url: socials.facebook },
    { key: "instagram", label: "Instagram", url: socials.instagram },
    { key: "youtube", label: "YouTube", url: socials.youtube },
  ].filter((s) => Boolean(s.url));

  return (
    <div className="mt-5 rounded-2xl border border-border bg-white p-6 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
        Listed By (Primary Seller)
      </p>

      <div className="mt-4 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10">
          {seller.avatar ? (
            <img
              src={seller.avatar}
              alt={seller.name || "Seller"}
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-5 w-5 text-primary" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-fg">
            {seller.name || "Verified Publisher"}
          </h3>
          {seller.companyName && (
            <p className="flex items-center gap-1 truncate text-xs text-gray-500">
              <Building2 className="h-3 w-3 shrink-0" />
              <span>{seller.companyName}</span>
            </p>
          )}
          {seller.tagline && (
            <p className="mt-0.5 truncate text-xs text-gray-500">{seller.tagline}</p>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-gray-600">
        {locationText && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span>{locationText}</span>
          </div>
        )}
        {seller.responseTime && (
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span>Replies {seller.responseTime}</span>
          </div>
        )}
        {seller.email && (
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="truncate">{seller.email}</span>
          </div>
        )}
      </div>

      {socialLinks.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          {socialLinks.map((s) => (
            <a
              key={s.key}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-border bg-gray-50 px-2.5 py-1 text-[11px] font-semibold text-fg transition hover:border-primary hover:text-primary"
            >
              {s.label}
            </a>
          ))}
        </div>
      )}

      {sellerSlug && (
        <Link
          to={`/sellers/${sellerSlug}`}
          className="mt-4 flex w-full items-center justify-center rounded-xl border border-border bg-white py-2 text-xs font-semibold text-fg transition hover:bg-gray-50"
        >
          View Full Seller Profile →
        </Link>
      )}
    </div>
  );
};

export default PrimarySellerCard;

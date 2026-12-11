import { Link } from "react-router-dom";
import { User, MapPin, Clock } from "lucide-react";

const OtherSellersList = ({ listings = [] }) => {
  if (!Array.isArray(listings) || listings.length === 0) return null;

  return (
    <section
      id="other-sellers"
      className="scroll-mt-36 rounded-2xl border border-border bg-white p-6 shadow-xs"
    >
      <div className="border-b border-border pb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          Marketplace Offers
        </span>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-fg md:text-2xl">
          Other Sellers &amp; Proposals ({listings.length} Available)
        </h2>
      </div>

      <div className="mt-5 space-y-4">
        {listings.map((item) => {
          const seller = item.seller || {};
          const locationText = [seller.city, seller.country]
            .filter(Boolean)
            .join(", ");

          return (
            <div
              key={item._id || item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-gray-50/50 p-4 transition hover:border-primary/40 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10">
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
                  <div className="flex flex-wrap items-center gap-2">
                    {seller.slug ? (
                      <Link
                        to={`/sellers/${seller.slug}`}
                        className="text-sm font-bold text-fg hover:text-primary hover:underline"
                      >
                        {seller.name || "Verified Seller"}
                      </Link>
                    ) : (
                      <h3 className="text-sm font-bold text-fg">
                        {seller.name || "Verified Seller"}
                      </h3>
                    )}
                    {locationText && (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                        <MapPin className="h-3 w-3" />
                        {locationText}
                      </span>
                    )}
                  </div>

                  {seller.tagline && (
                    <p className="mt-0.5 text-xs font-semibold text-fg">
                      {seller.tagline}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                    <span className="rounded-md border border-border bg-white px-2 py-0.5 font-medium text-fg">
                      {item.linkType || "DoFollow"}
                    </span>
                    <span className="rounded-md border border-border bg-white px-2 py-0.5 font-medium text-fg">
                      Max {item.maxLinksAllowed ?? 2} links
                    </span>
                    {item.contentWritingPrice != null && (
                      <span className="rounded-md border border-border bg-white px-2 py-0.5 font-medium text-fg">
                        CW: ₹{item.contentWritingPrice}
                      </span>
                    )}
                    {item.linkInsertionPrice != null && (
                      <span className="rounded-md border border-border bg-white px-2 py-0.5 font-medium text-fg">
                        LI: ₹{item.linkInsertionPrice}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-t border-border pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-right">
                  <p className="text-xl font-extrabold text-primary">
                    ₹{item.price ?? 0}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-gray-500 sm:justify-end">
                    <Clock className="h-3 w-3" />
                    <span>up to {item.turnaroundDays ?? 3} days</span>
                  </p>
                </div>
                {seller.responseTime && (
                  <span className="rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600">
                    {seller.responseTime}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OtherSellersList;

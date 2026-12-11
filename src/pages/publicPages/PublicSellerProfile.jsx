import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  User,
  Mail,
  Globe,
  MapPin,
  Search,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShoppingCart,
} from "lucide-react";
import { getPublicSellerProfile } from "../../services/websiteService";
import { addToCart } from "../../services/cartService";
import { useToast } from "../../hooks/useToast";

const PublicSellerProfile = () => {
  const { slug } = useParams();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getPublicSellerProfile(slug)
      .then((res) => {
        if (!active) return;
        setData(res?.data || res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load seller profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleAddToCart = async (websiteId, domain) => {
    if (!websiteId) return;
    setAddingId(websiteId);
    try {
      const res = await addToCart({ websiteId });
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(res?.message || `${domain} added to cart!`);
    } catch (err) {
      toast.error(err.message || "Could not add to cart.");
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FB]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data?.seller) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F5F7FB] px-4 text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-rose-500" />
        <h1 className="text-lg font-bold text-fg">Seller Profile Not Found</h1>
        <p className="mt-1 text-xs text-gray-500">{error || "Unable to load seller details."}</p>
        <Link
          to="/marketplace"
          className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const { seller, stats = {}, websites = [] } = data;
  const locationText = [seller.city, seller.country].filter(Boolean).join(", ");
  const socials = seller.socialProfiles || {};
  const socialLinks = [
    { key: "linkedin", label: "LinkedIn", url: socials.linkedin },
    { key: "twitter", label: "Twitter", url: socials.twitter },
    { key: "facebook", label: "Facebook", url: socials.facebook },
    { key: "instagram", label: "Instagram", url: socials.instagram },
    { key: "youtube", label: "YouTube", url: socials.youtube },
  ].filter((s) => Boolean(s.url));

  const filteredWebsites = websites.filter((w) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      w.domain?.toLowerCase().includes(q) ||
      w.country?.toLowerCase().includes(q) ||
      (Array.isArray(w.categories) &&
        w.categories.some((c) => c.category?.toLowerCase().includes(q)))
    );
  });

  return (
    <main className="min-h-screen bg-[#F5F7FB] pb-16 font-sans text-[#172033]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B]">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/marketplace" className="hover:text-primary">Marketplace</Link>
          <span>/</span>
          <span>Sellers</span>
          <span>/</span>
          <span className="font-medium text-fg">@{seller.slug || seller.name}</span>
        </nav>

        {/* Top Seller Profile Card */}
        <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="h-3 bg-linear-to-r from-primary via-sky-500 to-indigo-500" />
          <div className="p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left: Avatar + Bio */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start lg:col-span-6">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[#E2E8F0] bg-primary/10 ring-4 ring-primary/10 shadow-xs flex items-center justify-center">
                {seller.avatar ? (
                  <img
                    src={seller.avatar}
                    alt={seller.name || "Seller"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-primary" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-fg">{seller.name || "Seller"}</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Seller
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                  {seller.slug && <span>@{seller.slug}</span>}
                  {seller.companyName && <span>{seller.companyName}</span>}
                  {locationText && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {locationText}
                    </span>
                  )}
                </div>

                {seller.tagline && (
                  <p className="mt-2 text-xs font-semibold text-fg">{seller.tagline}</p>
                )}
                {seller.bio && (
                  <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{seller.bio}</p>
                )}

                <p className="mt-2 text-xs text-gray-500">
                  {seller.experienceYears > 0 ? `${seller.experienceYears}+ years experience · ` : ""}
                  Average response time: <span className="font-semibold text-fg">{seller.responseTime || "Within 24 hours"}</span>
                </p>

                {Array.isArray(seller.specializations) && seller.specializations.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {seller.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-lg bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Middle: Contact & Socials */}
            <div className="space-y-2.5 text-xs text-gray-600 lg:col-span-3">
              {seller.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-gray-400" />
                  <span className="truncate">{seller.email}</span>
                </div>
              )}
              {seller.websiteUrl && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 shrink-0 text-gray-400" />
                  <a
                    href={seller.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-primary hover:underline"
                  >
                    {seller.websiteUrl}
                  </a>
                </div>
              )}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {socialLinks.map((s) => (
                    <a
                      key={s.key}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 text-[11px] font-semibold text-fg hover:border-primary hover:text-primary"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Stats Box */}
            <div className="rounded-xl border border-[#E2E8F0] bg-linear-to-br from-slate-50 to-white p-4 text-xs space-y-2.5 shadow-2xs lg:col-span-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Total Listed Sites</span>
                <span className="font-bold text-fg">{stats.totalWebsites ?? websites.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Total Deals</span>
                <span className="font-bold text-fg">{stats.totalDeals ?? 0}</span>
              </div>
              {seller.memberSince && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Member Since</span>
                  <span className="font-bold text-fg">
                    {new Date(seller.memberSince).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-primary shadow-2xs">
              All Listed Websites ({filteredWebsites.length})
            </span>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search listed websites..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Websites List */}
        <div className="space-y-4">
          {filteredWebsites.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-xs text-gray-500">
              No listed websites found for this seller.
            </div>
          ) : (
            filteredWebsites.map((item) => {
              const id = item.websiteId || item._id;
              const categoryNames = Array.isArray(item.categories)
                ? item.categories.flatMap((c) => [c.category, ...(c.subCategories || [])]).filter(Boolean)
                : [];

              return (
                <div
                  key={item._id || id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md lg:flex-row lg:items-center"
                >
                  {/* Left: Domain + Country + Categories */}
                  <div className="min-w-0 lg:w-1/4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`}
                        alt=""
                        className="h-5 w-5 rounded"
                      />
                      <Link
                        to={`/website/${item.slug || item.domain}`}
                        className="truncate text-sm font-bold text-fg hover:text-primary"
                      >
                        {item.domain}
                      </Link>
                    </div>
                    {item.country && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <MapPin className="h-3 w-3" />
                        <span>{item.country}</span>
                      </p>
                    )}
                    {categoryNames.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {categoryNames.slice(0, 4).map((cat) => (
                          <span
                            key={cat}
                            className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-600"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Middle: Metrics */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] lg:flex-1 lg:justify-center">
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      DR: {item.ahrefsDR ?? "—"}/100
                    </span>
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      DA: {item.mozDA ?? "—"}/100
                    </span>
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      AS: {item.semrushAS ?? "—"}/100
                    </span>
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      Traffic (Ahrefs): {item.ahrefsTraffic || item.monthlyTraffic || "—"}
                    </span>
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      Turnaround: {item.turnaroundDays ?? 3} days
                    </span>
                    <span className="rounded-lg border border-[#E2E8F0] bg-gray-50 px-2.5 py-1 font-medium text-fg">
                      Link Type: {item.linkType || "DoFollow"}
                    </span>
                  </div>

                  {/* Right: Price + Actions */}
                  <div className="flex shrink-0 flex-col items-start gap-2 border-t border-[#E2E8F0] pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-lg font-extrabold text-fg">
                        ₹{item.price ?? 0}{" "}
                        <span className="text-xs font-normal text-gray-500">/ placement</span>
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {item.maxLinksAllowed ?? 2} Links Allowed · CW: ₹{item.contentWritingPrice ?? 0}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/website/${item.slug}`}
                        className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                      >
                        View Details
                      </Link>
                      <button
                        type="button"
                        disabled={addingId === id}
                        onClick={() => handleAddToCart(id, item.domain)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-fg transition hover:bg-gray-50 disabled:opacity-60 cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
};

export default PublicSellerProfile;

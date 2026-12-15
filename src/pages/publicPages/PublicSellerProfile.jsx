import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Search,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShoppingCart,
  Clock,
  Link2,
  TrendingUp,
  SlidersHorizontal,
  FolderOpen,
  BadgeCheck,
  Star,
  User,
} from "lucide-react";
import { getPublicSellerProfile } from "../../services/websiteService";
import { addToCart } from "../../services/cartService";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";

// TODO: replace with API data when admin review/rating feature is added
const SELLER_META_FALLBACK = {
  rating: 4.9,
  reviewCount: 124,
  responseTime: "< 2 hours",
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
};

const formatRelativeJoined = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  const diffDays = Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)));
  if (diffDays < 30) return `${diffDays || 1} Days Ago`;
  const months = Math.floor(diffDays / 30);
  if (months < 12) return `${months} ${months === 1 ? "Month" : "Months"} Ago`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "Year" : "Years"} Ago`;
};

const PublicSellerProfile = () => {
  const { slug } = useParams();
  const toast = useToast();
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [addingId, setAddingId] = useState(null);
  const [addedIds, setAddedIds] = useState({});

  const [activeTab, setActiveTab] = useState("websites");
  const [activeChip, setActiveChip] = useState("All");
  const [sortBy, setSortBy] = useState("best");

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

  const handleAddToCart = async (item) => {
    const websiteId = item.websiteId || item._id || item.id;
    const listingId =
      item.listingId ??
      (item.websiteId && item._id && item.websiteId !== item._id ? item._id : null);
    const id = item._id || item.id || websiteId;
    if (!websiteId) return;
    setAddingId(id);
    try {
      const res = await addToCart({
        websiteId,
        listingId,
        sellerId: item.seller?._id ?? item.sellerId ?? seller?._id ?? null,
      });
      setAddedIds((prev) => ({ ...prev, [id]: true }));
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(res?.message || `${item.domain || "Website"} added to cart!`);
    } catch (err) {
      toast.error(err.message || "Could not add to cart.");
    } finally {
      setAddingId(null);
    }
  };

  const websites = data?.websites || [];

  const filteredWebsites = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = websites.filter((w) => {
      if (q) {
        const matchesQ =
          w.domain?.toLowerCase().includes(q) ||
          w.country?.toLowerCase().includes(q) ||
          String(w.ahrefsDR ?? "").includes(q) ||
          String(w.ahrefsTraffic || w.monthlyTraffic || "").toLowerCase().includes(q) ||
          (Array.isArray(w.categories) &&
            w.categories.some((c) => c.category?.toLowerCase().includes(q)));
        if (!matchesQ) return false;
      }
      if (activeChip === "DR 50+") return (w.ahrefsDR ?? 0) >= 50;
      if (activeChip === "High Traffic") {
        const t = String(w.ahrefsTraffic || w.monthlyTraffic || "");
        return /[mk]/i.test(t) || Number(t.replace(/[^\d.]/g, "")) >= 10000;
      }
      if (activeChip === "DoFollow Only") {
        return (w.linkType || "DoFollow").toLowerCase() === "dofollow";
      }
      if (activeChip === "Tech & Business") {
        return (
          Array.isArray(w.categories) &&
          w.categories.some((c) => /tech|business|saas|software/i.test(c.category || ""))
        );
      }
      return true;
    });

    if (sortBy === "price_asc") {
      list = [...list].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sortBy === "price_desc") {
      list = [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else if (sortBy === "dr_desc") {
      list = [...list].sort((a, b) => (b.ahrefsDR ?? 0) - (a.ahrefsDR ?? 0));
    }
    return list;
  }, [websites, searchTerm, activeChip, sortBy]);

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
        <p className="mt-1 text-xs text-gray-700">{error || "Unable to load seller details."}</p>
        <Link
          to="/marketplace"
          className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const { seller, stats = {} } = data;
  const locationText = [seller.city, seller.country].filter(Boolean).join(", ");
  const rating = seller.rating ?? SELLER_META_FALLBACK.rating;
  const reviewCount = seller.reviewCount ?? SELLER_META_FALLBACK.reviewCount;
  const responseTime = seller.responseTime || SELLER_META_FALLBACK.responseTime;
  const chips = ["All", "DR 50+", "High Traffic", "DoFollow Only", "Tech & Business"];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F5F7FB] pb-16 font-sans text-[#172033]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#334155]">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>&gt;</span>
          <Link to="/marketplace" className="hover:text-primary">Marketplace</Link>
          <span>&gt;</span>
          <span>Verified Sellers</span>
          <span>&gt;</span>
          <span className="font-semibold text-fg">{seller.name || seller.slug}</span>
        </nav>

        {/* PART 1: UPPER SECTION */}
        <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="h-24 bg-linear-to-r from-[#0F2C6B] via-[#1B4DB3] to-[#2563EB] sm:h-28" />

          <div className="px-5 pb-6 sm:px-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Info */}
              <div className="lg:col-span-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="-mt-12 relative h-24 w-24 shrink-0">
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-primary/10 text-xl font-bold text-primary shadow-md">
                      {seller.avatar ? (
                        <img
                          src={seller.avatar}
                          alt={seller.name || "Seller"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-10 w-10 text-primary" />
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-white ring-2 ring-white"
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="min-w-0 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-extrabold tracking-tight text-fg">
                        {seller.name || "Seller"}
                      </h1>
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified Seller
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-gray-700">
                      {locationText && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gray-600" />
                          {locationText}
                        </span>
                      )}
                      {seller.memberSince && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-gray-600" />
                          Joined: {formatRelativeJoined(seller.memberSince)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {seller.tagline && (
                  <p className="mt-4 text-sm font-bold text-fg">{seller.tagline}</p>
                )}
                {seller.bio && (
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-gray-600">
                    {seller.bio}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    <span>
                      {rating} ({reviewCount} reviews)
                    </span>
                  </span> */}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Response Time: {responseTime}</span>
                  </span>
                </div>
              </div>

              {/* Right: Seller Overview Card */}
              <div className="lg:col-span-5 lg:mt-4">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                  <h2 className="text-xs font-bold text-fg">Seller Overview</h2>
                  <div className="mt-3 grid grid-cols-1 gap-3 divide-y divide-[#E2E8F0] sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-y-0">
                    <div className="pb-2 sm:pb-0 sm:pr-3">
                      <FolderOpen className="mb-1.5 h-4 w-4 text-primary" />
                      <p className="text-lg font-extrabold text-fg">
                        {stats.totalWebsites ?? websites.length}
                      </p>
                      <p className="text-[11px] text-gray-700">Total Listed</p>
                    </div>
                    <div className="py-2 sm:py-0 sm:px-3">
                      <CheckCircle2 className="mb-1.5 h-4 w-4 text-emerald-600" />
                      <p className="text-lg font-extrabold text-fg">
                        {stats.totalDeals ?? 0}
                      </p>
                      <p className="text-[11px] text-gray-700">Order Delivered</p>
                    </div>
                    <div className="pt-2 sm:pt-0 sm:pl-3">
                      <Calendar className="mb-1.5 h-4 w-4 text-violet-600" />
                      <p className="text-sm font-extrabold text-fg">
                        {seller.memberSince
                          ? new Date(seller.memberSince).toLocaleDateString()
                          : "—"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-700">Joined</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PART 2: LOWER SECTION */}
        <section className="space-y-4">
          {/* Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto border-b border-[#E2E8F0] no-scrollbar">
            {[
              { id: "websites", label: "Listed Websites", count: websites.length },
              { id: "reviews", label: "Client Reviews", count: 0 },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 py-3 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-700 hover:text-fg"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isActive ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === "websites" ? (
            <>
              {/* Toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative w-full lg:max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={`Search ${websites.length} listed domains by niche, DR, traffic...`}
                      className="w-full rounded-xl border border-[#E2E8F0] bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 self-end lg:self-auto">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-fg focus:border-primary focus:outline-none"
                    >
                      <option value="best">Best Selling</option>
                      <option value="dr_desc">Highest DR</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>
                  </div>
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                  {chips.map((chip) => {
                    const active = activeChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setActiveChip(chip)}
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "border-primary bg-primary text-white"
                            : "border-[#E2E8F0] bg-gray-50 text-gray-600 hover:border-primary/40 hover:text-fg"
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Website Rows */}
              <div className="space-y-3.5">
                {filteredWebsites.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-xs text-gray-700">
                    No listed websites match your filter.
                  </div>
                ) : (
                  filteredWebsites.map((item) => {
                    const id = item.websiteId || item._id;
                    const firstLetter = (item.domain || "W").charAt(0).toUpperCase();
                    const primaryCat =
                      Array.isArray(item.categories) && item.categories[0]?.category
                        ? item.categories[0].category
                        : "General";
                    const dr = item.ahrefsDR;
                    const da = item.mozDA;
                    const asScore = item.semrushAS;
                    const traffic = item.ahrefsTraffic || item.monthlyTraffic || "—";
                    const hasPrice = item.price !== null && item.price !== undefined && item.price !== "";

                    return (
                      <div
                        key={item._id || id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition hover:border-primary/40 hover:shadow-md lg:flex-row lg:items-center sm:p-5"
                      >
                        {/* Left */}
                        <div className="flex items-start gap-3.5 min-w-0 lg:w-1/4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-gray-50 text-sm font-bold text-primary">
                            <img
                              src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                if (e.currentTarget.nextSibling) {
                                  e.currentTarget.nextSibling.style.display = "inline";
                                }
                              }}
                              className="h-6 w-6 rounded"
                            />
                            <span style={{ display: "none" }}>{firstLetter}</span>
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/website/${item.slug || item.domain}`}
                              className="block truncate text-sm font-bold text-fg hover:text-primary"
                            >
                              {item.domain}
                            </Link>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              {item.country && (
                                <span className="rounded-md border border-[#E2E8F0] bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                  {item.country}
                                </span>
                              )}
                              <span className="rounded-md border border-[#E2E8F0] bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                {primaryCat}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Middle Metrics */}
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-1 lg:items-center lg:justify-center lg:gap-4">
                          {[
                            { label: "DR", val: dr, pill: "bg-violet-50 text-violet-700 border-violet-200", bar: "bg-violet-500" },
                            { label: "DA", val: da, pill: "bg-cyan-50 text-cyan-700 border-cyan-200", bar: "bg-cyan-500" },
                            { label: "AS", val: asScore, pill: "bg-orange-50 text-orange-700 border-orange-200", bar: "bg-orange-500" },
                          ].map((m) => {
                            const hasVal = m.val !== null && m.val !== undefined && Number(m.val) > 0;
                            return (
                              <div key={m.label} className="min-w-[82px]">
                                <div className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${m.pill}`}>
                                  <span>{m.label}:</span>
                                  <span>{hasVal ? `${m.val}/100` : "N/A"}</span>
                                </div>
                                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-gray-200">
                                  <div
                                    className={`h-full rounded-full ${m.bar}`}
                                    style={{ width: `${hasVal ? Math.min(100, Number(m.val)) : 0}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}

                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                            <span>{traffic}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-gray-600" />
                            <span>{item.turnaroundDays ?? 3} Days</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                            <Link2 className="h-3.5 w-3.5 shrink-0 text-gray-600" />
                            <span>{item.linkType || "DoFollow"}</span>
                          </div>
                        </div>

                        {/* Right Price & Actions */}
                        <div className="flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                          <div className="lg:text-right">
                            <p className="text-lg font-extrabold text-fg">
                              {hasPrice ? (
                                <>
                                  ₹{item.price}{" "}
                                  <span className="text-xs font-normal text-gray-700">/ placement</span>
                                </>
                              ) : (
                                "On request"
                              )}
                            </p>
                            <p className="text-[11px] text-gray-700">
                              {item.maxLinksAllowed ?? 2} Links •{" "}
                              {Number(item.contentWritingPrice || 0) === 0
                                ? "Free Content Writing"
                                : `CW: ₹${item.contentWritingPrice}`}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2 sm:flex-row">
                            <Link
                              to={`/website/${item.slug || item.domain}`}
                              className="flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-fg transition hover:bg-gray-50"
                            >
                              View Details
                            </Link>
                            {isBuyer && (
                              <button
                                type="button"
                                disabled={addingId === id}
                                onClick={() => handleAddToCart(item)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                <span>{addedIds[id] ? "Added" : "Add to Cart"}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : activeTab === "reviews" ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-xs text-gray-700">
              Reviews will appear here soon.
            </div>
          ) : activeTab === "inhouse" ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-xs text-gray-700">
              In-house sites will appear here soon.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-xs text-gray-600 space-y-2">
              <h3 className="text-sm font-bold text-fg">About {seller.name}</h3>
              <p>{seller.bio || "No additional bio provided."}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default PublicSellerProfile;

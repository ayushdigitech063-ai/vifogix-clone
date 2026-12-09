import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  toggleWishlist,
  removeFromWishlist,
  getMyWishlistedIds,
} from "../../services/wishlistService";
import { useToast } from "../../hooks/useToast";

const DetailHero = ({ site }) => {
  const toast = useToast();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const websiteId = site._id || site.id;

  useEffect(() => {
    if (!websiteId) return;
    let active = true;
    getMyWishlistedIds()
      .then((res) => {
        if (!active) return;
        const rawList = Array.isArray(res)
          ? res
          : res?.data?.websiteIds ||
            res?.data?.ids ||
            res?.data?.wishlist ||
            res?.websiteIds ||
            res?.data ||
            [];
        if (Array.isArray(rawList)) {
          const ids = rawList
            .map((item) =>
              typeof item === "string"
                ? item
                : item?._id || item?.websiteId || item?.id
            )
            .filter(Boolean)
            .map(String);
          setSaved(ids.includes(String(websiteId)));
        }
      })
      .catch(() => {
        // Ignore if user is not authenticated
      });
    return () => {
      active = false;
    };
  }, [websiteId]);

  const handleToggleWishlist = async () => {
    if (!websiteId) {
      toast.error("Website ID is missing.");
      return;
    }
    setSaving(true);
    try {
      if (saved) {
        const res = await removeFromWishlist(websiteId);
        setSaved(false);
        toast.success(res?.message || "Removed from wishlist.");
      } else {
        const res = await toggleWishlist(websiteId);
        const nextState = res?.data?.isWishlisted ?? true;
        setSaved(Boolean(nextState));
        toast.success(res?.message || (nextState ? "Added to wishlist!" : "Removed from wishlist."));
      }
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    } finally {
      setSaving(false);
    }
  };

  const categories = site.categories || (site.category ? [site.category] : ["General"]);
  const domain = site.domain || "";
  const firstLetter = domain.charAt(0).toUpperCase() || "W";

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${domain} - Guest Post Details`,
          url,
        });
        return;
      } catch (err) {
        // user cancelled or share failed, fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  return (
    <section className="border-b border-[#E2E8F0] bg-white py-6 text-[#172033] sm:py-8">
      <div className="mx-auto max-w-7xl px-4">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-1.5 text-xs text-[#64748B] md:text-sm"
        >
          <Link to="/" className="transition-colors hover:text-[#2056B5]">
            Home
          </Link>
          <span>/</span>
          <Link to="/marketplace" className="transition-colors hover:text-[#2056B5]">
            Marketplace
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-[#172033]">{domain}</span>
        </nav>

        {/* Header main row */}
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          {/* Left info */}
          <div className="flex items-start gap-3.5 sm:gap-4 md:items-center md:gap-5">
            {/* Favicon tile with first-letter fallback */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F5F7FB] p-2 shadow-xs sm:h-14 sm:w-14 sm:rounded-2xl">
              {!imgFailed ? (
                <img
                  src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
                  alt={`${domain} icon`}
                  className="h-8 w-8 object-contain sm:h-9 sm:w-9"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <span className="text-xl font-black text-[#2056B5] sm:text-2xl">{firstLetter}</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="break-all text-xl font-bold tracking-tight text-[#111D38] sm:break-normal sm:text-2xl md:text-3xl">
                  {domain}
                </h1>
                {site.country && (
                  <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F5F7FB] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                    {site.country}
                  </span>
                )}
              </div>

              {/* Category chips */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-[#EAF1FF] px-3 py-0.5 text-xs font-semibold text-[#2056B5]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right action buttons (Save & Share) */}
          <div className="flex items-center gap-2.5 self-start md:self-center">
            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={saving}
              aria-label={saved ? "Remove from saved" : "Save website"}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                saved
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F5F7FB]"
              }`}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill={saved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
              <span>{saved ? "Saved" : "Save"}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share website"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] transition hover:bg-[#F5F7FB] cursor-pointer"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Share</span>
              </button>

              {copied && (
                <div
                  role="status"
                  className="absolute right-0 top-full mt-2 rounded-lg border border-[#E2E8F0] bg-[#111D38] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg"
                >
                  Link copied!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DetailHero;


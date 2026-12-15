import { useState, useEffect } from "react";
import { BadgeCheck, Star, CalendarDays, Heart, Share2, MapPin } from "lucide-react";
import {
  toggleWishlist,
  removeFromWishlist,
  getMyWishlistedIds,
} from "../../services/wishlistService";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";
const SITE_META_FALLBACK = { rating: 4.9, reviewCount: 124 };
const DetailHero = ({ site }) => {
  const toast = useToast();
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  const websiteId = site._id || site.id;

  useEffect(() => {
    if (!websiteId || !isBuyer) return;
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

  const categoryGroups = Array.isArray(site.categories) && site.categories.length > 0
    ? site.categories.map((item) =>
        typeof item === "string"
          ? { category: item, subCategories: [] }
          : {
              category: item?.category || "",
              subCategories: Array.isArray(item?.subCategories) ? item.subCategories : [],
            }
      ).filter((g) => g.category)
    : site.category
    ? [
        {
          category: site.category,
          subCategories: Array.isArray(site.subCategories) ? site.subCategories : [],
        },
      ]
    : [{ category: "General", subCategories: [] }];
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

  const description = site.description || "";


   return (
    <section className="relative overflow-hidden rounded-3xl border border-[#DCE7FB] bg-linear-to-br from-[#E6EFFF] via-white to-[#D9E7FF] p-5 shadow-[0_10px_40px_-15px_rgba(32,86,181,0.35)] sm:p-7">
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#2056B5]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-sky-300/20 blur-3xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Logo with verified badge */}
        <div className="relative shrink-0">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-white p-2 shadow-lg sm:h-24 sm:w-24">
            {!imgFailed ? (
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
                alt={`${domain} icon`}
                className="h-full w-full object-contain"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <span className="text-3xl font-black text-[#2056B5]">{firstLetter}</span>
            )}
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#2056B5] text-white shadow">
            <BadgeCheck className="h-4 w-4" />
          </span>
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-all text-2xl font-extrabold tracking-tight text-[#0F1B3D] sm:break-normal sm:text-3xl">
              {domain}
            </h1>
            {site.country && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE7FB] bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#1E293B]">
                <MapPin className="h-3 w-3 text-[#2056B5]" />
                {site.country}
              </span>
            )}
            {site.seller && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2056B5]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2056B5]">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified Seller
              </span>
            )}
          </div>

          {description && (
            <div className="mt-2 max-w-2xl">
              <p
                className={`text-sm leading-relaxed text-[#1E293B] ${
                  showFullDesc ? "" : "line-clamp-2"
                }`}
              >
                {description}
              </p>
              {description.length > 120 && (
                <button
                  type="button"
                  onClick={() => setShowFullDesc((prev) => !prev)}
                  className="mt-1 cursor-pointer text-xs font-bold text-[#2056B5] hover:underline"
                >
                  {showFullDesc ? "View less" : "View more"}
                </button>
              )}
            </div>
          )}

          {/* Category & Subcategory chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {categoryGroups.map((group) => (
              <div key={group.category} className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-semibold text-[#2056B5] ring-1 ring-[#DCE7FB]">
                  {group.category}
                </span>
                {group.subCategories.map((sub) => (
                  <span
                    key={`${group.category}-${sub}`}
                    className="rounded-full bg-[#2056B5]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#334155] ring-1 ring-[#DCE7FB]"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            ))}
          </div>

          {/* Meta chips + actions */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {/* <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-[#172033] ring-1 ring-amber-200">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {rating}
              <span className="font-medium text-[#334155]">({reviewCount} reviews)</span>
            </span> */}

            {/* {site.domainAge && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#1E293B] ring-1 ring-[#DCE7FB]">
                <CalendarDays className="h-3.5 w-3.5 text-[#2056B5]" />
                {site.domainAge}
              </span>
            )} */}

            <div className="ml-auto flex items-center gap-2">
              {isBuyer && (
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  disabled={saving}
                  aria-label={saved ? "Remove from saved" : "Save website"}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                    saved
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-[#DCE7FB] bg-white text-[#172033] hover:bg-[#F5F8FF]"
                  }`}
                >
                  <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
                  <span>{saved ? "Saved" : "Save"}</span>
                </button>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share website"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DCE7FB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172033] transition hover:bg-[#F5F8FF]"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
                {copied && (
                  <div
                    role="status"
                    className="absolute right-0 top-full z-10 mt-2 rounded-lg bg-[#111D38] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg"
                  >
                    Link copied!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DetailHero;


import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Gauge, ShieldCheck, Sparkles, CheckCircle2, ChevronLeft, ChevronRight, Pause, Play, Heart } from "lucide-react";
import { getPublicInhouseWebsites } from "../../services/websiteService";
import {
  toggleWishlist,
  removeFromWishlist,
  getMyWishlistedIds,
} from "../../services/wishlistService";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const  LightHouseWebsites = () => {
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const toast = useToast();
  const [portfolioSites, setPortfolioSites] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState({});
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    if (!isBuyer) return;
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
          const map = {};
          rawList.forEach((item) => {
            const id =
              typeof item === "string"
                ? item
                : item?._id || item?.websiteId || item?.id;
            if (id) map[String(id)] = true;
          });
          setWishlistedIds(map);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isBuyer]);

  const handleToggleWishlist = async (site) => {
    const websiteId = site.id || site._id;
    if (!websiteId) return;
    setTogglingId(websiteId);
    try {
      const isSaved = Boolean(wishlistedIds[String(websiteId)]);
      if (isSaved) {
        await removeFromWishlist(websiteId);
        setWishlistedIds((prev) => ({ ...prev, [String(websiteId)]: false }));
        toast.info("Removed from wishlist.");
      } else {
        await toggleWishlist(websiteId);
        setWishlistedIds((prev) => ({ ...prev, [String(websiteId)]: true }));
        toast.success("Added to wishlist!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update wishlist.");
    } finally {
      setTogglingId(null);
    }
  };
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [visibleItems, setVisibleItems] = useState(3);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    let active = true;

    const fetchPortfolio = async () => {
      try {
        const res = await getPublicInhouseWebsites({ showOnLandingPage: true });
        if (!active) return;
        const rawData = res?.data;
        const list = Array.isArray(rawData)
          ? rawData
          : rawData?.projects ||
            rawData?.portfolios ||
            rawData?.portfolio ||
            rawData?.portfolioList ||
            rawData?.websites ||
            rawData?.items ||
            rawData?.docs ||
            rawData?.results ||
            (rawData && typeof rawData === "object"
              ? Object.values(rawData).find((v) => Array.isArray(v))
              : null) ||
            (Array.isArray(res) ? res : []);

        if (Array.isArray(list)) {
          const mapped = [...list]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((item, idx) => ({
              id: item._id || item.id || idx,
              slug: item.slug || item._id || item.id || "",
              title: item.title || item.domain || "In-House Website",
              domain: item.domain || item.displayDomain || item.domainUrl || "",
              url: item.domain ? `https://${item.domain}` : item.domainUrl || "#",
              description: item.description || "",
              category: item.category || "General",
              subCategory: item.subCategory || null,
              image: item.thumbnail || "",
              inhouse: {
                DA: item.mozDA ?? item.inhouse?.DA ?? "—",
                DR: item.ahrefsDR ?? item.inhouse?.DR ?? "—",
                AS: item.semrushAS ?? item.inhouse?.AS ?? "—",
              },
            }));
          setPortfolioSites(mapped);
          setCurrentIndex(0);
        }
      } catch {
        console.error("Failed to fetch portfolio websites.");
        if (active) setPortfolioSites([]);
      }
    };

    fetchPortfolio();
    return () => {
      active = false;
    };
  }, []);

  // Responsive items count per view
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setVisibleItems(1);
      } else if (window.innerWidth < 1024) {
        setVisibleItems(2);
      } else {
        setVisibleItems(3);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, portfolioSites.length - visibleItems);

  // Auto sliding timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3500);

    return () => clearInterval(interval);
  }, [isPlaying, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current - touchEndX.current > 60) {
      handleNext();
    }
    if (touchStartX.current - touchEndX.current < -60) {
      handlePrev();
    }
  };

  return (
    <section className="py-16 md:py-24 bg-cream/50 relative overflow-hidden border-b border-border">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-accent-yellow/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="mb-10 flex flex-col items-center gap-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-wide uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Verified Portfolio Performance
            </div>
            <h2 className="mb-3">
              High-Performance Websites Engineered by Us
            </h2>
            <p className="text-muted text-base">
              Every platform we build is optimized to achieve near-perfect Google Lighthouse scores across performance, accessibility, best practices, and SEO.
            </p>
          </div>

          {/* Slider Controls */}
          <div className="flex items-center gap-3 self-end">
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                className="p-2.5 rounded-full border border-border bg-white text-muted hover:text-fg hover:border-primary/40 hover:bg-cream transition-colors shadow-xs"
                title="Previous website"
                aria-label="Previous website"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="p-2.5 rounded-full border border-border bg-white text-muted hover:text-fg hover:border-primary/40 hover:bg-cream transition-colors shadow-xs"
                title="Next website"
                aria-label="Next website"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Viewport */}
        <div
          className="relative overflow-hidden"
          onMouseEnter={() => setIsPlaying(false)}
          onMouseLeave={() => setIsPlaying(true)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${(currentIndex * 100) / visibleItems}%)`,
            }}
          >
            {portfolioSites.map((site) => (
              <div
                key={site.id}
                className="flex-shrink-0 px-3 flex"
                style={{
                  width: `${100 / visibleItems}%`,
                }}
              >
                <div className="group w-full bg-white rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  {/* Thumbnail Preview with Score Badge */}
                  <div className="relative h-48 w-full overflow-hidden bg-muted/10">
                    <img
                      src={site.image}
                      alt={site.title}
                      title={site.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                    {isBuyer && (
                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(site)}
                        disabled={togglingId === site.id}
                        aria-label={wishlistedIds[String(site.id)] ? "Remove from wishlist" : "Add to wishlist"}
                        className="absolute left-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm backdrop-blur-sm transition hover:text-rose-600 disabled:opacity-50"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            wishlistedIds[String(site.id)] ? "fill-rose-600 text-rose-600" : ""
                          }`}
                        />
                      </button>
                    )}

                    {/* Overall Score Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-emerald-600/95 backdrop-blur-md text-white font-bold px-3 py-1.5 rounded-full shadow-lg border border-emerald-400/30 text-xs">
                      <Gauge className="w-3.5 h-3.5" />
                      <span>{site.category}</span>
                    </div>

                    {/* Category Pill */}
                    {/* <div className="absolute bottom-3 left-3">
                      <span className="text-xs font-medium text-white/90 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/20">
                        {site.category}
                      </span>
                    </div> */}
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3
                        className="min-w-0 truncate text-lg font-bold text-fg group-hover:text-primary transition-colors cursor-pointer"
                        title={site.domain}
                      >
                        <Link
                          to={`/website/${site.slug}`}
                          className="hover:underline"
                        >
                          {site.domain}
                        </Link>
                      </h3>
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 text-muted hover:text-primary p-1 transition-colors"
                        title={`Visit ${site.domain}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>

                    <p className="text-sm font-mono text-primary font-medium mb-3">
                      {site.title}
                    </p>

                    <p className="text-xs sm:text-sm text-muted line-clamp-2 mb-4 leading-relaxed">
                      {site.description}
                    </p>

                    {/* In-House Metric Breakdown Pills (DA / PA / SS) */}
                    <div className="grid grid-cols-3 gap-2 mb-4 pt-3 border-t border-border/60">
                      <div className="flex flex-col items-center p-1.5 rounded-lg bg-emerald-50/70 border border-emerald-100">
                        <span className="text-[10px] text-emerald-800 font-medium">DA</span>
                        <span className="text-xs font-bold text-emerald-700">{site.inhouse.DA}</span>
                      </div>
                      <div className="flex flex-col items-center p-1.5 rounded-lg bg-emerald-50/70 border border-emerald-100">
                        <span className="text-[10px] text-emerald-800 font-medium">DR</span>
                        <span className="text-xs font-bold text-emerald-700">{site.inhouse.DR}</span>
                      </div>
                      <div className="flex flex-col items-center p-1.5 rounded-lg bg-emerald-50/70 border border-emerald-100">
                        <span className="text-[10px] text-emerald-800 font-medium">AS</span>
                        <span className="text-xs font-bold text-emerald-700">{site.inhouse.AS}</span>
                      </div>
                    </div>

                    {site.subCategory && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <span className="text-[11px] font-medium text-fg/70 bg-gray-100 px-2 py-0.5 rounded-md">
                          {site.subCategory}
                        </span>
                      </div>
                    )}

                    <Link
                      to={`/website/${site.slug || site.domain}`}
                      className="flex h-9 w-full items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      Buy Now
                    </Link>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 sm:px-6 py-3 bg-gray-50/80 border-t border-border flex items-center justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Core Web Vitals Passed
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-fg">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Verified
                  </span>
                </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Indicator Dots */}
        <div className="flex justify-center items-center gap-2 mt-8">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentIndex === idx
                  ? "w-8 bg-primary"
                  : "w-2 bg-border hover:bg-primary/40"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default LightHouseWebsites;

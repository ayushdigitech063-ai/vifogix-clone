import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Gauge, ShieldCheck, Loader2, Heart } from "lucide-react";
import { getPublicInhouseWebsites } from "../../services/websiteService";
import {
  toggleWishlist,
  removeFromWishlist,
  getMyWishlistedIds,
} from "../../services/wishlistService";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import BannerHeading from "../../components/sheared/BannerHeading";

const InHouseSites = () => {
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const toast = useToast();
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    let active = true;
    const fetchSites = async () => {
      try {
        const res = await getPublicInhouseWebsites();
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
              category: item.categories?.[0]?.category || item.category || "General",
              subCategory: item.categories?.[0]?.subCategories?.[0] || item.subCategory || null,
              image: item.thumbnail || "",
              inhouse: {
                DA: item.mozDA ?? item.inhouse?.DA ?? "—",
                PA: item.ahrefsDR ?? item.inhouse?.PA ?? "—",
                SS: item.semrushAS ?? item.inhouse?.SS ?? "—",
              },
            }));
          setSites(mapped);
        }
      } catch {
        if (active) setSites([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSites();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-[70vh] bg-cream font-sans">
      {/* Hero Banner */}
      <section className="relative flex min-h-[380px] items-center overflow-hidden border-b border-border bg-gradient-to-r from-navy-800 via-navy-900 to-navy-950 text-white sm:min-h-[420px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-yellow/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-14 text-center md:py-20">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-accent-yellow">
            In-House Network
          </span>
          <BannerHeading
            tone="dark"
            as="h1"
            align="center"
            centerOnMobile={true}
            maxWidth="2xl"
            className="mx-auto mt-4"
            title={
              <>
                In-House <span className="text-accent-yellow">Verified Sites</span>
              </>
            }
            titleClassName="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
            description="Explore our verified in-house publications with high authority metrics and fast editorial turnaround."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-xs font-medium text-gray-500">Loading in-house sites...</span>
          </div>
        ) : sites.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-white p-12 text-center">
            <p className="text-sm font-medium text-gray-500">No in-house sites available right now.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <div
                key={site.id}
                className="group overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-44 w-full overflow-hidden bg-gray-100">
                  {site.image ? (
                    <img
                      src={site.image}
                      alt={site.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No Preview
                    </div>
                  )}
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
                  <div className="absolute right-3 top-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <Gauge className="h-3 w-3" />
                      {site.category}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3
                      className="min-w-0 truncate text-lg font-bold text-fg transition-colors group-hover:text-primary"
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
                      className="shrink-0 p-1 text-gray-400 transition-colors hover:text-primary"
                      title={`Visit ${site.domain}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>

                  <p className="mb-3 font-mono text-xs font-medium text-primary">{site.title}</p>

                  <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                    {site.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">DA</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.DA}</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">DR</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.PA}</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">AS</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.SS}</span>
                    </div>
                  </div>

                  {site.subCategory && (
                    <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-gray-500">
                      <span className="rounded bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                        {site.subCategory}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    </div>
                  )}

                  <Link
                    to={`/website/${site.slug || site.domain}`}
                    className="mt-4 flex h-10 w-full items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    Buy Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default InHouseSites;

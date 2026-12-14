import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { useWishlist } from "../../hooks/useWishlist";
import { getMyWishlist, removeFromWishlist } from "../../services/wishlistService";

const Wishlist = () => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { removeItem } = useWishlist();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated));
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      return;
    }

    const loadWishlist = async () => {
      try {
        const res = await getMyWishlist({ page: 1, limit: 50 });
        if (!active) return;
        const websites = res?.data?.websites || [];
        setItems(websites);
      } catch (err) {
        if (!active) return;
        toast.error(err.message || "Failed to load wishlist.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadWishlist();
    return () => {
      active = false;
    };
  }, [isAuthenticated, toast]);

  const handleRemove = async (websiteId) => {
    setDeletingId(websiteId);
    try {
      if (removeItem) {
        await removeItem(websiteId);
      } else {
        await removeFromWishlist(websiteId);
      }
      setItems((prev) => prev.filter((item) => (item._id || item.id) !== websiteId));
      toast.success("Removed from wishlist.");
    } catch (err) {
      toast.error(err.message || "Failed to remove item.");
    } finally {
      setDeletingId(null);
    }
  };

  // Display-only summary values
  const totalPrice = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  return (
    <div className="min-h-[70vh] bg-linear-to-b from-[#EAF1FF] via-[#F4F8FF] to-[#F8FAFC] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5] ring-1 ring-[#DCE7FB]">
                <Heart className="h-5 w-5" />
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1B3D] sm:text-3xl">
                My Wishlist
              </h1>
            </div>
            <p className="mt-2 text-sm text-[#64748B]">
              Websites and publications you have saved for future guest posts and link placements.
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#2056B5]" />
            <span className="text-xs font-medium text-[#64748B]">
              Loading your wishlisted websites...
            </span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#C9D9F5] bg-white p-8 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF1FF] text-[#2056B5]">
              <Heart className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#0F1B3D]">Your wishlist is empty</h3>
            <p className="mt-1 max-w-md text-xs text-[#64748B]">
              Explore our verified marketplace of top-ranking publishers and bookmark websites to
              collaborate with.
            </p>
            <Link
              to="/marketplace"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#2056B5]/30 transition hover:brightness-110"
            >
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: saved websites list */}
            <div className="min-w-0 space-y-3 lg:col-span-8">
              {items.map((item) => {
                const websiteId = item._id || item.id;
                const da = item.mozDA ?? item.da ?? "—";
                const dr = item.ahrefsDR ?? item.dr ?? "—";
                const traffic =
                  item.ahrefsTraffic ||
                  item.traffic?.ahrefs ||
                  item.traffic ||
                  item.monthlyTraffic ||
                  "—";
                const domain = item.domain || item.name || item.url || "";
                const price = item.price ?? 0;

                return (
                  <div
                    key={websiteId}
                    className="group flex flex-col gap-4 rounded-2xl border border-[#E3EBFA] bg-white p-5 shadow-[0_6px_24px_-14px_rgba(32,86,181,0.25)] transition hover:border-[#2056B5]/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {domain && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE7FB] bg-[#F5F8FF] p-1">
                            <img
                              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
                              alt={`${domain} logo`}
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </div>
                        )}
                        <h3 className="break-all text-base font-extrabold text-[#0F1B3D] transition group-hover:text-[#2056B5] sm:break-normal sm:text-lg">
                          {domain}
                        </h3>
                        {/* <span className="rounded-full bg-[#EAF1FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2056B5]">
                          {item.category || "General"}
                        </span> */}
                        <a
                          href={`https://${domain}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${domain}`}
                          className="text-[#94A3B8] transition hover:text-[#2056B5]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#71717c] font-bold">
                        {/* <span className="inline-flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-[#2056B5]" />
                          Guest Post Placement
                        </span> */}
                        <span>
                          DR <b className="font-bold text-[#172033]">{dr}</b>
                        </span>
                        <span className="h-1 w-1 rounded-full bg-[#CBD5E1]" />
                        <span>
                          DA <b className="font-bold text-[#172033]">{da}</b>
                        </span>
                        <span className="h-1 w-1 rounded-full bg-[#CBD5E1]" />
                        <span>
                          Traffic <b className="font-bold text-[#172033]">{traffic}</b>
                        </span>
                      </div>
                    </div>

                    {/* Price + actions */}
                    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#EEF2FA] pt-4 sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        {price ? (
                          <>
                            <span className="text-xl font-extrabold text-[#0F1B3D]">₹{price}</span>
                            {/* <span className="block text-[11px] text-[#94A3B8]">/ placement</span> */}
                          </>
                        ) : (
                          <span className="text-base font-extrabold text-[#0F1B3D]">On request</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/website/${item.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-[#2056B5]/25 transition hover:brightness-110"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          View Details
                        </Link>
                        <button
                          onClick={() => handleRemove(websiteId)}
                          disabled={deletingId === websiteId}
                          className="cursor-pointer rounded-lg p-2 text-[#94A3B8] transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          title="Remove from wishlist"
                          aria-label="Remove"
                        >
                          {deletingId === websiteId ? (
                            <Loader2 className="h-4 w-4 animate-spin text-rose-600" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: summary card */}
            <aside className="min-w-0 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-[#DCE7FB] bg-white p-6 shadow-[0_12px_40px_-16px_rgba(32,86,181,0.4)]">
                <h2 className="text-lg font-extrabold text-[#0F1B3D]">Wishlist Summary</h2>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-[#64748B] font-bold">
                    <span>Saved websites</span>
                    <span className="font-bold text-[#172033]">{items.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#64748B] font-bold">
                    <span>Placement type</span>
                    <span className="font-bold text-[#172033]">Guest Post</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EEF2FA] pt-4">
                  <span className="text-sm font-bold text-[#0F1B3D]">Combined price</span>
                  <span className="text-2xl font-extrabold text-[#2056B5]">
                    ₹{totalPrice}
                  </span>
                </div>

                <Link
                  to="/marketplace"
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] text-sm font-bold text-white shadow-lg shadow-[#2056B5]/30 transition hover:brightness-110"
                >
                  Browse More Websites
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#64748B]">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Verified publishers with manual review
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
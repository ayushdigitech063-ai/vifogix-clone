import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Check, Loader2, Sparkles, Clock } from "lucide-react";
import { addToCart } from "../../services/cartService";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";

const SponsoredSellersCard = ({ sponsoredSellers = [], websiteId, domain }) => {
  const toast = useToast();
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  const sorted = [...sponsoredSellers]
    .filter((s) => s && (s.seller || s.price !== undefined))
    .sort((a, b) => (a.sponsoredOrder || 99) - (b.sponsoredOrder || 99))
    .slice(0, 3);

  if (sorted.length === 0) return null;

  const handleAdd = async (item) => {
    const id = item._id || item.listingId || item.seller?._id;
    const targetWebsiteId = item.websiteId || websiteId;
    if (!targetWebsiteId) {
      toast.error("Website ID is missing.");
      return;
    }

    setAddingId(id);
    try {
      const payload = {
        websiteId: targetWebsiteId,
        listingId: item.listingId ?? null,
        sellerId: item.seller?._id ?? item.sellerId ?? null,
      };
      const res = await addToCart(payload);
      setAddedId(id);
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(
        res?.message || `${domain || "Website"} (${item.seller?.name || "Sponsored"}) added to cart!`
      );
      setTimeout(() => setAddedId(null), 2000);
    } catch (err) {
      toast.error(err.message || "Could not add to cart.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {sorted.map((item, idx) => {
        const order = item.sponsoredOrder || idx + 1;
        const isFirst = order === 1;
        const seller = item.seller || {};
        const id = item._id || item.listingId || seller._id || idx;
        const initials = (seller.name || "S")
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        return (
          <div
            key={id}
            className={`rounded-2xl border bg-white p-4 shadow-sm transition ${
              isFirst
                ? "border-amber-300 ring-1 ring-amber-200/70 shadow-amber-100/60"
                : "border-[#DCE7FB]"
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isFirst
                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                    : "bg-[#EAF1FF] text-[#2056B5]"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Sponsor {order}
              </span>
              {item.turnaroundDays && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#334155]">
                  <Clock className="h-3 w-3 text-[#2056B5]" />
                  {item.turnaroundDays} days
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {seller.avatar ? (
                <img
                  src={seller.avatar}
                  alt={seller.name || "Seller"}
                  className="h-10 w-10 shrink-0 rounded-full border border-[#DCE7FB] object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-xs font-bold text-[#2056B5]">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                {seller.slug ? (
                  <Link
                    to={`/sellers/${seller.slug}`}
                    className="block truncate text-sm font-bold text-[#0F1B3D] hover:text-[#2056B5]"
                  >
                    {seller.name || "Verified Seller"}
                  </Link>
                ) : (
                  <p className="truncate text-sm font-bold text-[#0F1B3D]">
                    {seller.name || "Verified Seller"}
                  </p>
                )}
                {seller.responseTime && (
                  <p className="truncate text-[11px] text-[#334155]">
                    Replies {seller.responseTime}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-base font-extrabold text-[#0F1B3D]">
                  {item.price ? `₹${item.price}` : "On request"}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#EEF2FA] pt-2.5 text-[11px] font-medium text-[#334155]">
              <span>CW Price: {item.contentWritingPrice != null ? `₹${item.contentWritingPrice}` : "—"}</span>
              <span>LI Price: {item.linkInsertionPrice != null ? `₹${item.linkInsertionPrice}` : "—"}</span>
            </div>

            {isBuyer && (
              <button
                type="button"
                onClick={() => handleAdd(item)}
                disabled={addingId === id}
                className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2056B5] bg-white text-xs font-bold text-[#2056B5] transition hover:bg-[#EAF1FF] disabled:opacity-60"
              >
                {addingId === id ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Adding...</span>
                  </>
                ) : addedId === id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SponsoredSellersCard;

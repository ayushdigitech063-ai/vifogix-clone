import { useState } from "react";
import { Link } from "react-router-dom";
import { User, MapPin, Clock, Users2, ShoppingCart, Check, Loader2 } from "lucide-react";
import { addToCart } from "../../services/cartService";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";

const OtherSellersList = ({ listings = [] }) => {
  const toast = useToast();
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  if (!Array.isArray(listings) || listings.length === 0) return null;

  const handleAddToCart = async (item) => {
    const id = item._id || item.listingId || item.seller?._id;
    const websiteId = item.websiteId;
    if (!websiteId) {
      toast.error("Website ID is missing.");
      return;
    }

    setAddingId(id);
    try {
      const res = await addToCart({
        websiteId,
        listingId: item.listingId ?? null,
        sellerId: item.seller?._id ?? item.sellerId ?? null,
      });
      setAddedId(id);
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(
        res?.message || `${item.seller?.name || "Seller"} offer added to cart!`
      );
      setTimeout(() => setAddedId(null), 2000);
    } catch (err) {
      toast.error(err.message || "Could not add to cart.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section
      id="other-sellers"
      className="scroll-mt-36 rounded-3xl border border-[#E3EBFA] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.22)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
          <Users2 className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold leading-tight tracking-tight text-[#0F1B3D] sm:text-xl">
            Premium Sellers
          </h2>
          <p className="text-xs font-medium text-[#334155]">{listings.length} proposals available</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {listings.map((item) => {
          const seller = item.seller || {};
          const locationText = [seller.city, seller.country].filter(Boolean).join(", ");

          return (
            <div
              key={item._id || item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E3EBFA] bg-[#F8FAFF] p-4 transition hover:border-[#2056B5]/40 hover:shadow-md sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#EAF1FF] shadow ring-1 ring-[#DCE7FB]">
                  {seller.avatar ? (
                    <img src={seller.avatar} alt={seller.name || "Seller"} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-5 w-5 text-[#2056B5]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {seller.slug ? (
                      <Link
                        to={`/sellers/${seller.slug}`}
                        className="text-sm font-bold text-[#0F1B3D] hover:text-[#2056B5] hover:underline"
                      >
                        {seller.name || "Verified Seller"}
                      </Link>
                    ) : (
                      <h3 className="text-sm font-bold text-[#0F1B3D]">{seller.name || "Verified Seller"}</h3>
                    )}
                    {locationText && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#334155]">
                        <MapPin className="h-3 w-3" />
                        {locationText}
                      </span>
                    )}
                  </div>

                  {seller.tagline && (
                    <p className="mt-0.5 text-xs font-semibold text-[#172033]">{seller.tagline}</p>
                  )}
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#334155]">{item.description}</p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-[#EAF1FF] px-2 py-0.5 font-semibold text-[#2056B5]">
                      {item.linkType || "DoFollow"}
                    </span>
                    <span className="rounded-md border border-[#E3EBFA] bg-white px-2 py-0.5 font-medium text-[#172033]">
                      Max {item.maxLinksAllowed ?? 2} links
                    </span>
                    {item.contentWritingPrice != null && (
                      <span className="rounded-md border border-[#E3EBFA] bg-white px-2 py-0.5 font-medium text-[#172033]">
                        Content Writing: ₹{item.contentWritingPrice}
                      </span>
                    )}
                    {item.linkInsertionPrice != null && (
                      <span className="rounded-md border border-[#E3EBFA] bg-white px-2 py-0.5 font-medium text-[#172033]">
                        Link Insertion: ₹{item.linkInsertionPrice}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-t border-[#E3EBFA] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-right">
                  <p className="text-xl font-extrabold text-[#2056B5]">
                    {item.price ? `₹${item.price}` : "On request"}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-[#334155] sm:justify-end">
                    <Clock className="h-3 w-3" />
                    <span>up to {item.turnaroundDays ?? 3} days</span>
                  </p>
                </div>
                {seller.responseTime && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    {seller.responseTime}
                  </span>
                )}
                {isBuyer && (
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    disabled={addingId === (item._id || item.listingId || seller._id)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#2056B5] bg-white px-3.5 py-2 text-xs font-bold text-[#2056B5] transition hover:bg-[#EAF1FF] disabled:opacity-60"
                  >
                    {addingId === (item._id || item.listingId || seller._id) ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Adding...</span>
                      </>
                    ) : addedId === (item._id || item.listingId || seller._id) ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added</span>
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
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OtherSellersList;
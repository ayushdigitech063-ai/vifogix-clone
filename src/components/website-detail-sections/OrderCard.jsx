import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Check, Loader2 , Tag, MessageCircle, Clock, Link2  } from "lucide-react";
import { getWebsiteSlug } from "../../utils/websiteHelpers";
import { addToCart } from "../../services/cartService";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";

const OrderCard = ({ site }) => {
  const toast = useToast();
  const { isAuthenticated, user } = useAuth();
  const isBuyer = isAuthenticated && user?.role?.toUpperCase() === "BUYER";
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const price = site.price || 0;
  const days = site.days || site.turnaround || "2–5";
  const linkText = `${site.maxLinks || "1–2"} ${site.linkType || "editorial"} links`;
  const slug = getWebsiteSlug(site);

  const handleAddToCart = async () => {
    const websiteId = site._id || site.id;
    if (!websiteId) {
      toast.error("Website ID is missing.");
      return;
    }

    setAdding(true);
    try {
      const res = await addToCart({
        websiteId,
        listingId: site.defaultSelectedOffer?.listingId ?? null,
        sellerId:
          site.defaultSelectedOffer?.seller?._id ??
          site.seller?._id ??
          site.sellerId ??
          null,
      });
      setAdded(true);
      window.dispatchEvent(new Event("cartUpdated"));
      toast.success(res?.message || `${site.domain || "Website"} added to cart!`);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      toast.error(err.message || "Could not add to cart.");
    } finally {
      setAdding(false);
    }
  };

  const trustBullets = [
    "Manual review before publishing",
    "You approve the content",
    "Support if something goes wrong",
  ];

    return (
    <aside aria-label="Order placement">
      <div className="rounded-3xl border border-[#DCE7FB] bg-white p-5 shadow-[0_12px_40px_-16px_rgba(32,86,181,0.4)] sm:p-6">
        {/* Price */}
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#2056B5] to-[#3B82F6] text-white shadow-md shadow-[#2056B5]/30">
            <Tag className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            {price ? (
              <p className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#0F1B3D]">₹{price}</span>
                <span className="text-xs font-medium text-[#475569]">/ placement</span>
              </p>
            ) : (
              <p className="text-2xl font-extrabold text-[#0F1B3D]">On request</p>
            )}
            <p className="text-xs text-[#334155]">
              {site.maxLinks || "1–3"} Links Allowed
            </p>
          </div>
        </div>

        {/* Feature rows */}
        <div className="mt-5 space-y-2.5 rounded-2xl bg-[#F5F8FF] p-4 text-xs">
          <div className="flex items-center justify-between text-[#334155]">
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Turnaround</span>
            <span className="font-bold text-[#172033]">Up to {days} days</span>
          </div>
          <div className="flex items-center justify-between text-[#334155]">
            <span className="flex items-center gap-1.5"><Link2 className="h-3.5 w-3.5" />Link Format</span>
            <span className="font-bold text-[#172033]">{linkText}</span>
          </div>
          {site.contentWritingPrice != null && (
            <div className="flex items-center justify-between text-[#334155]">
              <span>Content Writing</span>
              <span className="font-bold text-[#172033]">₹{site.contentWritingPrice}</span>
            </div>
          )}
          {site.linkInsertionPrice != null && (
            <div className="flex items-center justify-between text-[#334155]">
              <span>Link Insertion</span>
              <span className="font-bold text-[#172033]">₹{site.linkInsertionPrice}</span>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="mt-5 space-y-2.5">
          <Link
            to={`/signup?website=${slug}`}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] text-sm font-bold text-white shadow-lg shadow-[#2056B5]/30 transition hover:brightness-110"
          >
            Buy Now
          </Link>

          {isBuyer && (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#2056B5] bg-white text-sm font-bold text-[#2056B5] transition hover:bg-[#EAF1FF] disabled:opacity-60"
            >
              {adding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : added ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          )}

          <Link
            to="/contact-us"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E3EBFA] bg-[#F8FAFF] text-sm font-semibold text-[#172033] transition hover:bg-[#EEF4FF]"
          >
            <MessageCircle className="h-4 w-4 text-[#2056B5]" />
            Ask a Question
          </Link>
        </div>

        {/* Trust bullets */}
        <ul className="mt-5 space-y-2.5 border-t border-[#EEF2FA] pt-5">
          {trustBullets.map((bullet) => (
            <li key={bullet} className="flex items-center gap-2 text-xs text-[#1E293B]">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default OrderCard;


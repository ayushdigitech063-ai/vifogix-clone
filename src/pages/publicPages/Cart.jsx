import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  FileText,
  Loader2,
  Clock,
} from "lucide-react";
import { getMyCart, deleteMyCartItem, emptyMyCart } from "../../services/cartService";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const mapCartItem = (item, idx) => {
  const site = item.website || item.websiteId || {};
  const domain = site.domain || item.domain || item.url || "";
  return {
    id: item._id || item.itemId || item.cartItemId || item.id || site._id || `cart-${idx}`,
    websiteName: item.websiteName || site.domain || domain || "Website",
    url: domain,
    serviceType: item.serviceType || "Guest Post Placement",
    contentOption:
      item.contentOption ||
      (site.linkType ? `${site.maxLinksAllowed || 2} ${site.linkType} links` : "Standard Placement"),
    turnaround:
      item.turnaround ||
      (site.turnaroundDays ? `${site.turnaroundDays} days` : "2–3 business days"),
    price: Number(item.price ?? site.price ?? 0),
    quantity: Number(item.quantity ?? 1),
  };
};

const Cart = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyCart();
      const rawItems =
        res?.data?.items ||
        res?.data?.cart?.items ||
        res?.items ||
        (Array.isArray(res?.data) ? res.data : []);
      setItems(Array.isArray(rawItems) ? rawItems.map(mapCartItem) : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const removeItem = async (id) => {
    try {
      const res = await deleteMyCartItem(id);
      const rawItems =
        res?.data?.items ||
        res?.data?.cart?.items ||
        res?.items ||
        (Array.isArray(res?.data) ? res.data : null);

      if (Array.isArray(rawItems)) {
        setItems(rawItems.map(mapCartItem));
      } else {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }
      toast.success("Item removed from cart.");
    } catch (err) {
      toast.error(err.message || "Failed to remove item.");
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    try {
      await emptyMyCart();
      setItems([]);
      toast.success("Cart cleared.");
    } catch (err) {
      toast.error(err.message || "Failed to clear cart.");
    } finally {
      setClearing(false);
    }
  };

  const subtotal = items.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  const total = subtotal;

  return (
    <div className="min-h-[70vh] bg-linear-to-b from-[#EAF1FF] via-[#F4F8FF] to-[#F8FAFC] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5] ring-1 ring-[#DCE7FB]">
                <ShoppingCart className="h-5 w-5" />
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1B3D] sm:text-3xl">
                Shopping Cart
              </h1>
            </div>
            <p className="mt-2 text-sm text-[#64748B]">
              Review your selected publications and order details before checkout.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              disabled={clearing}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {clearing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#2056B5]" />
            <span className="text-xs font-medium text-[#64748B]">Loading cart...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#C9D9F5] bg-white p-8 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF1FF] text-[#2056B5]">
              <ShoppingCart className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#0F1B3D]">Your cart is empty</h3>
            <p className="mt-1 max-w-md text-xs text-[#64748B]">
              Looks like you haven&apos;t added any publication services to your cart yet.
            </p>
            <Link
              to="/marketplace"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#2056B5]/30 transition hover:brightness-110"
            >
              Explore Publications
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Cart Items List */}
            <div className="min-w-0 space-y-3 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col gap-4 rounded-2xl border border-[#E3EBFA] bg-white p-5 shadow-[0_6px_24px_-14px_rgba(32,86,181,0.25)] transition hover:border-[#2056B5]/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {(item.url || item.websiteName) && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE7FB] bg-[#F5F8FF] p-1">
                          <img
                            src={`https://www.google.com/s2/favicons?domain=${item.url || item.websiteName}&sz=128`}
                            alt={`${item.websiteName} logo`}
                            className="h-full w-full object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      )}
                      <h3 className="break-all text-base font-extrabold text-[#0F1B3D] transition group-hover:text-[#2056B5] sm:break-normal sm:text-lg">
                        {item.websiteName}
                      </h3>
                      {item.url && item.url !== item.websiteName && (
                        <span className="rounded-full bg-[#EAF1FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2056B5]">
                          {item.url}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <FileText className="h-3.5 w-3.5 text-[#2056B5]" />
                        {item.serviceType}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#CBD5E1] font-bold" />
                      <span className="font-bold">{item.contentOption}</span>
                      <span className="h-1 w-1 rounded-full bg-[#CBD5E1] font-bold" />
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <Clock className="h-3.5 w-3.5 text-[#2056B5]" />
                        TAT: {item.turnaround}
                      </span>
                    </div>
                  </div>

                  {/* Price + remove */}
                  <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#EEF2FA] pt-4 sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-xl font-extrabold text-[#0F1B3D]">
                        ₹{item.price}
                      </span>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="cursor-pointer rounded-lg p-2 text-[#94A3B8] transition hover:bg-rose-50 hover:text-rose-600"
                      title="Remove from cart"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <aside className="min-w-0 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-[#DCE7FB] bg-white p-6 shadow-[0_12px_40px_-16px_rgba(32,86,181,0.4)]">
                <h2 className="text-lg font-extrabold text-[#0F1B3D]">Order Summary</h2>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-[#64748B] font-bold">
                    <span>Items</span>
                    <span className="font-bold text-[#172033]">{items.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#64748B] font-bold">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#172033]">₹{subtotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EEF2FA] pt-4">
                  <span className="text-sm font-bold text-[#0F1B3D]">Total Amount</span>
                  <span className="text-2xl font-extrabold text-[#2056B5]">
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#1E4FB0] to-[#3B82F6] text-sm font-bold text-white shadow-lg shadow-[#2056B5]/30 transition hover:brightness-110"
                >
                  <CreditCard className="h-4 w-4" />
                  Proceed to Checkout
                </button>

                <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#64748B]">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  100% Money-back placement guarantee
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
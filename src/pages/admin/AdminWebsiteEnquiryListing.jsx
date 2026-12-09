import { useState, useEffect, useCallback } from "react";
import { Search, Globe, Check, X, Loader2 } from "lucide-react";
import {
  adminGetWebsiteListings,
  adminReviewWebsiteListing,
} from "../../services/websiteService";
import { useToast } from "../../hooks/useToast";

const STATUS_BADGE = {
  PENDING_VERIFICATION: "border-amber-200 bg-amber-50 text-amber-700",
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
  SUSPENDED: "border-gray-200 bg-gray-100 text-gray-700",
};

const AdminWebsiteEnquiryListing = () => {
  const toast = useToast();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== "ALL" ? { status: statusFilter } : {};
      const res = await adminGetWebsiteListings(params);
      const list =
        res?.data?.listings ||
        res?.data?.docs ||
        res?.data?.websiteListings ||
        (Array.isArray(res?.data) ? res.data : []);
      setListings(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || "Failed to load duplicate website listings.");
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleReview = async (listingId, status) => {
    setReviewingId(listingId);
    try {
      await adminReviewWebsiteListing(listingId, { status });
      setListings((prev) =>
        prev.map((item) =>
          (item._id || item.id) === listingId ? { ...item, status } : item
        )
      );
      toast.success(
        status === "ACTIVE"
          ? "Website listing approved."
          : "Website listing rejected."
      );
    } catch (err) {
      toast.error(err.message || "Failed to update listing status.");
    } finally {
      setReviewingId(null);
    }
  };

  const filteredListings = listings.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    const domain =
      item.websiteId?.domain || item.website?.domain || item.domain || "";
    const sellerName = item.sellerId?.name || item.seller?.name || "";
    const sellerEmail = item.sellerId?.email || item.seller?.email || "";
    const matchesSearch =
      !q ||
      domain.toLowerCase().includes(q) ||
      sellerName.toLowerCase().includes(q) ||
      sellerEmail.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">
            Duplicate Website Listings
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Review and approve or reject seller listings submitted for existing
            websites.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by domain, seller name, or email..."
            className="w-full rounded-xl border border-border bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-fg focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING_VERIFICATION">Pending Verification</option>
          <option value="ACTIVE">Active</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Website</th>
                <th className="px-5 py-3.5">Seller</th>
                <th className="px-5 py-3.5">Pricing</th>
                <th className="px-5 py-3.5">Terms</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-primary" />
                    <p className="text-xs font-medium text-gray-500">
                      Loading duplicate website listings...
                    </p>
                  </td>
                </tr>
              ) : filteredListings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400">
                    <Globe className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                    <p className="text-xs font-medium text-gray-500">
                      No duplicate website listings found
                    </p>
                  </td>
                </tr>
              ) : (
                filteredListings.map((item) => {
                  const id = item._id || item.id;
                  const domain =
                    item.websiteId?.domain ||
                    item.website?.domain ||
                    item.domain ||
                    "—";
                  const sellerName =
                    item.sellerId?.name || item.seller?.name || "—";
                  const sellerEmail =
                    item.sellerId?.email || item.seller?.email || "";
                  const isPending = item.status === "PENDING_VERIFICATION";
                  const isBusy = reviewingId === id;

                  return (
                    <tr
                      key={id}
                      className="hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-semibold text-fg">
                        <span className="inline-flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-primary" />
                          {domain}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-fg">{sellerName}</p>
                        <p className="text-[11px] text-gray-500">
                          {sellerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        <p className="font-semibold text-fg">
                          ${item.price ?? 0}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          Writing: ${item.contentWritingPrice ?? 0}
                          {item.linkInsertionPrice != null
                            ? ` | Insertion: $${item.linkInsertionPrice}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        <p>
                          {item.turnaroundDays ?? 3}d | {item.maxLinksAllowed ?? 2}{" "}
                          links
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {item.linkType || "DoFollow"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE[item.status] ||
                            "border-border bg-gray-50 text-gray-700"
                          }`}
                        >
                          {item.status || "PENDING_VERIFICATION"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {item.status !== "ACTIVE" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(id, "ACTIVE")}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                              <span>Approve</span>
                            </button>
                          )}
                          {isPending && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                              <span>Reject</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminWebsiteEnquiryListing;

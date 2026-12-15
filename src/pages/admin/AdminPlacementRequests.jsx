import { useEffect, useState, useCallback } from "react";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  getWebsitePlacementRequestsForAdmin,
  reviewWebsitePlacementRequest,
} from "../../services/websiteService";
import { useToast } from "../../hooks/useToast";

const STATUS_TABS = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "All", value: "" },
];

const AdminPlacementRequests = () => {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [actionId, setActionId] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await getWebsitePlacementRequestsForAdmin(params);
      const list =
        res?.data?.requests ||
        res?.data?.items ||
        res?.data ||
        res?.requests ||
        [];
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || "Failed to load placement requests.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleReview = async (offerId, action) => {
    if (!offerId) return;
    setActionId(offerId);
    try {
      await reviewWebsitePlacementRequest(offerId, { action });
      toast.success(
        action === "APPROVE"
          ? "Placement request approved!"
          : "Placement request rejected."
      );
      fetchRequests();
    } catch (err) {
      toast.error(err.message || "Failed to update request status.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Sponsored &amp; Premium Seller Requests
            </h1>
            <p className="text-xs text-slate-500">
              Review and approve seller requests for Sponsored or Top Seller placement.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchRequests}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || "ALL"}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
              statusFilter === tab.value
                ? "bg-[#2056B5] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-[#2056B5]" />
            <span className="text-xs text-slate-500">Loading requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="py-14 text-center text-sm font-medium text-slate-500">
            No placement requests found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Request Type</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => {
                  const offerId = req._id || req.offerId || req.id;
                  const domain = req.domain || req.website?.domain || req.websiteId?.domain || "—";
                  const sellerName = req.seller?.name || req.sellerId?.name || "—";
                  const sellerEmail = req.seller?.email || req.sellerId?.email || "";
                  const reqType = req.requestType || req.placementType || "SPONSORED";
                  const reqStatus = req.status || req.requestStatus || "PENDING";
                  const isPending = reqStatus === "PENDING";

                  return (
                    <tr key={offerId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-900">{domain}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{sellerName}</p>
                        {sellerEmail && (
                          <p className="text-[11px] text-slate-500">{sellerEmail}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
                          {reqType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {req.price != null ? `₹${req.price}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            reqStatus === "APPROVED"
                              ? "bg-emerald-50 text-emerald-700"
                              : reqStatus === "REJECTED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {reqStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isPending ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={actionId === offerId}
                              onClick={() => handleReview(offerId, "APPROVE")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionId === offerId}
                              onClick={() => handleReview(offerId, "REJECT")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPlacementRequests;

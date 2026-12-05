import { useState } from "react";
import { Search, Mail, Globe } from "lucide-react";

const AdminWebsiteEnquiryListing = () => {
  const [enquiries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredEnquiries = enquiries.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.websiteDomain?.toLowerCase().includes(q) ||
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.message?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">Website Enquiries</h1>
          <p className="mt-1 text-xs text-gray-500">
            View and manage enquiries related to websites listed in the database.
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
            placeholder="Search by website, name, or email..."
            className="w-full rounded-xl border border-border bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-fg focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="REPLIED">Replied</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Website</th>
                <th className="px-5 py-3.5">Enquirer</th>
                <th className="px-5 py-3.5">Message</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    <Mail className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                    <p className="text-xs font-medium text-gray-500">No website enquiries found</p>
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((item) => (
                  <tr key={item._id || item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-fg">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-primary" />
                        {item.websiteDomain || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-fg">{item.name || "—"}</p>
                      <p className="text-[11px] text-gray-500">{item.email || ""}</p>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs truncate text-gray-600">
                      {item.message || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full border border-border bg-gray-50 px-2.5 py-0.5 text-[11px] font-semibold text-gray-700">
                        {item.status || "OPEN"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminWebsiteEnquiryListing;

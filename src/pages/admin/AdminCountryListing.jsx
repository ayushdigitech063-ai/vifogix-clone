import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Globe, X, Loader2, Pencil, RefreshCw } from "lucide-react";
import {
  listCountries,
  createCountry,
  updateCountry,
} from "../../services/countryService";
import { useToast } from "../../hooks/useToast";

const AdminCountryListing = () => {
  const toast = useToast();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Create Country Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    isActive: true,
  });

  // Edit Country Modal
  const [editModal, setEditModal] = useState({
    open: false,
    id: "",
    name: "",
  });
  const [editSubmitting, setEditSubmitting] = useState(false);

  const fetchCountries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listCountries();
      const list =
        res?.data?.countries ||
        res?.countries ||
        (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      setCountries(list);
    } catch (err) {
      toast.error(err.message || "Failed to load countries.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  const filteredCountries = countries.filter(
    (country) =>
      country.name?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      country.code?.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setSubmitting(true);
    try {
      await createCountry({
        name: formData.name.trim(),
        ...(formData.code.trim() ? { code: formData.code.trim().toUpperCase() } : {}),
        isActive: formData.isActive,
      });
      toast.success("Country created successfully.");
      setFormData({ name: "", code: "", isActive: true });
      setModalOpen(false);
      fetchCountries();
    } catch (err) {
      toast.error(err.message || "Failed to create country.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!editModal.name.trim()) {
      toast.error("Country name is required.");
      return;
    }
    setEditSubmitting(true);
    try {
      await updateCountry(editModal.id, { name: editModal.name.trim() });
      toast.success("Country name updated.");
      setEditModal({ open: false, id: "", name: "" });
      fetchCountries();
    } catch (err) {
      toast.error(err.message || "Failed to update country.");
    } finally {
      setEditSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">Countries</h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage supported target countries for website listings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Country</span>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search country..."
            className="w-full rounded-xl border border-border bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={fetchCountries}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-fg hover:bg-gray-50 cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        {loading ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <span className="text-xs text-gray-500">Loading countries...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Country Name</th>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCountries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-gray-400">
                      <Globe className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                      <p className="text-xs font-medium text-gray-500">No countries found</p>
                    </td>
                  </tr>
                ) : (
                  filteredCountries.map((country) => {
                    const countryId = country._id || country.id;
                    return (
                      <tr key={countryId} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-fg">{country.name}</td>
                        <td className="px-5 py-3.5 font-mono text-[11px] text-gray-500">
                          {country.code || "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              country.isActive !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-gray-100 text-gray-600 border-gray-200"
                            }`}
                          >
                            {country.isActive !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({
                                open: true,
                                id: countryId,
                                name: country.name || "",
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                            title="Edit Country Name"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Country Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">Create Country</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">Country Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. United States"
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">
                  Country Code (optional)
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value }))}
                  placeholder="e.g. US"
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-fg">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded border-border text-primary"
                />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Creating..." : "Create Country"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Country Name Modal */}
      {editModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">Edit Country Name</h2>
              <button
                type="button"
                onClick={() => setEditModal({ open: false, id: "", name: "" })}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateName} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">Country Name</label>
                <input
                  type="text"
                  required
                  value={editModal.name}
                  onChange={(e) => setEditModal((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModal({ open: false, id: "", name: "" })}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCountryListing;

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Building2,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  Eye,
  Edit,
  X,
  ExternalLink,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PageHeader from "../../components/admin/layout/PageHeader";
import {
  getAdminPortfolioList,
  getAdminPortfolioDetails,
  createPortfolio,
  modifyPortfolio,
  removePortfolio,
  updatePortfolioStatus,
} from "../../services/websiteService";
import { useToast } from "../../hooks/useToast";

const initialFormState = {
  title: "",
  domainUrl: "",
  displayDomain: "",
  category: "General",
  subCategory: "",
  description: "",
  DA: "",
  PA: "",
  SS: "",
  order: 1,
};

const AdminInHouseWebsites = () => {
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // View Modal
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdentifier, setEditingIdentifier] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAdminPortfolioList();
      const rawData = res?.data;
      const list = Array.isArray(rawData)
        ? rawData
        : rawData?.projects ||
          rawData?.portfolios ||
          rawData?.portfolio ||
          rawData?.websites ||
          (rawData && typeof rawData === "object"
            ? Object.values(rawData).find((v) => Array.isArray(v))
            : null) ||
          (Array.isArray(res) ? res : []);
      setProjects(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || "Failed to load portfolio websites.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleOpenAddModal = () => {
    setEditingIdentifier(null);
    setFormData(initialFormState);
    setThumbnailFile(null);
    setThumbnailPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsModalOpen(true);
  };

  const handleOpenEditModal = async (item) => {
    const identifier = item.slug || item._id || item.id;
    setEditingIdentifier(identifier);
    setThumbnailFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsModalOpen(true);

    try {
      const res = await getAdminPortfolioDetails(identifier);
      const detail = res?.data?.project || res?.data?.portfolio || res?.data || res || item;
      setFormData({
        title: detail.title || "",
        domainUrl: detail.domainUrl || "",
        displayDomain: detail.displayDomain || "",
        category: detail.category || "General",
        subCategory: detail.subCategory || "",
        description: detail.description || "",
        DA: detail.inhouse?.DA ?? "",
        PA: detail.inhouse?.PA ?? "",
        SS: detail.inhouse?.SS ?? "",
        order: detail.order ?? 1,
      });
      setThumbnailPreview(detail.thumbnail || "");
    } catch {
      setFormData({
        title: item.title || "",
        domainUrl: item.domainUrl || "",
        displayDomain: item.displayDomain || "",
        category: item.category || "General",
        subCategory: item.subCategory || "",
        description: item.description || "",
        DA: item.inhouse?.DA ?? "",
        PA: item.inhouse?.PA ?? "",
        SS: item.inhouse?.SS ?? "",
        order: item.order ?? 1,
      });
      setThumbnailPreview(item.thumbnail || "");
    }
  };

  const handleViewDetails = async (item) => {
    const identifier = item.slug || item._id || item.id;
    setSelectedProject(item);
    setViewModalOpen(true);
    setViewLoading(true);
    try {
      const res = await getAdminPortfolioDetails(identifier);
      const detail = res?.data?.project || res?.data?.portfolio || res?.data || res;
      if (detail) setSelectedProject(detail);
    } catch (err) {
      toast.error(err.message || "Failed to fetch portfolio details.");
    } finally {
      setViewLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.domainUrl.trim() || !formData.category.trim()) {
      toast.error("Title, Domain URL, and Category are required.");
      return;
    }

    if (!editingIdentifier && !thumbnailFile) {
      toast.error("Please select a thumbnail image.");
      return;
    }

    const derivedDisplayDomain =
      formData.displayDomain.trim() ||
      formData.domainUrl
        .trim()
        .replace(/^https?:\/\//i, "")
        .replace(/^www\./i, "")
        .split("/")[0];

    const payload = new FormData();
    payload.append("title", formData.title.trim());
    payload.append("domainUrl", formData.domainUrl.trim());
    payload.append("displayDomain", derivedDisplayDomain);
    payload.append("category", formData.category.trim());
    if (formData.subCategory.trim()) {
      payload.append("subCategory", formData.subCategory.trim());
    }
    payload.append("description", formData.description.trim());
    payload.append("order", String(Number(formData.order) || 1));
    if (formData.DA !== "") payload.append("inhouse[DA]", String(Number(formData.DA)));
    if (formData.PA !== "") payload.append("inhouse[PA]", String(Number(formData.PA)));
    if (formData.SS !== "") payload.append("inhouse[SS]", String(Number(formData.SS)));
    if (thumbnailFile) {
      payload.append("thumbnail", thumbnailFile);
    }

    try {
      setActionLoading(true);
      if (editingIdentifier) {
        const res = await modifyPortfolio(editingIdentifier, payload);
        toast.success(res?.message || "Portfolio website updated successfully.");
      } else {
        const res = await createPortfolio(payload);
        toast.success(res?.message || "Portfolio website created successfully.");
      }
      setIsModalOpen(false);
      await fetchProjects();
    } catch (err) {
      toast.error(err.message || "Failed to save portfolio website.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const identifier = item.slug || item._id || item.id;
    if (!identifier) return;
    const nextActive = !(item.isActive !== false);

    try {
      setTogglingId(identifier);
      const res = await updatePortfolioStatus(identifier, { isActive: nextActive });
      setProjects((prev) =>
        prev.map((p) =>
          (p.slug || p._id || p.id) === identifier ? { ...p, isActive: nextActive } : p
        )
      );
      toast.success(res?.message || `Website marked as ${nextActive ? "active" : "inactive"}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (item) => {
    const identifier = item.slug || item._id || item.id;
    if (!identifier) return;
    if (!window.confirm(`Are you sure you want to delete "${item.title}"?`)) return;

    try {
      setDeletingId(identifier);
      const res = await removePortfolio(identifier);
      setProjects((prev) =>
        prev.filter((p) => (p.slug || p._id || p.id) !== identifier)
      );
      toast.success(res?.message || "Portfolio website deleted successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to delete portfolio website.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProjects = projects.filter((item) => {
    const matchesSearch =
      !search ||
      (item.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.displayDomain || item.domainUrl || "").toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;

    const isItemActive = item.isActive !== false;
    if (statusFilter === "ACTIVE") return isItemActive;
    if (statusFilter === "INACTIVE") return !isItemActive;
    return true;
  });

  const totalPages = Math.ceil(filteredProjects.length / pageSize) || 1;
  const paginatedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="In House Websites"
          description="Manage your in-house portfolio websites, metrics, and visibility."
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchProjects}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-fg hover:border-primary hover:text-primary disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-light"
          >
            <Plus className="h-4 w-4" />
            Add In House Website
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or domain..."
            className="w-full rounded-lg border border-border py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-fg focus:border-primary focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="mt-3 text-xs font-medium text-gray-500">
              Loading in-house websites...
            </span>
          </div>
        ) : paginatedProjects.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cream text-primary">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-bold text-fg">No In House Websites Found</h3>
            <p className="mt-1 max-w-sm text-xs text-gray-500">
              {search || statusFilter !== "ALL"
                ? "Try adjusting your search or filter criteria."
                : "Get started by adding your first in-house portfolio website."}
            </p>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-light"
            >
              <Plus className="h-4 w-4" />
              Add In House Website
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-gray-50/75 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3">Website</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Metrics (DA / PA / SS)</th>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {paginatedProjects.map((item) => {
                  const identifier = item.slug || item._id || item.id;
                  const isItemActive = item.isActive !== false;
                  const isToggling = togglingId === identifier;
                  const isDeleting = deletingId === identifier;

                  return (
                    <tr key={identifier} className="transition-colors hover:bg-gray-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="h-10 w-14 shrink-0 rounded-lg border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-cream text-primary">
                              <Building2 className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-fg truncate">{item.title}</p>
                            <a
                              href={item.domainUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                            >
                              <span>{item.displayDomain || item.domainUrl}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="rounded-md bg-cream px-2 py-0.5 text-[11px] font-semibold text-fg">
                          {item.category || "General"}
                        </span>
                        {item.subCategory && (
                          <p className="mt-1 text-[11px] text-gray-500">{item.subCategory}</p>
                        )}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            DA {item.inhouse?.DA ?? "—"}
                          </span>
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                            PA {item.inhouse?.PA ?? "—"}
                          </span>
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-700">
                            SS {item.inhouse?.SS ?? "—"}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap font-medium text-gray-500">
                        #{item.order ?? 1}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          disabled={isToggling}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            isItemActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          } disabled:opacity-50`}
                        >
                          {isToggling ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : isItemActive ? (
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <XCircle className="h-3 w-3 text-rose-600" />
                          )}
                          {isItemActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(item)}
                            className="rounded-lg p-1.5 text-gray-500 hover:bg-cream hover:text-primary"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(item)}
                            className="rounded-lg p-1.5 text-gray-500 hover:bg-cream hover:text-primary"
                            title="Edit website"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={isDeleting}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                            title="Delete website"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-6 py-3.5">
            <span className="text-xs text-gray-500">
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, filteredProjects.length)} of {filteredProjects.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-border p-1.5 text-gray-500 hover:bg-cream disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-semibold text-fg">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-border p-1.5 text-gray-500 hover:bg-cream disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {viewModalOpen && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  In-House Portfolio Details
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-fg">{selectedProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-cream hover:text-fg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {viewLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <div className="mt-4 space-y-4 text-xs">
                {selectedProject.thumbnail && (
                  <img
                    src={selectedProject.thumbnail}
                    alt={selectedProject.title}
                    className="h-44 w-full rounded-xl border border-border object-cover"
                  />
                )}

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-cream/40 p-3">
                  <div>
                    <span className="font-semibold text-gray-500">Domain:</span>
                    <p className="mt-0.5 font-bold text-fg">
                      {selectedProject.displayDomain || selectedProject.domainUrl}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-500">Category:</span>
                    <p className="mt-0.5 font-bold text-fg">
                      {selectedProject.category}
                      {selectedProject.subCategory ? ` / ${selectedProject.subCategory}` : ""}
                    </p>
                  </div>
                </div>

                {selectedProject.description && (
                  <div>
                    <span className="font-semibold text-gray-500">Description:</span>
                    <p className="mt-1 leading-relaxed text-fg">{selectedProject.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-2.5 text-center">
                    <p className="text-[10px] font-medium text-emerald-800">DA</p>
                    <p className="text-sm font-bold text-emerald-700">
                      {selectedProject.inhouse?.DA ?? "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-2.5 text-center">
                    <p className="text-[10px] font-medium text-primary">PA</p>
                    <p className="text-sm font-bold text-primary">
                      {selectedProject.inhouse?.PA ?? "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-center">
                    <p className="text-[10px] font-medium text-amber-800">SS</p>
                    <p className="text-sm font-bold text-amber-700">
                      {selectedProject.inhouse?.SS ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-fg hover:bg-cream"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {editingIdentifier ? "Edit Portfolio Website" : "Create Portfolio Website"}
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-fg">
                  {editingIdentifier ? formData.title || "Update Website" : "Add In House Website"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-cream hover:text-fg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-fg">
                    Title <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Success Business Story"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-fg">
                    Domain URL <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.domainUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, domainUrl: e.target.value }))}
                    placeholder="https://example.com/"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-fg">Display Domain</label>
                  <input
                    type="text"
                    value={formData.displayDomain}
                    onChange={(e) => setFormData((p) => ({ ...p, displayDomain: e.target.value }))}
                    placeholder="example.com (auto-filled if empty)"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-fg">Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.order}
                    onChange={(e) => setFormData((p) => ({ ...p, order: e.target.value }))}
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-fg">
                    Category <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    placeholder="e.g. General"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-fg">Subcategory</label>
                  <input
                    type="text"
                    value={formData.subCategory}
                    onChange={(e) => setFormData((p) => ({ ...p, subCategory: e.target.value }))}
                    placeholder="e.g. Technology"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>
              </div>

              {/* In-house Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-fg">DA</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.DA}
                    onChange={(e) => setFormData((p) => ({ ...p, DA: e.target.value }))}
                    placeholder="42"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-fg">PA</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.PA}
                    onChange={(e) => setFormData((p) => ({ ...p, PA: e.target.value }))}
                    placeholder="38"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-fg">SS</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.SS}
                    onChange={(e) => setFormData((p) => ({ ...p, SS: e.target.value }))}
                    placeholder="1"
                    className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block font-semibold text-fg">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief description of the publication..."
                  className="w-full rounded-lg border border-border px-3 py-2 text-fg focus:border-primary focus:outline-hidden"
                />
              </div>

              {/* Thumbnail Upload */}
              <div>
                <label className="mb-1 block font-semibold text-fg">
                  Thumbnail {!editingIdentifier && <span className="text-accent-red">*</span>}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-cream/50 px-3 py-2 font-semibold text-fg hover:bg-cream"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{thumbnailFile ? thumbnailFile.name : "Choose Thumbnail"}</span>
                  </button>
                  {thumbnailPreview && (
                    <img
                      src={thumbnailPreview}
                      alt="Preview"
                      className="h-10 w-16 rounded-lg border border-border object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border bg-white px-4 py-2 font-semibold text-fg hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 font-semibold text-white hover:bg-primary-light disabled:opacity-50"
                >
                  {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingIdentifier ? "Save Changes" : "Create Website"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInHouseWebsites;

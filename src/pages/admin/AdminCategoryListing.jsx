import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Trash2,
  ChevronDown,
  ChevronRight,
  Loader2,
  X,
  RefreshCw,
  FolderTree,
  Pencil,
} from "lucide-react";
import {
  adminListCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminAddSubCategories,
  adminReviewCategory,
  adminReviewSubCategory,
} from "../../services/categoryService";
import { useToast } from "../../hooks/useToast";

const STATUS_BADGE = {
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

const AdminCategoryListing = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedIds, setExpandedIds] = useState(new Set());

  // Single unified Create Category / Subcategory Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createMode, setCreateMode] = useState("category"); // "category" | "subcategory"
  const [createForm, setCreateForm] = useState({
    categoryId: "",
    name: "",
    subCategoriesText: "",
    status: "APPROVED",
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);

  // Review / Status Modal (Category or Subcategory)
  const [statusModal, setStatusModal] = useState({
    open: false,
    type: "category", // "category" | "subcategory"
    categoryId: "",
    subCategoryId: "",
    name: "",
    status: "APPROVED",
    isActive: true,
    adminReviewNotes: "",
    subCategories: [],
    approveAllSubCategories: true,
    approvedSubCategoryIds: [],
  });
  const [statusSubmitting, setStatusSubmitting] = useState(false);

  // Edit Name Modal (Category or Subcategory)
  const [editModal, setEditModal] = useState({
    open: false,
    type: "category",
    categoryId: "",
    subCategoryId: "",
    name: "",
  });
  const [editSubmitting, setEditSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminListCategories();
      const list =
        res?.data?.categories ||
        res?.categories ||
        (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      setCategories(list);
    } catch (err) {
      toast.error(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreateModal = (mode = "category", categoryId = "") => {
    setCreateMode(mode);
    setCreateForm({
      categoryId: categoryId || categories[0]?._id || categories[0]?.id || "",
      name: "",
      subCategoriesText: "",
      status: "APPROVED",
      isActive: true,
    });
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim()) {
      toast.error(
        createMode === "category" ? "Category name is required." : "Subcategory name is required."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (createMode === "category") {
        const subCategories = createForm.subCategoriesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        await adminCreateCategory({
          name: createForm.name.trim(),
          ...(subCategories.length > 0 ? { subCategories } : {}),
          isActive: createForm.isActive,
        });
        toast.success("Category created successfully.");
      } else {
        if (!createForm.categoryId) {
          toast.error("Please select a parent category.");
          setSubmitting(false);
          return;
        }
        await adminAddSubCategories(createForm.categoryId, {
          subCategories: [createForm.name.trim()],
        });
        toast.success("Subcategory added successfully.");
        setExpandedIds((prev) => new Set(prev).add(createForm.categoryId));
      }

      setCreateModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.message || "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateCategory = async (cat) => {
    if (!window.confirm(`Deactivate category "${cat.name}"?`)) return;
    try {
      await adminUpdateCategory(cat._id || cat.id);
      toast.success("Category deactivated.");
      fetchCategories();
    } catch (err) {
      toast.error(err.message || "Failed to update category.");
    }
  };

  const handleDeactivateSubCategory = async (categoryId, sub) => {
    if (!window.confirm(`Deactivate subcategory "${sub.name}"?`)) return;
    try {
      await adminReviewSubCategory(categoryId, sub._id || sub.id, {
        status: sub.status || "APPROVED",
      });
      toast.success("Subcategory deactivated.");
      fetchCategories();
    } catch (err) {
      toast.error(err.message || "Failed to update subcategory.");
    }
  };

  const openStatusModal = (type, categoryId, item) => {
    const subs = type === "category" && Array.isArray(item.subCategories) ? item.subCategories : [];
    setStatusModal({
      open: true,
      type,
      categoryId,
      subCategoryId: type === "subcategory" ? item._id || item.id : "",
      name: item.name,
      status: item.status || "APPROVED",
      isActive: item.isActive ?? true,
      adminReviewNotes: item.adminReviewNotes || "",
      subCategories: subs,
      approveAllSubCategories: true,
      approvedSubCategoryIds: subs.map((s) => String(s._id || s.id)),
    });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setStatusSubmitting(true);
    try {
      if (statusModal.type === "category") {
        const payload =
          statusModal.status === "REJECTED"
            ? {
                status: "REJECTED",
                adminReviewNotes: statusModal.adminReviewNotes.trim() || null,
              }
            : {
                status: "APPROVED",
                approveAllSubCategories: statusModal.approveAllSubCategories,
                ...(statusModal.approveAllSubCategories
                  ? {}
                  : { approvedSubCategoryIds: statusModal.approvedSubCategoryIds }),
                adminReviewNotes: statusModal.adminReviewNotes.trim() || null,
              };
        await adminReviewCategory(statusModal.categoryId, payload);
        toast.success("Category status updated.");
      } else {
        await adminReviewSubCategory(
          statusModal.categoryId,
          statusModal.subCategoryId,
          {
            status: statusModal.status,
            isActive: statusModal.isActive,
            adminReviewNotes: statusModal.adminReviewNotes.trim() || null,
          }
        );
        toast.success("Subcategory status updated.");
      }
      setStatusModal((prev) => ({ ...prev, open: false }));
      fetchCategories();
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    } finally {
      setStatusSubmitting(false);
    }
  };

  const openEditModal = (type, categoryId, item) => {
    setEditModal({
      open: true,
      type,
      categoryId,
      subCategoryId: type === "subcategory" ? item._id || item.id : "",
      name: item.name || "",
    });
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!editModal.name.trim()) {
      toast.error("Name is required.");
      return;
    }
    setEditSubmitting(true);
    try {
      const payload =
        editModal.type === "category"
          ? { name: editModal.name.trim() }
          : { subCategoryId: editModal.subCategoryId, name: editModal.name.trim() };
      await adminUpdateCategory(editModal.categoryId, payload);
      toast.success(
        editModal.type === "category"
          ? "Category name updated."
          : "Subcategory name updated."
      );
      setEditModal((prev) => ({ ...prev, open: false }));
      fetchCategories();
    } catch (err) {
      toast.error(err.message || "Failed to update name.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch =
      cat.name?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      cat.slug?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      (Array.isArray(cat.subCategories) &&
        cat.subCategories.some((s) =>
          s.name?.toLowerCase().includes(searchTerm.trim().toLowerCase())
        ));
    const matchesStatus = statusFilter === "ALL" || cat.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">Categories & Subcategories</h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage marketplace categories, subcategories, approval status, and visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal("category")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Category / Subcategory</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search category or subcategory..."
            className="w-full rounded-xl border border-border bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-fg focus:border-primary focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <button
            type="button"
            onClick={fetchCategories}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-fg hover:bg-gray-50 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Category Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        {loading ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <span className="text-xs text-gray-500">Loading categories...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Slug</th>
                  <th className="px-4 py-3.5">Subcategories</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Active</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                      <FolderTree className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                      <p className="text-xs font-medium text-gray-500">No categories found</p>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => {
                    const catId = cat._id || cat.id;
                    const isExpanded = expandedIds.has(catId);
                    const subs = Array.isArray(cat.subCategories) ? cat.subCategories : [];

                    return (
                      <>
                        <tr key={catId} className="hover:bg-gray-50/70 transition-colors">
                          <td className="px-4 py-3.5 font-semibold text-fg">
                            <button
                              type="button"
                              onClick={() => toggleExpand(catId)}
                              className="inline-flex items-center gap-2 text-left cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-gray-400" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-gray-400" />
                              )}
                              <span>{cat.name}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px] text-gray-500">
                            {cat.slug}
                          </td>
                          <td className="px-4 py-3.5 text-gray-700">{subs.length}</td>
                          <td className="px-4 py-3.5 text-gray-600">
                            {cat.createdByRole || "ADMIN"}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                STATUS_BADGE[cat.status] || STATUS_BADGE.APPROVED
                              }`}
                            >
                              {cat.status || "APPROVED"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`text-[11px] font-semibold ${
                                cat.isActive !== false ? "text-emerald-600" : "text-gray-400"
                              }`}
                            >
                              {cat.isActive !== false ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openCreateModal("subcategory", catId)}
                                className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-fg hover:bg-gray-100 cursor-pointer"
                              >
                                + Sub
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal("category", catId, cat)}
                                className="rounded-lg border border-border p-1.5 text-gray-600 hover:bg-gray-100 cursor-pointer"
                                title="Edit Category Name"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openStatusModal("category", catId, cat)}
                                className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary/5 cursor-pointer"
                              >
                                Status
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeactivateCategory(cat)}
                                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer"
                                title="Deactivate Category"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Subcategories Nested Row */}
                        {isExpanded && (
                          <tr key={`${catId}-subs`} className="bg-slate-50/90">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="ml-4 rounded-xl border border-border border-l-4 border-l-primary/70 bg-white p-4 shadow-xs">
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                                    Subcategories ({subs.length})
                                  </span>
                                </div>
                                {subs.length === 0 ? (
                                  <p className="text-[11px] text-gray-400">
                                    No subcategories under {cat.name}.
                                  </p>
                                ) : (
                                  <table className="w-full text-left text-[11px]">
                                  <thead>
                                    <tr className="border-b border-border text-gray-400 uppercase">
                                      <th className="py-2">Subcategory Name</th>
                                      <th className="py-2">Slug</th>
                                      <th className="py-2">Role</th>
                                      <th className="py-2">Status</th>
                                      <th className="py-2">Active</th>
                                      <th className="py-2 text-right">Actions</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border/60">
                                    {subs.map((sub) => {
                                      const subId = sub._id || sub.id;
                                      return (
                                        <tr key={subId}>
                                          <td className="py-2 font-medium text-fg">{sub.name}</td>
                                          <td className="py-2 font-mono text-gray-500">
                                            {sub.slug}
                                          </td>
                                          <td className="py-2 text-gray-600">
                                            {sub.createdByRole || "ADMIN"}
                                          </td>
                                          <td className="py-2">
                                            <span
                                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                                STATUS_BADGE[sub.status] || STATUS_BADGE.APPROVED
                                              }`}
                                            >
                                              {sub.status || "APPROVED"}
                                            </span>
                                          </td>
                                          <td className="py-2">
                                            {sub.isActive !== false ? "Active" : "Inactive"}
                                          </td>
                                          <td className="py-2 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  openEditModal("subcategory", catId, sub)
                                                }
                                                className="rounded border border-border bg-white p-1 text-gray-600 hover:bg-gray-100 cursor-pointer"
                                                title="Edit Subcategory Name"
                                              >
                                                <Pencil className="h-3 w-3" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  openStatusModal("subcategory", catId, sub)
                                                }
                                                className="rounded border border-border bg-white px-2 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/5 cursor-pointer"
                                              >
                                                Status
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  handleDeactivateSubCategory(catId, sub)
                                                }
                                                className="rounded p-1 text-rose-500 hover:bg-rose-50 cursor-pointer"
                                                title="Deactivate Subcategory"
                                              >
                                                <Trash2 className="h-3 w-3" />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Single Unified Create Category / Subcategory Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">
                {createMode === "category" ? "Create Category" : "Add Subcategory"}
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setCreateMode("category")}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  createMode === "category"
                    ? "bg-white text-fg shadow-xs"
                    : "text-gray-500 hover:text-fg"
                }`}
              >
                New Category
              </button>
              <button
                type="button"
                onClick={() => setCreateMode("subcategory")}
                className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  createMode === "subcategory"
                    ? "bg-white text-fg shadow-xs"
                    : "text-gray-500 hover:text-fg"
                }`}
              >
                Add Subcategory
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              {createMode === "subcategory" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg">
                    Parent Category
                  </label>
                  <select
                    required
                    value={createForm.categoryId}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, categoryId: e.target.value }))
                    }
                    className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id || c.id} value={c._id || c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">
                  {createMode === "category" ? "Category Name" : "Subcategory Name"}
                </label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder={
                    createMode === "category" ? "e.g. Technology" : "e.g. AI & Machine Learning"
                  }
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                />
              </div>

              {createMode === "category" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-fg">
                      Subcategories (optional, comma-separated)
                    </label>
                    <input
                      type="text"
                      value={createForm.subCategoriesText}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, subCategoriesText: e.target.value }))
                      }
                      placeholder="e.g. AI, SaaS, Cloud"
                      className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-fg">Status</label>
                    <select
                      value={createForm.status}
                      onChange={(e) => setCreateForm((p) => ({ ...p, status: e.target.value }))}
                      className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                    >
                      <option value="APPROVED">APPROVED</option>
                      <option value="PENDING">PENDING</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-fg">
                    <input
                      type="checkbox"
                      checked={createForm.isActive}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, isActive: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-border text-primary"
                    />
                    Active
                  </label>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? "Saving..."
                    : createMode === "category"
                    ? "Create Category"
                    : "Add Subcategory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">
                Update {statusModal.type === "category" ? "Category" : "Subcategory"} Status
              </h2>
              <button
                type="button"
                onClick={() => setStatusModal((p) => ({ ...p, open: false }))}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateStatus} className="mt-4 space-y-4">
              <p className="text-xs text-gray-500">
                Target: <span className="font-semibold text-fg">{statusModal.name}</span>
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">Status</label>
                <select
                  value={statusModal.status}
                  onChange={(e) => setStatusModal((p) => ({ ...p, status: e.target.value }))}
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                >
                  <option value="APPROVED">APPROVED</option>
                  <option value="PENDING">PENDING</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
              {statusModal.type === "subcategory" && (
                <label className="flex items-center gap-2 text-xs font-medium text-fg">
                  <input
                    type="checkbox"
                    checked={statusModal.isActive}
                    onChange={(e) => setStatusModal((p) => ({ ...p, isActive: e.target.checked }))}
                    className="h-4 w-4 rounded border-border text-primary"
                  />
                  Active
                </label>
              )}
              {statusModal.type === "category" &&
                statusModal.status === "APPROVED" &&
                statusModal.subCategories.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-border bg-gray-50 p-3">
                    <label className="flex items-center gap-2 text-xs font-semibold text-fg">
                      <input
                        type="checkbox"
                        checked={statusModal.approveAllSubCategories}
                        onChange={(e) =>
                          setStatusModal((p) => ({
                            ...p,
                            approveAllSubCategories: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-border text-primary"
                      />
                      Approve all subcategories
                    </label>
                    {!statusModal.approveAllSubCategories && (
                      <div className="max-h-32 space-y-1.5 overflow-y-auto pt-1">
                        {statusModal.subCategories.map((sub) => {
                          const subId = String(sub._id || sub.id);
                          const checked = statusModal.approvedSubCategoryIds.includes(subId);
                          return (
                            <label
                              key={subId}
                              className="flex items-center gap-2 text-xs text-gray-700"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  setStatusModal((p) => ({
                                    ...p,
                                    approvedSubCategoryIds: e.target.checked
                                      ? [...p.approvedSubCategoryIds, subId]
                                      : p.approvedSubCategoryIds.filter((id) => id !== subId),
                                  }));
                                }}
                                className="h-3.5 w-3.5 rounded border-border text-primary"
                              />
                              <span>{sub.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">
                  Admin Review Notes
                </label>
                <textarea
                  rows={2}
                  value={statusModal.adminReviewNotes}
                  onChange={(e) =>
                    setStatusModal((p) => ({ ...p, adminReviewNotes: e.target.value }))
                  }
                  placeholder="Optional review notes..."
                  className="w-full rounded-xl border border-border px-3 py-2 text-xs text-fg focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModal((p) => ({ ...p, open: false }))}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusSubmitting}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {statusSubmitting ? "Updating..." : "Update Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Name Modal */}
      {editModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">
                Edit {editModal.type === "category" ? "Category" : "Subcategory"} Name
              </h2>
              <button
                type="button"
                onClick={() => setEditModal((p) => ({ ...p, open: false }))}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateName} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg">
                  {editModal.type === "category" ? "Category Name" : "Subcategory Name"}
                </label>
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
                  onClick={() => setEditModal((p) => ({ ...p, open: false }))}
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

export default AdminCategoryListing;


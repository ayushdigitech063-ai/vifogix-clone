import { useState } from "react";
import { Plus, Search, Tag, X } from "lucide-react";
import { categorySchema } from "../../schemas/category.schema";

const INITIAL_CATEGORIES = [];

const CategoryListing = () => {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    perLinkPrice: "",
    minQuantity: "",
    maxQuantity: "",
    status: "Active",
  });

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const handleOpenModal = () => {
    setErrors({});
    setFormData({
      name: "",
      perLinkPrice: "",
      minQuantity: "",
      maxQuantity: "",
      status: "Active",
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = categorySchema.safeParse(formData);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    const newCategory = {
      id: Date.now().toString(),
      name: parsed.data.name,
      perLinkPrice: parsed.data.perLinkPrice,
      minQuantity: parsed.data.minQuantity,
      maxQuantity: parsed.data.maxQuantity,
      status: parsed.data.status,
    };

    setCategories((prev) => [newCategory, ...prev]);
    setErrors({});
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Categories</h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage SEO activity categories, per link pricing, and quantity limits.
          </p>
        </div>
        <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleOpenModal}
          className="iinline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-90 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Category
        </button>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search category (SEO activity)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Category Name (SEO Activity)</th>
                <th className="px-5 py-3.5">Per Link Price</th>
                <th className="px-5 py-3.5">Minimum Quantity</th>
                <th className="px-5 py-3.5">Maximum Quantity</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Tag className="h-8 w-8 text-slate-300" />
                      <p className="text-xs font-medium text-slate-500">No categories found</p>
                      <p className="text-[11px] text-slate-400">
                        Click &quot;Create Category&quot; to add your first SEO activity category.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{cat.name}</td>
                    <td className="px-5 py-3.5 text-slate-700">${cat.perLinkPrice}</td>
                    <td className="px-5 py-3.5 text-slate-700">{cat.minQuantity}</td>
                    <td className="px-5 py-3.5 text-slate-700">{cat.maxQuantity}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          cat.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {cat.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Create Category</h2>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Category Name (SEO Activity)
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Guest Posting"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Per Link Price ($)
                </label>
                <input
                  type="number"
                  name="perLinkPrice"
                  min="0"
                  step="0.01"
                  value={formData.perLinkPrice}
                  onChange={handleChange}
                  placeholder="e.g. 25"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
                {errors.perLinkPrice && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.perLinkPrice}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Minimum Quantity
                  </label>
                  <input
                    type="number"
                    name="minQuantity"
                    min="1"
                    value={formData.minQuantity}
                    onChange={handleChange}
                    placeholder="e.g. 1"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  {errors.minQuantity && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.minQuantity}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Maximum Quantity
                  </label>
                  <input
                    type="number"
                    name="maxQuantity"
                    min="1"
                    value={formData.maxQuantity}
                    onChange={handleChange}
                    placeholder="e.g. 100"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  {errors.maxQuantity && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.maxQuantity}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                {errors.status && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.status}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryListing;

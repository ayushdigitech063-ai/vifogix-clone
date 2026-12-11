import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Loader2,
  Globe,
  Upload,
} from "lucide-react";
import {
  getAdminInhouseWebsites,
  createAdminInhouseWebsite,
  updateAdminInhouseWebsite,
  deleteAdminInhouseWebsite,
  getMainCategories,
  getSubCategoriesByCategory,
  getCountriesDropdown,
  getLanguagesDropdown,
} from "../../services/websiteService";
import { useToast } from "../../hooks/useToast";

const INITIAL_FORM = {
  domain: "",
  category: "",
  subCategories: [],
  categories: [],
  countries: [],
  languages: [],
  price: "",
  contentWritingPrice: "",
  linkInsertionPrice: "",
  turnaroundDays: "3",
  maxLinksAllowed: "2",
  linkType: "DoFollow",
  samplePostUrl: "",
  description: "",
  mozDA: "",
  ahrefsDR: "",
  semrushAS: "",
  monthlyTraffic: "",
  semrushTraffic: "",
  ahrefsTraffic: "",
  followedBacklinks: "",
  noFollowedBacklinks: "",
  domainAge: "",
  totalDeals: "",
  allowAdult: false,
  allowGambling: false,
  allowCasinoBetting: false,
  showOnLandingPage: false,
  status: "ACTIVE",
};

const AdminInHouseWebsites = () => {
  const toast = useToast();
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  const [categoriesList, setCategoriesList] = useState([]);
  const [subCategoriesList, setSubCategoriesList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [languagesList, setLanguagesList] = useState([]);

  const fetchWebsites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminInhouseWebsites();
      const list =
        res?.data?.websites ||
        res?.data?.docs ||
        (Array.isArray(res?.data) ? res.data : []);
      setWebsites(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || "Failed to load in-house websites.");
      setWebsites([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchWebsites();
    getMainCategories()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setCategoriesList(list.map((c) => c.name || c).filter(Boolean));
      })
      .catch(() => {});
    getCountriesDropdown()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data?.countries || res?.data || [];
        setCountriesList(list.map((c) => c.name || c).filter(Boolean));
      })
      .catch(() => {});
    getLanguagesDropdown()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data?.languages || res?.data || [];
        setLanguagesList(list.map((l) => l.name || l).filter(Boolean));
      })
      .catch(() => {});
  }, [fetchWebsites]);

  useEffect(() => {
    if (!form.category) {
      setSubCategoriesList([]);
      return;
    }
    getSubCategoriesByCategory(form.category)
      .then((subs) => setSubCategoriesList(Array.isArray(subs) ? subs : []))
      .catch(() => setSubCategoriesList([]));
  }, [form.category]);

  const openCreateModal = () => {
    setEditingSlug(null);
    setForm(INITIAL_FORM);
    setThumbnailFile(null);
    setThumbnailPreview("");
    setModalOpen(true);
  };

  const openEditModal = (site) => {
    setEditingSlug(site.slug || site._id);
    const allCountries = [site.country, ...(site.otherCountries || [])].filter(Boolean);
    setForm({
      domain: site.domain || "",
      category: "",
      subCategories: [],
      categories: Array.isArray(site.categories) ? site.categories : [],
      countries: allCountries,
      languages: Array.isArray(site.languages) ? site.languages : [],
      price: site.price ?? "",
      contentWritingPrice: site.contentWritingPrice ?? "0",
      linkInsertionPrice: site.linkInsertionPrice ?? "",
      turnaroundDays: site.turnaroundDays ?? "3",
      maxLinksAllowed: site.maxLinksAllowed ?? "2",
      linkType: site.linkType || "DoFollow",
      samplePostUrl: site.samplePostUrl || "",
      description: site.description || "",
      mozDA: site.mozDA ?? "",
      ahrefsDR: site.ahrefsDR ?? "",
      semrushAS: site.semrushAS ?? "",
      monthlyTraffic: site.monthlyTraffic || "",
      semrushTraffic: site.semrushTraffic || "",
      ahrefsTraffic: site.ahrefsTraffic || "",
      followedBacklinks: site.followedBacklinks || "",
      noFollowedBacklinks: site.noFollowedBacklinks || "",
      domainAge: site.domainAge || "",
      totalDeals: site.totalDeals ?? "0",
      allowAdult: Boolean(site.allowAdult),
      allowGambling: Boolean(site.allowGambling),
      allowCasinoBetting: Boolean(site.allowCasinoBetting),
      showOnLandingPage: Boolean(site.showOnLandingPage),
      status: site.status || "ACTIVE",
    });
    setThumbnailFile(null);
    setThumbnailPreview(site.thumbnail || "");
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "category" ? { subCategories: [] } : {}),
    }));
  };

  const toggleArrayItem = (field, item) => {
    if (!item) return;
    setForm((prev) => {
      const list = prev[field] || [];
      const exists = list.includes(item);
      return {
        ...prev,
        [field]: exists ? list.filter((x) => x !== item) : [...list, item],
      };
    });
  };

  const buildCategories = () => {
    const groups = [...(form.categories || [])];
    const cat = form.category.trim();
    if (cat) {
      const idx = groups.findIndex((g) => g.category.toLowerCase() === cat.toLowerCase());
      if (idx >= 0) {
        groups[idx] = {
          category: groups[idx].category,
          subCategories: Array.from(new Set([...(groups[idx].subCategories || []), ...form.subCategories])),
        };
      } else {
        groups.push({ category: cat, subCategories: form.subCategories });
      }
    }
    return groups;
  };

  const handleAddCategoryGroup = () => {
    if (!form.category.trim()) {
      toast.error("Select a category first.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      categories: buildCategories(),
      category: "",
      subCategories: [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const categories = buildCategories();
    if (categories.length === 0) {
      toast.error("Please select at least 1 category.");
      return;
    }
    if (form.countries.length === 0) {
      toast.error("Please select at least 1 country.");
      return;
    }
    if (form.languages.length === 0) {
      toast.error("Please select at least 1 language.");
      return;
    }

    const fd = new FormData();
    if (!editingSlug) fd.append("domain", form.domain.trim());
    if (editingSlug) fd.append("status", form.status);
    fd.append("categories", JSON.stringify(categories));
    fd.append("countries", JSON.stringify(form.countries));
    fd.append("languages", JSON.stringify(form.languages));
    fd.append("price", String(form.price));
    fd.append("contentWritingPrice", String(form.contentWritingPrice || 0));
    if (form.linkInsertionPrice !== "") fd.append("linkInsertionPrice", String(form.linkInsertionPrice));
    fd.append("turnaroundDays", String(form.turnaroundDays || 3));
    fd.append("maxLinksAllowed", String(form.maxLinksAllowed || 2));
    fd.append("linkType", form.linkType || "DoFollow");
    if (form.samplePostUrl.trim()) fd.append("samplePostUrl", form.samplePostUrl.trim());
    if (form.description.trim()) fd.append("description", form.description.trim());
    if (form.mozDA !== "") fd.append("mozDA", String(form.mozDA));
    if (form.ahrefsDR !== "") fd.append("ahrefsDR", String(form.ahrefsDR));
    if (form.semrushAS !== "") fd.append("semrushAS", String(form.semrushAS));
    if (form.monthlyTraffic.trim()) fd.append("monthlyTraffic", form.monthlyTraffic.trim());
    if (form.semrushTraffic.trim()) fd.append("semrushTraffic", form.semrushTraffic.trim());
    if (form.ahrefsTraffic.trim()) fd.append("ahrefsTraffic", form.ahrefsTraffic.trim());
    if (form.followedBacklinks.trim()) fd.append("followedBacklinks", form.followedBacklinks.trim());
    if (form.noFollowedBacklinks.trim()) fd.append("noFollowedBacklinks", form.noFollowedBacklinks.trim());
    if (form.domainAge.trim()) fd.append("domainAge", form.domainAge.trim());
    fd.append("totalDeals", String(form.totalDeals || 0));
    fd.append("allowAdult", String(Boolean(form.allowAdult)));
    fd.append("allowGambling", String(Boolean(form.allowGambling)));
    fd.append("allowCasinoBetting", String(Boolean(form.allowCasinoBetting)));
    fd.append("showOnLandingPage", String(Boolean(form.showOnLandingPage)));
    if (thumbnailFile) fd.append("thumbnail", thumbnailFile);

    setSaving(true);
    try {
      if (editingSlug) {
        await updateAdminInhouseWebsite(editingSlug, fd);
        toast.success("In-house website updated.");
      } else {
        await createAdminInhouseWebsite(fd);
        toast.success("In-house website created.");
      }
      setModalOpen(false);
      fetchWebsites();
    } catch (err) {
      toast.error(err.message || "Failed to save in-house website.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug) => {
    if (!window.confirm(`Delete in-house website ${slug}?`)) return;
    setDeletingSlug(slug);
    try {
      await deleteAdminInhouseWebsite(slug);
      setWebsites((prev) => prev.filter((w) => (w.slug || w._id) !== slug));
      toast.success("In-house website deleted.");
    } catch (err) {
      toast.error(err.message || "Failed to delete in-house website.");
    } finally {
      setDeletingSlug(null);
    }
  };

  const filtered = websites.filter((w) =>
    !searchTerm.trim() || w.domain?.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">In-House Websites</h1>
          <p className="mt-1 text-xs text-gray-500">Manage admin in-house websites and landing page showcase.</p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add In-House Website
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-white p-4 shadow-xs">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by domain..."
            className="w-full rounded-xl border border-border bg-gray-50 py-2 pl-9 pr-3 text-xs text-fg focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Domain</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Metrics (DR/DA/AS)</th>
                <th className="px-5 py-3.5">Landing</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    <Globe className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                    <p>No in-house websites found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((site) => {
                  const slug = site.slug || site._id;
                  return (
                    <tr key={site._id || slug} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3.5 font-semibold text-fg">{site.domain}</td>
                      <td className="px-5 py-3.5 font-semibold text-fg">${site.price ?? 0}</td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {site.ahrefsDR ?? "—"} / {site.mozDA ?? "—"} / {site.semrushAS ?? "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {site.showOnLandingPage ? "Yes" : "No"}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(site)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-fg hover:bg-gray-50 cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingSlug === slug}
                          onClick={() => handleDelete(slug)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-border bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-fg">
                {editingSlug ? "Update In-House Website" : "Add In-House Website"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-fg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {!editingSlug ? (
                  <div>
                    <label className="block font-semibold text-fg mb-1">Domain *</label>
                    <input
                      name="domain"
                      value={form.domain}
                      onChange={handleChange}
                      placeholder="example.com"
                      required
                      className="w-full rounded-lg border border-border px-3 py-2"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block font-semibold text-fg mb-1">Status</label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-border px-3 py-2"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-fg mb-1">Thumbnail</label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-gray-50 px-3 py-2 font-semibold text-fg hover:bg-gray-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{thumbnailFile ? thumbnailFile.name : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setThumbnailFile(f);
                          setThumbnailPreview(URL.createObjectURL(f));
                        }
                      }}
                    />
                  </label>
                  {thumbnailPreview && (
                    <img src={thumbnailPreview} alt="Preview" className="mt-2 h-12 w-20 rounded object-cover border" />
                  )}
                </div>

                {/* Category & Subcategories */}
                <div>
                  <label className="block font-semibold text-fg mb-1">Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border px-3 py-2"
                  >
                    <option value="">Select Category</option>
                    {categoriesList.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-fg mb-1">Subcategories (Optional)</label>
                  <select
                    value=""
                    onChange={(e) => toggleArrayItem("subCategories", e.target.value)}
                    disabled={!form.category}
                    className="w-full rounded-lg border border-border px-3 py-2"
                  >
                    <option value="">Add Subcategory</option>
                    {subCategoriesList.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddCategoryGroup}
                    className="mt-1.5 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    + Add Category Group
                  </button>
                </div>

                {buildCategories().length > 0 && (
                  <div className="sm:col-span-2 flex flex-wrap gap-2">
                    {buildCategories().map((g) => (
                      <span key={g.category} className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 font-semibold text-primary">
                        {g.category}{g.subCategories?.length ? `: ${g.subCategories.join(", ")}` : ""}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              categories: p.categories.filter((x) => x.category !== g.category),
                              ...(p.category === g.category ? { category: "", subCategories: [] } : {}),
                            }))
                          }
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Countries & Languages */}
                <div>
                  <label className="block font-semibold text-fg mb-1">Countries *</label>
                  <select
                    value=""
                    onChange={(e) => toggleArrayItem("countries", e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2"
                  >
                    <option value="">Add Country</option>
                    {countriesList.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {form.countries.map((c) => (
                      <span key={c} className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5">
                        {c}
                        <button type="button" onClick={() => toggleArrayItem("countries", c)}><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-fg mb-1">Languages *</label>
                  <select
                    value=""
                    onChange={(e) => toggleArrayItem("languages", e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2"
                  >
                    <option value="">Add Language</option>
                    {languagesList.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {form.languages.map((l) => (
                      <span key={l} className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5">
                        {l}
                        <button type="button" onClick={() => toggleArrayItem("languages", l)}><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pricing & Terms */}
                <div>
                  <label className="block font-semibold text-fg mb-1">Price ($) *</label>
                  <input name="price" type="number" min="5" max="20000" required value={form.price} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Content Writing Price ($)</label>
                  <input name="contentWritingPrice" type="number" min="0" value={form.contentWritingPrice} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Link Insertion Price ($)</label>
                  <input name="linkInsertionPrice" type="number" min="0" value={form.linkInsertionPrice} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Turnaround Days</label>
                  <input name="turnaroundDays" type="number" min="1" max="30" value={form.turnaroundDays} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Max Links Allowed</label>
                  <input name="maxLinksAllowed" type="number" min="1" max="5" value={form.maxLinksAllowed} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Link Type</label>
                  <select name="linkType" value={form.linkType} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2">
                    <option value="DoFollow">DoFollow</option>
                    <option value="NoFollow">NoFollow</option>
                  </select>
                </div>

                {/* Metrics */}
                <div>
                  <label className="block font-semibold text-fg mb-1">Moz DA</label>
                  <input name="mozDA" type="number" min="0" max="100" value={form.mozDA} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Ahrefs DR</label>
                  <input name="ahrefsDR" type="number" min="0" max="100" value={form.ahrefsDR} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Semrush AS</label>
                  <input name="semrushAS" type="number" min="0" max="100" value={form.semrushAS} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Monthly Traffic</label>
                  <input name="monthlyTraffic" value={form.monthlyTraffic} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Semrush Traffic</label>
                  <input name="semrushTraffic" value={form.semrushTraffic} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Ahrefs Traffic</label>
                  <input name="ahrefsTraffic" value={form.ahrefsTraffic} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Followed Backlinks</label>
                  <input name="followedBacklinks" value={form.followedBacklinks} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">NoFollow Backlinks</label>
                  <input name="noFollowedBacklinks" value={form.noFollowedBacklinks} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Domain Age</label>
                  <input name="domainAge" value={form.domainAge} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div>
                  <label className="block font-semibold text-fg mb-1">Total Deals</label>
                  <input name="totalDeals" type="number" min="0" value={form.totalDeals} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-fg mb-1">Sample Post URL</label>
                  <input name="samplePostUrl" type="url" value={form.samplePostUrl} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-fg mb-1">Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handleChange} className="w-full rounded-lg border border-border px-3 py-2" />
                </div>

                <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="showOnLandingPage" checked={form.showOnLandingPage} onChange={handleChange} />
                    <span>Show on Landing Page</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="allowAdult" checked={form.allowAdult} onChange={handleChange} />
                    <span>Allow Adult</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="allowGambling" checked={form.allowGambling} onChange={handleChange} />
                    <span>Allow Gambling</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="allowCasinoBetting" checked={form.allowCasinoBetting} onChange={handleChange} />
                    <span>Allow Casino / Betting</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-border px-4 py-2 font-semibold text-fg">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2 font-semibold text-white disabled:opacity-60 cursor-pointer">
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingSlug ? "Update Website" : "Create Website"}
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

import { useState } from "react";
import { AlertCircle, DollarSign, Globe } from "lucide-react";
import { addWebsiteSchema } from "../../schemas/website.schema";
import { useToast } from "../../hooks/useToast";
import { submitWebsiteListing } from "../../services/websiteService";

const duplicateWebsiteSchema = addWebsiteSchema.pick({
  samplePostUrl: true,
  price: true,
  contentWritingPrice: true,
  linkInsertionPrice: true,
  turnaroundDays: true,
  maxLinksAllowed: true,
  linkType: true,
  allowAdult: true,
  allowGambling: true,
  allowCasinoBetting: true,
});

const DuplicateWebsiteForm = ({ domain, slug, onCancel, onSubmitSuccess }) => {
  const toast = useToast();
  const [form, setForm] = useState({
    samplePostUrl: "",
    price: "",
    contentWritingPrice: "",
    linkInsertionPrice: "",
    turnaroundDays: "3",
    maxLinksAllowed: "2",
    linkType: "DoFollow",
    adult: false,
    gambling: false,
    casinoOrBetting: false,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = duplicateWebsiteSchema.safeParse(form);
    if (!result.success) {
      const next = {};
      const fieldErrors = result.error.flatten().fieldErrors;
      for (const [key, msgs] of Object.entries(fieldErrors)) {
        if (msgs && msgs[0]) next[key] = msgs[0];
      }
      setErrors(next);
      toast.error("Please fill in all required fields accurately.");
      return;
    }

    const payload = {
      samplePostUrl: result.data.samplePostUrl?.trim() || null,
      price: Number(result.data.price),
      contentWritingPrice: Number(result.data.contentWritingPrice || 0),
      linkInsertionPrice:
        result.data.linkInsertionPrice !== "" && result.data.linkInsertionPrice !== null
          ? Number(result.data.linkInsertionPrice)
          : null,
      turnaroundDays: Number(result.data.turnaroundDays) || 3,
      maxLinksAllowed: Number(result.data.maxLinksAllowed) || 2,
      linkType: result.data.linkType || "DoFollow",
      allowAdult: form.adult,
      allowGambling: form.gambling,
      allowCasinoBetting: form.casinoOrBetting,
    };
   
    try {
      setIsSubmitting(true);
      const res = await submitWebsiteListing(slug, payload);
      toast.success("Website listing submitted successfully.");
      onSubmitSuccess?.(res);
    } catch (error) {
      toast.error(error?.message || "Failed to submit website listing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
        <p className="font-semibold flex items-center gap-2">
          <Globe className="h-4 w-4 text-amber-700" />
          <span>Domain already exists: {domain}</span>
        </p>
        <p className="mt-1 text-amber-800">
          This website is already listed in our database. Submit your commercial &amp; link
          guidelines below.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5">
        <div className="border-b border-border pb-3">
          <h2 className="text-base font-bold text-fg flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            Commercial &amp; Link Guidelines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Sample Published URL */}
          <div>
            <label htmlFor="dup-samplePostUrl" className="block text-xs font-semibold text-fg mb-1.5">
              Sample Published URL
            </label>
            <input
              id="dup-samplePostUrl"
              name="samplePostUrl"
              type="url"
              placeholder="https://example.com/sample-post"
              value={form.samplePostUrl}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.samplePostUrl ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.samplePostUrl && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.samplePostUrl}</span>
              </p>
            )}
          </div>

          {/* Accepted Topics (Optional) */}
          <div>
            <span className="block text-xs font-semibold text-fg mb-2.5">
              Accepted Topics (Optional)
            </span>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                <input
                  type="checkbox"
                  name="adult"
                  checked={Boolean(form.adult)}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span>Adult</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                <input
                  type="checkbox"
                  name="gambling"
                  checked={Boolean(form.gambling)}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span>Gambling</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                <input
                  type="checkbox"
                  name="casinoOrBetting"
                  checked={Boolean(form.casinoOrBetting)}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span>Casino or Betting Topics</span>
              </label>
            </div>
          </div>

          {/* Guest Post Publishing Price */}
          <div>
            <label htmlFor="dup-price" className="block text-xs font-semibold text-fg mb-1.5">
              Guest Post Publishing Price (₹ ) <span className="text-accent-red">*</span>
            </label>
            <input
              id="dup-price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 120"
              value={form.price}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.price ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.price && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.price}</span>
              </p>
            )}
          </div>

          {/* Article Writing Addon Price */}
          <div>
            <label
              htmlFor="dup-contentWritingPrice"
              className="block text-xs font-semibold text-fg mb-1.5"
            >
              Article Writing Addon Price (₹)
            </label>
            <input
              id="dup-contentWritingPrice"
              name="contentWritingPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 30"
              value={form.contentWritingPrice}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.contentWritingPrice ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.contentWritingPrice && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.contentWritingPrice}</span>
              </p>
            )}
          </div>

          {/* Link Insertion Price */}
          <div>
            <label
              htmlFor="dup-linkInsertionPrice"
              className="block text-xs font-semibold text-fg mb-1.5"
            >
              Link Insertion Price (₹)
            </label>
            <input
              id="dup-linkInsertionPrice"
              name="linkInsertionPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 50"
              value={form.linkInsertionPrice}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.linkInsertionPrice ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.linkInsertionPrice && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.linkInsertionPrice}</span>
              </p>
            )}
          </div>

          {/* Turnaround Days */}
          <div>
            <label
              htmlFor="dup-turnaroundDays"
              className="block text-xs font-semibold text-fg mb-1.5"
            >
              Turnaround Days <span className="text-accent-red">*</span>
            </label>
            <input
              id="dup-turnaroundDays"
              name="turnaroundDays"
              type="number"
              min="1"
              placeholder="e.g. 3"
              value={form.turnaroundDays}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.turnaroundDays ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.turnaroundDays && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.turnaroundDays}</span>
              </p>
            )}
          </div>

          {/* Max Links Allowed */}
          <div>
            <label
              htmlFor="dup-maxLinksAllowed"
              className="block text-xs font-semibold text-fg mb-1.5"
            >
              Max Links Allowed <span className="text-accent-red">*</span>
            </label>
            <input
              id="dup-maxLinksAllowed"
              name="maxLinksAllowed"
              type="number"
              min="1"
              placeholder="e.g. 2"
              value={form.maxLinksAllowed}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                errors.maxLinksAllowed ? "border-accent-red" : "border-border"
              }`}
            />
            {errors.maxLinksAllowed && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.maxLinksAllowed}</span>
              </p>
            )}
          </div>

          {/* Link Rel Attribute */}
          <div>
            <label htmlFor="dup-linkType" className="block text-xs font-semibold text-fg mb-1.5">
              Link Rel Attribute <span className="text-accent-red">*</span>
            </label>
            <select
              id="dup-linkType"
              name="linkType"
              value={form.linkType}
              onChange={handleChange}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="DoFollow">DoFollow</option>
              <option value="NoFollow">NoFollow</option>
              <option value="Sponsored">Sponsored</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border bg-white px-5 py-2.5 text-xs font-semibold text-fg hover:bg-gray-50 cursor-pointer"
          >
            Back to Full Form
          </button>
        )}
        <button
          type="submit"
          className="rounded-xl bg-primary px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-90 cursor-pointer"
        >
          Submit Offer
        </button>
      </div>
    </form>
  );
};

export default DuplicateWebsiteForm;

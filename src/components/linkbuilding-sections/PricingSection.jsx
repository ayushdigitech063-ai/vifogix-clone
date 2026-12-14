// PricingSection.jsx
import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeading from "../sheared/SectionHeading";
import { singleLink } from "../../data/linkbuilding";
import { listPublicPackages } from "../../services/packageService";

const PricingSection = () => {
  const [packagePlans, setPackagePlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchPackages = async () => {
      try {
        const res = await listPublicPackages();
        if (!active) return;
        const list = res?.data?.packages || res?.data || (Array.isArray(res) ? res : []);
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list
            .filter((p) => p.isActive !== false)
            .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1))
            .map((p) => ({
              slug:
                p.slug ||
                p._id ||
                p.id ||
                (p.name || "package").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              raw: p,
              name: p.name,
              price: p.isCustomPrice
                ? p.customPriceLabel || "Custom"
                : typeof p.price === "number"
                ? `₹${p.price}`
                : p.price || "₹0",
              period: p.isCustomPrice ? "" : p.billingCycle || "/mo",
              audience: p.tagline || "",
              featured: Boolean(p.isPopular),
              features: Array.isArray(p.features) && p.features.length > 0
                ? p.features
                : Array.isArray(p.activities)
                ? p.activities.map((a) => `${a.monthlyCount ?? 0} ${a.activityName}`)
                : [],
            }));

          setPackagePlans(mapped);
        } else {
          setPackagePlans([]);
        }
      } catch {
        if (active) setPackagePlans([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPackages();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-cream py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="Pricing"
          title="Affordable Link Building Packages With Transparent Pricing"
          description="Every plan includes a free SEO audit and 24/7 support. No setup fee. No contract."
        />

        {loading ? (
          <div className="py-12 text-center text-sm text-muted">
            Loading packages...
          </div>
        ) : packagePlans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white py-12 text-center text-sm font-medium text-muted">
            No packages found
          </div>
        ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {packagePlans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-xl border p-6 ${
                plan.featured ? "border-navy-900 bg-navy-900 text-white shadow-lg" : "border-border bg-white text-fg"
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-6 rounded-full bg-accent-yellow px-3 py-0.5 text-xs font-bold text-fg">
                  Most popular
                </span>
              )}
              <p className={`text-sm font-bold uppercase tracking-wider ${plan.featured ? "text-white/80" : "text-muted"}`}>{plan.name}</p>
              <p className={`mt-2 text-4xl font-bold ${plan.featured ? "text-accent-yellow" : "text-fg"}`}>
                {plan.price}
                <span className={`text-base font-medium ${plan.featured ? "text-white/70" : "text-muted"}`}>{plan.period}</span>
              </p>
              <p className={`mt-1 text-sm ${plan.featured ? "text-white/70" : "text-muted"}`}>{plan.audience}</p>

              <ul className="my-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-start gap-2 text-sm ${plan.featured ? "text-white/90" : "text-fg"}`}>
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? "text-accent-yellow" : "text-primary"}`} /> {f}
                  </li>
                ))}
              </ul>

              <Link
                to={`/link-building-services/${
                  plan.slug ||
                  (plan.name || "package").toLowerCase().replace(/[^a-z0-9]+/g, "-")
                }`}
                state={{ packageData: plan.raw || plan }}
                className={`rounded-lg px-4 py-2.5 text-center text-sm font-semibold ${
                  plan.featured
                    ? "bg-primary text-white hover:bg-primary-light"
                    : "border border-border text-fg hover:border-primary-light hover:text-primary"
                }`}
              >
                Get Started
              </Link>
            </article>
          ))}
        </div>
        )}

        {/* Single link */}
        <div className="mt-10 flex flex-col items-start gap-6 rounded-xl border border-border bg-surface p-6 md:flex-row md:items-center md:p-8">
          <div className="rounded-xl bg-primary px-6 py-4 text-center text-white">
            <p className="text-3xl font-bold">{singleLink.price}</p>
            <p className="text-xs uppercase tracking-wide opacity-80">Starting price</p>
          </div>
          <div className="flex-1">
            <h3>{singleLink.title}</h3>
            <p className="mt-1 text-sm text-muted">{singleLink.description}</p>
          </div>
          <Link
            to="/marketplace"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-light"
          >
            Explore Marketplace
          </Link>
        </div>
        <p className="mt-4 text-center text-sm text-muted">{singleLink.bulk}</p>
      </div>
    </section>
  );
};

export default PricingSection;

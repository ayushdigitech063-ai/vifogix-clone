import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Gauge, ShieldCheck, Loader2 } from "lucide-react";
import { getPublicInhouseWebsites } from "../../services/websiteService";

const InHouseSites = () => {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchSites = async () => {
      try {
        const res = await getPublicInhouseWebsites();
        if (!active) return;
        const rawData = res?.data;
        const list = Array.isArray(rawData)
          ? rawData
          : rawData?.projects ||
            rawData?.portfolios ||
            rawData?.portfolio ||
            rawData?.portfolioList ||
            rawData?.websites ||
            rawData?.items ||
            rawData?.docs ||
            rawData?.results ||
            (rawData && typeof rawData === "object"
              ? Object.values(rawData).find((v) => Array.isArray(v))
              : null) ||
            (Array.isArray(res) ? res : []);

        if (Array.isArray(list)) {
          const mapped = [...list]
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((item, idx) => ({
              id: item._id || item.id || idx,
              slug: item.slug || item._id || item.id || "",
              title: item.title || item.domain || "In-House Website",
              domain: item.domain || item.displayDomain || item.domainUrl || "",
              url: item.domain ? `https://${item.domain}` : item.domainUrl || "#",
              description: item.description || "",
              category: item.categories?.[0]?.category || item.category || "General",
              subCategory: item.categories?.[0]?.subCategories?.[0] || item.subCategory || null,
              image: item.thumbnail || "",
              inhouse: {
                DA: item.mozDA ?? item.inhouse?.DA ?? "—",
                PA: item.ahrefsDR ?? item.inhouse?.PA ?? "—",
                SS: item.semrushAS ?? item.inhouse?.SS ?? "—",
              },
            }));
          setSites(mapped);
        }
      } catch {
        if (active) setSites([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSites();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-[70vh] bg-cream py-12 font-sans sm:py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            In-House Network
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            In House Sites
          </h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Explore our verified in-house publications with high authority metrics and fast editorial turnaround.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-xs font-medium text-gray-500">Loading in-house sites...</span>
          </div>
        ) : sites.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-white p-12 text-center">
            <p className="text-sm font-medium text-gray-500">No in-house sites available right now.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <div
                key={site.id}
                className="group overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-44 w-full overflow-hidden bg-gray-100">
                  {site.image ? (
                    <img
                      src={site.image}
                      alt={site.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No Preview
                    </div>
                  )}
                  <div className="absolute right-3 top-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <Gauge className="h-3 w-3" />
                      {site.category}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3
                      className="min-w-0 truncate text-lg font-bold text-fg transition-colors group-hover:text-primary"
                      title={site.domain}
                    >
                      <Link
                        to={`/website/${site.slug}`}
                        className="hover:underline"
                      >
                        {site.domain}
                      </Link>
                    </h3>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 p-1 text-gray-400 transition-colors hover:text-primary"
                      title={`Visit ${site.domain}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>

                  <p className="mb-3 font-mono text-xs font-medium text-primary">{site.title}</p>

                  <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                    {site.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">DA</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.DA}</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">PA</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.PA}</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-emerald-100 bg-emerald-50/70 p-1.5">
                      <span className="text-[10px] font-medium text-emerald-800">SS</span>
                      <span className="text-xs font-bold text-emerald-700">{site.inhouse.SS}</span>
                    </div>
                  </div>

                  {site.subCategory && (
                    <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-gray-500">
                      <span className="rounded bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                        {site.subCategory}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default InHouseSites;

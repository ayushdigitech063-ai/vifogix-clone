import { BarChart3, Users, Search, CalendarDays, Link2, Handshake, Gauge } from "lucide-react";

const MetricsBreakdown = ({ site }) => {
  const dr = site.ahrefsDR ?? site.dr ?? 0;
  const da = site.mozDA ?? site.da ?? 0;
  const asScore = site.semrushAS ?? site.as ?? 0;

  const summaryCards = [
    { label: "Monthly Traffic", value: site.monthlyTraffic || "—", icon: BarChart3 },
    { label: "Ahrefs Traffic", value: site.ahrefsTraffic || "—", icon: Users },
    { label: "Semrush Traffic", value: site.semrushTraffic || "—", icon: Search },
    {
      label: "Backlinks",
      value: `${site.followedBacklinks ?? 0} / ${site.noFollowedBacklinks ?? 0}`,
      hint: "followed / nofollow",
      icon: Link2,
    },
    { label: "Domain Age", value: site.domainAge || "—", icon: CalendarDays },
    { label: "Total Deals", value: site.totalDeals ?? 0, icon: Handshake },
  ];

  const scoreBars = [
    { label: "Domain Rating", short: "DR", score: dr, color: "#7C3AED", bg: "bg-violet-100", text: "text-violet-700" },
    { label: "Domain Authority", short: "DA", score: da, color: "#06B6D4", bg: "bg-cyan-100", text: "text-cyan-700" },
    { label: "Authority Score", short: "AS", score: asScore, color: "#F59E0B", bg: "bg-amber-100", text: "text-amber-700" },
  ];

  return (
    <section
      id="metrics"
      className="scroll-mt-36 rounded-3xl border border-[#E3EBFA] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.22)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
          <Gauge className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold leading-tight tracking-tight text-[#0F1B3D] sm:text-xl">
            SEO Metrics
          </h2>
          <p className="text-xs font-medium text-[#334155]">Authority &amp; Traffic</p>
        </div>
      </div>

      {/* Score bars */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {scoreBars.map((bar) => {
          const has = Number(bar.score) > 0;
          return (
            <div key={bar.label} className="rounded-2xl border border-[#E3EBFA] bg-[#F8FAFF] p-4">
              <div className="flex items-center justify-between">
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${bar.bg} ${bar.text}`}>
                  {bar.short}
                </span>
                <span className="text-sm font-extrabold text-[#0F1B3D]">
                  {has ? `${bar.score}/100` : "N/A"}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-[#334155]">{bar.label}</p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, Number(bar.score) || 0))}%`,
                    backgroundColor: bar.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary tiles */}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center gap-3 rounded-2xl border border-[#E3EBFA] bg-white p-3.5 transition hover:border-[#2056B5]/40 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#334155]">{card.label}</p>
                <p className="truncate text-sm font-extrabold text-[#0F1B3D]" title={String(card.value)}>
                  {card.value}
                </p>
                {card.hint && <p className="text-[10px] text-[#475569]">{card.hint}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MetricsBreakdown;
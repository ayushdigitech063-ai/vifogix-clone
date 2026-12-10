const MetricsBreakdown = ({ site }) => {
  const dr = site.ahrefsDR ?? site.dr ?? 0;
  const da = site.mozDA ?? site.da ?? 0;
  const asScore = site.semrushAS ?? site.as ?? 0;

  const summaryCards = [
    { label: "Monthly Traffic", value: site.monthlyTraffic || "—" },
    { label: "Ahrefs Traffic", value: site.ahrefsTraffic || "—" },
    { label: "Semrush Traffic", value: site.semrushTraffic || "—" },
    {
      label: "Backlinks",
      value: `${site.followedBacklinks ?? 0} followed / ${site.noFollowedBacklinks ?? 0} nofollow`,
    },
    { label: "Domain Age", value: site.domainAge || "—" },
    { label: "Total Deals", value: site.totalDeals ?? 0 },
  ];

  const scoreBars = [
    { label: "Domain Rating (DR)", score: dr },
    { label: "Domain Authority (DA)", score: da },
    { label: "Authority Score (AS)", score: asScore },
  ];

  return (
    <section
      id="metrics"
      className="scroll-mt-36 rounded-2xl border border-border bg-white p-4 shadow-xs sm:p-5"
    >
      <h2 className="text-xs font-bold uppercase tracking-wider text-fg">
        SEO METRICS <span className="font-semibold text-gray-500">- Authority &amp; Traffic</span>
      </h2>

      {/* Compact 3-column metrics grid */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-border bg-gray-50/50 px-3 py-2"
          >
            <p className="text-[11px] font-medium text-gray-500">{card.label}</p>
            <p className="mt-0.5 truncate text-xs font-bold text-fg" title={String(card.value)}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Bottom 3-column score bars */}
      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {scoreBars.map((bar) => (
          <div
            key={bar.label}
            className="rounded-xl border border-border bg-gray-50/50 px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate font-medium text-gray-500">{bar.label}</span>
              <span className="shrink-0 font-bold text-fg">{bar.score} / 100</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min(100, Math.max(0, Number(bar.score) || 0))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MetricsBreakdown;

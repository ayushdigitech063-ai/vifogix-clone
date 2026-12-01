// src/components/marketplace-sections/ResultsToolbar.jsx
import { sortOptions } from "../../data/filterOptions";

const ResultsToolbar = ({ count, sort, onSortChange }) => (
  <div className="mb-5 mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
    <p className="text-sm text-muted">
      <span className="font-semibold text-fg">{count.toLocaleString()}</span> websites found
    </p>

    <label className="flex w-full items-center justify-between gap-2 text-sm text-muted sm:w-auto sm:justify-start">
      <span className="shrink-0">Sort by</span>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary-light sm:flex-initial"
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  </div>
);

export default ResultsToolbar;
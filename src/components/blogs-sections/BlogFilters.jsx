const BlogFilters = ({
  categories = [],
  activeCategory = "All",
  onSelectCategory,
  sort = "newest",
  onSortChange,
}) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      {/* Category Pills */}
      <div className="flex w-full min-w-0 flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto sm:flex-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {categories.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                isActive
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white text-gray-600 hover:border-primary hover:text-primary"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Sort Select */}
      <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-auto sm:justify-start">
        <label htmlFor="blog-sort" className="text-xs font-medium text-gray-500 whitespace-nowrap">
          Sort by:
        </label>
        <select
          id="blog-sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:flex-initial"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="a-z">Title A–Z</option>
        </select>
      </div>
    </div>
  );
};

export default BlogFilters;

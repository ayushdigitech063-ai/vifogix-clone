// src/components/marketplace-sections/WebsiteListing.jsx
import { useRef, useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, AlertCircle } from "lucide-react";
import { websites as mockWebsites } from "../../data/websites";
import { useWebsiteFilters } from "../../hooks/useWebsiteFilters";
import { getMarketplaceWebsites, getMainCategories, getSubCategoriesByCategory } from "../../services/websiteService";
import { getMyWishlistedIds } from "../../services/wishlistService";
import { useAuth } from "../../hooks/useAuth";
import SectionHeading from "../sheared/SectionHeading";
import CategoryChips from "./CategoryChips";
import ResultsToolbar from "./ResultsToolbar";
import WebsiteCard from "./WebsiteCard";
import FilterModal from "./FilterModal";
import Pagination from "./Pagination";

const PAGE_SIZE = 8;

const toSlug = (val) =>
  String(val || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

const WebsiteListing = () => {
  const { category, subcategory } = useParams();
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // API State
  const { isAuthenticated, user } = useAuth();
  const [apiWebsites, setApiWebsites] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiCategories, setApiCategories] = useState(["All"]);
  const [subCategoriesList, setSubCategoriesList] = useState([]);
  const [subCategoriesLoading, setSubCategoriesLoading] = useState(false);
  const [activeSubCategory, setActiveSubCategory] = useState("All");
  const [isResolvingUrl, setIsResolvingUrl] = useState(Boolean(category));

  // Fetch wishlisted IDs if logged in as buyer
  useEffect(() => {
    let mounted = true;
    if (isAuthenticated && user?.role?.toUpperCase() === "BUYER") {
      getMyWishlistedIds()
        .then((ids) => {
          if (mounted && Array.isArray(ids)) {
            setWishlistIds(new Set(ids));
          }
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, user?.role]);

  const handleWishlistToggle = (websiteId, isWishlisted) => {
    setWishlistIds((prev) => {
      const updated = new Set(prev);
      if (isWishlisted) {
        updated.add(websiteId);
      } else {
        updated.delete(websiteId);
      }
      return updated;
    });
  };

  // Local fallback filters hook for fallback/sorting
  const { filters, categories: hookCategories, results, activeCount, updateFilters, clearFilters } =
    useWebsiteFilters(apiWebsites.length > 0 ? apiWebsites : mockWebsites);

  // Fetch Categories from Backend API
  useEffect(() => {
    let mounted = true;
    const fetchCats = async () => {
      try {
        const cats = await getMainCategories();
        if (mounted && Array.isArray(cats) && cats.length > 0) {
          setApiCategories(["All", ...cats]);
          if (category) {
            const matchedCat = cats.find((c) => toSlug(c) === toSlug(decodeURIComponent(category)));
            if (matchedCat) {
              updateFilters({ category: matchedCat });
              if (!subcategory) {
                setIsResolvingUrl(false);
              }
            } else {
              setIsResolvingUrl(false);
            }
          }
        } else if (mounted) {
          setIsResolvingUrl(false);
        }
      } catch (err) {
        // Fallback to hook categories if categories endpoint fails
        void err;
        if (mounted) setIsResolvingUrl(false);
      }
    };
    fetchCats();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch Subcategories when selected category changes
  useEffect(() => {
    let mounted = true;
    setActiveSubCategory("All");
    if (!filters.category || filters.category === "All") {
      setSubCategoriesList([]);
      return;
    }

    const fetchSubs = async () => {
      setSubCategoriesLoading(true);
      try {
        const subs = await getSubCategoriesByCategory(filters.category);
        if (mounted) {
          setSubCategoriesList(Array.isArray(subs) && subs.length > 0 ? ["All", ...subs] : []);
          if (subcategory && Array.isArray(subs)) {
            const matchedSub = subs.find((s) => toSlug(s) === toSlug(decodeURIComponent(subcategory)));
            if (matchedSub) {
              setActiveSubCategory(matchedSub);
            }
          }
        }
      } catch (err) {
        void err;
        if (mounted) setSubCategoriesList([]);
      } finally {
        if (mounted) {
          setSubCategoriesLoading(false);
          setIsResolvingUrl(false);
        }
      }
    };

    fetchSubs();
    return () => {
      mounted = false;
    };
  }, [filters.category]);

  // Fetch Public Marketplace Listings from Backend API
  const fetchMarketplaceListings = useCallback(async () => {
    if (isResolvingUrl) return;
    try {
      const params = {
        page: 1,
        limit: 100, // Fetch top verified marketplace websites
      };
      if (filters.category && filters.category !== "All") {
        params.category = filters.category;
      }
      if (activeSubCategory && activeSubCategory !== "All") {
        params.subCategory = activeSubCategory;
      }
      const res = await getMarketplaceWebsites(params);
      const items = res?.data?.websites || res?.websites || [];
      if (items.length > 0) {
        setApiWebsites(items);
      } else {
        // If backend database has no active verified websites yet, fallback to mock data
        setApiWebsites(mockWebsites);
      }
    } catch (err) {
      console.error("Marketplace fetch error:", err);
      // Seamlessly fallback to mock websites on error so UI never breaks
      setApiWebsites(mockWebsites);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, [filters.category, activeSubCategory, isResolvingUrl]);

  useEffect(() => {
    if (isResolvingUrl) return;
    let active = true;
    const loadData = async () => {
      try {
        const params = {
          page: 1,
          limit: 100,
        };
        if (filters.category && filters.category !== "All") {
          params.category = filters.category;
        }
        if (activeSubCategory && activeSubCategory !== "All") {
          params.subCategory = activeSubCategory;
        }
        const res = await getMarketplaceWebsites(params);
        if (!active) return;
        const items = res?.data?.websites || res?.websites || [];
        if (items.length > 0) {
          setApiWebsites(items);
        } else {
          setApiWebsites(mockWebsites);
        }
      } catch (err) {
        if (!active) return;
        console.error("Marketplace fetch error:", err);
        setApiWebsites(mockWebsites);
        setError(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [filters.category, activeSubCategory, isResolvingUrl]);

  // Any filter change sends the user back to page 1
  const handleChange = (patch) => {
    updateFilters(patch);
    setPage(1);
  };

  const handleClear = () => {
    clearFilters();
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const visible = results.slice(start, start + PAGE_SIZE);
  const displayedCategories = apiCategories.length > 1 ? apiCategories : hookCategories;

  return (
    <section ref={sectionRef} className="scroll bg-white pb-16 mt-12">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="Websites"
          title="Boost Your SEO with Trusted Guest Posts"
          description="High-quality guest posts and backlinks, no matter the package you choose"
        />

        <CategoryChips
          categories={displayedCategories}
          active={filters.category}
          onSelect={(cat) => {
            handleChange({ category: cat });
            if (!cat || cat === "All") {
              navigate("/marketplace");
            } else {
              navigate(`/marketplace/${toSlug(cat)}`);
            }
          }}
          activeCount={activeCount}
          onOpenFilters={() => setFiltersOpen(true)}
        />

        {(subCategoriesLoading || subCategoriesList.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-cream/30 p-3">
            <span className="text-xs font-semibold text-muted">Subcategories:</span>
            {subCategoriesLoading ? (
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Loading subcategories...</span>
              </div>
            ) : (
              subCategoriesList.map((sub) => (
                <button
                  key={sub}
                  onClick={() => {
                    setActiveSubCategory(sub);
                    setPage(1);
                    const catSlug = toSlug(filters.category);
                    if (!sub || sub === "All") {
                      navigate(`/marketplace/${catSlug}`);
                    } else {
                      navigate(`/marketplace/${catSlug}/${toSlug(sub)}`);
                    }
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                    activeSubCategory === sub
                      ? "bg-primary text-white"
                      : "bg-surface text-fg hover:bg-white hover:text-primary border border-border"
                  }`}
                >
                  {sub}
                </button>
              ))
            )}
          </div>
        )}

        <ResultsToolbar
          count={results.length}
          sort={filters.sort}
          onSortChange={(sort) => handleChange({ sort })}
        />

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-xs font-medium text-muted">Loading verified marketplace listings...</span>
          </div>
        ) : error ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-accent-red/30 bg-surface p-8 text-center">
            <AlertCircle className="h-8 w-8 text-accent-red mb-2" />
            <p className="font-semibold text-fg">Failed to load marketplace websites</p>
            <p className="text-xs text-muted mt-1">{error}</p>
            <button
              onClick={fetchMarketplaceListings}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-light"
            >
              Retry
            </button>
          </div>
        ) : visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((site) => {
              const websiteSlug = site._slug|| site.slug;
              const websiteId  = site._id;
              return (
                <WebsiteCard
                  key={websiteSlug}
                  site={site}
                  isWishlisted={wishlistIds.has(websiteId)}
                  onWishlistToggle={handleWishlistToggle}
                />
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface py-16 text-center">
            <p className="font-semibold text-fg">No websites match your filters</p>
            <button onClick={handleClear} className="mt-3 text-sm font-semibold text-primary hover:underline">
              Clear filters
            </button>
          </div>
        )}

        {totalPages > 1 && (
          <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
        )}
      </div>

      {filtersOpen && (
        <FilterModal
          websites={apiWebsites.length > 0 ? apiWebsites : mockWebsites}
          filters={filters}
          onApply={handleChange}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </section>
  );
};

export default WebsiteListing;
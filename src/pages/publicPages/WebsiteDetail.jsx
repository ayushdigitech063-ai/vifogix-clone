import { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { websites } from "../../data/website";
import {
  findWebsiteBySlug,
  getWebsiteDetail,
  getRelatedWebsites,
} from "../../utils/websiteHelpers";
import {
  getPublicWebsiteDetails,
  getPublicPortfolioDetails,
} from "../../services/websiteService";

import DetailHero from "../../components/website-detail-sections/DetailHero";
import MetricsStrip from "../../components/website-detail-sections/MetricsStrip";
import SectionTabs from "../../components/website-detail-sections/SectionTabs";
import AboutSite from "../../components/website-detail-sections/AboutSite";
import MetricsBreakdown from "../../components/website-detail-sections/MetricsBreakdown";
import PublishingDetails from "../../components/website-detail-sections/PublishingDetails";
import Guidelines from "../../components/website-detail-sections/Guidelines";
import WebsiteFaq from "../../components/website-detail-sections/WebsiteFaq";
import OrderCard from "../../components/website-detail-sections/OrderCard";
import PrimarySellerCard from "../../components/website-detail-sections/PrimarySellerCard";
import SponsoredSellersCard from "../../components/website-detail-sections/SponsoredSellersCard";
import OtherSellersList from "../../components/website-detail-sections/OtherSellersList";
import MobileOrderBar from "../../components/website-detail-sections/MobileOrderBar";
import RelatedWebsites from "../../components/website-detail-sections/RelatedWebsites";
import NotFound from "./NotFound";
import { Loader2 , Link} from "lucide-react";

const WebsiteDetail = () => {
  const { slug } = useParams();
  const location = useLocation();
  const isPortfolio = Boolean(location.state?.isPortfolio);

  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    let active = true;

    const loadSite = async () => {
      setLoading(true);
      // 1. If slug is a 24-character hexadecimal MongoDB ObjectId, call API
      if (slug) {
        try {
          let res;
          if (isPortfolio) {
            res = await getPublicPortfolioDetails(slug);
          } else {
            try {
              res = await getPublicWebsiteDetails(slug);
            } catch {
              res = await getPublicPortfolioDetails(slug);
            }
          }
          if (!active) return;
          const apiSite = res?.data?.project || res?.data?.portfolio || res?.data?.website || res?.data;
          if (apiSite) {
            // Normalize backend fields for components
            const normalized = {
              ...apiSite,
              id: apiSite._id || apiSite.id,
              slug: apiSite._slug || apiSite.slug,
              domain: apiSite.domain || apiSite.displayDomain || apiSite.domainUrl || "",
              url: apiSite.url || apiSite.domainUrl || "",
              thumbnail: apiSite.thumbnail || apiSite.image || apiSite.logo || "",
              dr: apiSite.ahrefsDR ?? apiSite.dr ?? 0,
              da: apiSite.mozDA ?? apiSite.da ?? apiSite.inhouse?.DA ?? 0,
              pa: apiSite.mozPA ?? apiSite.pa ?? apiSite.inhouse?.PA ?? 0,
              ss: apiSite.spamScore ?? apiSite.ss ?? apiSite.inhouse?.SS ?? 0,
              as: apiSite.semrushAS ?? apiSite.as ?? 0,
              traffic: apiSite.ahrefsTraffic || apiSite.semrushTraffic || apiSite.monthlyTraffic || "—",
              days: apiSite.turnaroundDays ? `${apiSite.turnaroundDays}` : "3",
              turnaround: apiSite.turnaroundDays ? `${apiSite.turnaroundDays} Days` : "3 Days",
              maxLinks: apiSite.maxLinksAllowed ?? 2,
              linkType: apiSite.linkType || "DoFollow",
              price: apiSite.price ?? 0,
              categories:
                Array.isArray(apiSite.categories) && apiSite.categories.length > 0
                  ? apiSite.categories
                  : Array.isArray(apiSite.subCategories) && apiSite.subCategories.length > 0
                  ? [apiSite.category, ...apiSite.subCategories].filter(Boolean)
                  : apiSite.subCategory
                  ? [apiSite.category, apiSite.subCategory].filter(Boolean)
                  : apiSite.category
                  ? [apiSite.category]
                  : ["General"],
              backlinks: {
                followed: apiSite.followedBacklinks || "0",
                noFollowed: apiSite.noFollowedBacklinks || "0",
              },
            };
            console.log("Normalized site data:", normalized);
            setSite(normalized);
            setLoading(false);
            return;
          }
        } catch {
          // If API call fails or 404, fallback to local match below
        }
      }

      // 2. Check local mock dataset by slug or domain
      const localSite = findWebsiteBySlug(websites, slug);
      if (active) {
        setSite(localSite || null);
        setLoading(false);
      }
    };

    loadSite();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const originalTitle = document.title;
    if (site?.domain) {
      document.title = `${site.domain} | Guest Post Details`;
    }
    return () => {
      document.title = originalTitle;
    };
  }, [site]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-cream p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="mt-3 text-xs font-medium text-gray-500">Loading website details...</span>
      </div>
    );
  }

  if (!site) {
    return <NotFound />;
  }

  const detail = getWebsiteDetail(site);
  const related = getRelatedWebsites(websites, site, 3);

   return (
    <main className="overflow-x-hidden bg-linear-to-b from-[#EAF1FF] via-[#F4F8FF] to-[#F8FAFC] pb-24 font-sans text-[#172033] lg:pb-0">
      {/* Breadcrumb */}
      {/* <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#64748B] md:text-sm"
        >
          <Link to="/" className="transition-colors hover:text-[#2056B5]">Home</Link>
          <span>/</span>
          <Link to="/marketplace" className="transition-colors hover:text-[#2056B5]">Marketplace</Link>
          <span>/</span>
          <span className="truncate font-semibold text-[#172033]">{site.domain}</span>
        </nav>
      </div> */}

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left content */}
          <div className="min-w-0 space-y-5 lg:col-span-8">
            <DetailHero site={site} detail={detail} />
            <SectionTabs
              listingsCount={
                (site.topSellers?.items?.length ?? site.listings?.length) || 0
              }
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
            {(() => {
              const sections = [
                { id: "overview", node: <AboutSite key="overview" site={site} detail={detail} /> },
                { id: "metrics", node: <MetricsBreakdown key="metrics" site={site} /> },
                {
                  id: "other-sellers",
                  node: (
                    <OtherSellersList
                      key="other-sellers"
                      listings={
                        Array.isArray(site.topSellers?.items)
                          ? site.topSellers.items
                          : site.listings
                      }
                    />
                  ),
                },
                { id: "guidelines", node: <Guidelines key="guidelines" site={site} detail={detail} /> },
                { id: "faq", node: <WebsiteFaq key="faq" detail={detail} /> },
              ];
              const activeSection = sections.find((s) => s.id === activeTab);
              const restSections = sections.filter((s) => s.id !== activeTab);
              return (
                <>
                  {activeSection?.node}
                  {restSections.map((s) => s.node)}
                </>
              );
            })()}
          </div>

          {/* Right sticky column */}
          <div className="min-w-0 space-y-5 lg:col-span-4 lg:top-22 lg:self-start">
            <OrderCard site={site} />
            <SponsoredSellersCard
              sponsoredSellers={
                site.sponsoredSellers ||
                site.sponsoredListings ||
                (site.listings || []).filter((l) => l.sponsoredOrder)
              }
              websiteId={site._id || site.id}
              domain={site.domain}
            />
            <PrimarySellerCard seller={site.seller} /> 
          </div>
        </div>
      </div>

      {/* Related websites */}
      {/* <div className="border-t border-[#E3EBFA] bg-linear-to-b from-white to-[#F8FAFC]">
        <RelatedWebsites websites={related} />
      </div> */}

      <MobileOrderBar site={site} />
    </main>
  );
};

export default WebsiteDetail;

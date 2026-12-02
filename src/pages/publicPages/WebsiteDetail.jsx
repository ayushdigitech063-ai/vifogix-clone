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
import MobileOrderBar from "../../components/website-detail-sections/MobileOrderBar";
import RelatedWebsites from "../../components/website-detail-sections/RelatedWebsites";
import WebsiteNotFound from "../../components/website-detail-sections/WebsiteNotFound";
import { Loader2 } from "lucide-react";

const WebsiteDetail = () => {
  const { slug } = useParams();
  const location = useLocation();
  const isPortfolio = Boolean(location.state?.isPortfolio);

  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);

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
              categories: Array.isArray(apiSite.subCategories) && apiSite.subCategories.length > 0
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
    return <WebsiteNotFound />;
  }

  const detail = getWebsiteDetail(site);
  const related = getRelatedWebsites(websites, site, 3);

  return (
    <main className="overflow-x-hidden bg-cream pb-24 font-sans lg:pb-0">
      {/* Hero section */}
      <DetailHero site={site} />

      {/* Metrics strip overlapping hero */}
      {/* Two-column layout */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 md:py-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Left content (2/3) */}
          <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-2">
            {(site.thumbnail) && (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <img
                  src={site.thumbnail}
                  alt={site.title || site.domain || "Website preview"}
                  className="h-56 w-full object-cover sm:h-72"
                />
              </div>
            )} 
            <SectionTabs />
            <AboutSite site={site} detail={detail} />
            <MetricsStrip site={site} />
            <MetricsBreakdown site={site} />
            <PublishingDetails site={site} detail={detail} />
            <Guidelines detail={detail} />
            <WebsiteFaq detail={detail} />
          </div>

          {/* Right sticky order card (1/3) */}
          <div className="min-w-0 lg:col-span-1">
            <OrderCard site={site} />
          </div>
        </div>
      </div>

      {/* Related websites section */}
      <RelatedWebsites websites={related} />

      {/* Fixed bottom order bar on mobile */}
      <MobileOrderBar site={site} />
    </main>
  );
};

export default WebsiteDetail;

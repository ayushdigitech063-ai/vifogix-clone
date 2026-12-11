import { useEffect, useState } from "react";

const BASE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "metrics", label: "Metrics" },
  { id: "publishing", label: "Publishing" },
  { id: "guidelines", label: "Guidelines" },
  { id: "faq", label: "FAQ" },
];

const SectionTabs = ({ listingsCount = 0 }) => {
  const tabs = listingsCount > 0
    ? [
        ...BASE_TABS,
        { id: "other-sellers", label: `Other Sellers & Proposals (${listingsCount})` },
      ]
    : BASE_TABS;
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 160;

      for (let i = tabs.length - 1; i >= 0; i--) {
        const section = document.getElementById(tabs[i].id);
        if (section && section.offsetTop <= scrollPos) {
          setActiveTab(tabs[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tabs]);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-20 z-30 mb-5 border-b border-[#E2E8F0] bg-[#F5F7FB]/95 backdrop-blur"
    >
      <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={scrollTo(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`shrink-0 border-b-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-[#64748B] hover:text-[#172033]"
              }`}
            >
              {tab.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default SectionTabs;


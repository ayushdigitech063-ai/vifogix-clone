import { useEffect, useState } from "react";

// "Publishing" tab hata diya, kyunki uska section commented hai (scroll karne ko kuch nahi tha)
const BASE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "metrics", label: "Metrics" },
  { id: "guidelines", label: "Guidelines" },
  { id: "faq", label: "FAQ" },
];

const SectionTabs = ({ listingsCount = 0 }) => {
  const tabs = listingsCount > 0
    ? [...BASE_TABS, { id: "other-sellers", label: `Other Sellers (${listingsCount})` }]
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
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-20 z-30 rounded-2xl border border-[#DCE7FB] bg-white/90 p-1.5 shadow-[0_8px_24px_-12px_rgba(32,86,181,0.3)] backdrop-blur"
    >
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={scrollTo(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? "bg-[#2056B5] text-white shadow-md shadow-[#2056B5]/30"
                  : "text-[#334155] hover:bg-[#EEF4FF] hover:text-[#2056B5]"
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
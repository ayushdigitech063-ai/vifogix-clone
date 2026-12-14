import { Globe, Info } from "lucide-react";

const Chip = ({ label, value, accent }) => (
  <div className="inline-flex items-center gap-2 rounded-xl border border-[#E3EBFA] bg-[#F5F8FF] px-3.5 py-2 text-xs font-medium">
    <span className="text-[#475569]">{label}:</span>
    <span className={`font-semibold ${accent ? "text-[#2056B5]" : "text-[#172033]"}`}>{value}</span>
  </div>
);

const AboutSite = ({ site, detail }) => {
  const domain = site.domain || "Website";
  const linkType = site.linkType || "DoFollow / NoFollow";

  return (
    <section
      id="overview"
      className="scroll-mt-36 overflow-hidden rounded-3xl border border-[#E3EBFA] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.22)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
              <Globe className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#0F1B3D] sm:text-xl">
               {domain}
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#1E293B]">{detail.about}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#EEF2FA] pt-5">
        <Chip label="Language" value={detail.language} />
        <Chip label="Country" value={site.country || "Global"} />
        <Chip label="Link type" value={linkType} accent />
        <Chip label="Minimum word count" value={`${detail.minWords} words`} />
        <Chip label="Sponsored label" value={detail.sponsoredLabel} />
        <Chip label="Search indexing" value={detail.indexing} />
      </div>
    </section>
  );
};

export default AboutSite;
import { HelpCircle, Plus } from "lucide-react";

const WebsiteFaq = ({ detail }) => {
  const faqs = detail.faqs || [];

  return (
    <section
      id="faq"
      className="scroll-mt-36 rounded-3xl border border-[#E3EBFA] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.22)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
          <HelpCircle className="h-5 w-5" />
        </span>
        <h2 className="text-lg font-extrabold tracking-tight text-[#0F1B3D] sm:text-xl">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="mt-5 space-y-3">
        {faqs.map((faq, index) => (
          <details
            key={index}
            className="group rounded-2xl border border-[#E3EBFA] bg-[#F8FAFF] p-4 transition-all open:border-[#2056B5]/40 open:bg-white open:shadow-md [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-[#0F1B3D] outline-none">
              <span>{faq.q}</span>
              <span className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-[#2056B5] transition-transform duration-200 group-open:rotate-45">
                <Plus className="h-4 w-4" strokeWidth={2.5} />
              </span>
            </summary>
            <p className="mt-3 text-xs leading-relaxed text-[#334155]">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default WebsiteFaq;
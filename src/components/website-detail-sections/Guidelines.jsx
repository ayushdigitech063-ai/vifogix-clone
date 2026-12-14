import { ShieldCheck, Check, X } from "lucide-react";

const Guidelines = ({ site, detail }) => {
  const allowed = detail.guidelines?.allowed || [];
  const notAllowed = detail.guidelines?.notAllowed || [];
  const acceptedTopics = [
    site?.allowAdult && "Adult",
    site?.allowGambling && "Gambling",
    site?.allowCasinoBetting && "Casino / Betting",
  ].filter(Boolean);

  return (
    <section id="guidelines" className="scroll-mt-36">
      <div className="rounded-3xl border border-[#E3EBFA] bg-white p-5 shadow-[0_8px_30px_-14px_rgba(32,86,181,0.22)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2056B5]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold leading-tight tracking-tight text-[#0F1B3D] sm:text-xl">
              Content Guidelines
            </h2>
            <p className="text-xs font-medium text-[#334155]">Editorial policy</p>
          </div>
        </div>

        {acceptedTopics.length > 0 && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
            <span className="font-semibold">Disclaimer:</span> This publisher accepts{" "}
            <span className="font-semibold">{acceptedTopics.join(", ")}</span> topics.
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 to-white p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-emerald-800">
              <Check className="h-5 w-5" strokeWidth={3} />
              What&apos;s allowed
            </h3>
            <ul className="mt-4 space-y-3">
              {allowed.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs text-[#334155]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-linear-to-br from-rose-50 to-white p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-rose-700">
              <X className="h-5 w-5" strokeWidth={3} />
              Not allowed
            </h3>
            <ul className="mt-4 space-y-3">
              {notAllowed.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs text-[#334155]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                    <X className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Guidelines;
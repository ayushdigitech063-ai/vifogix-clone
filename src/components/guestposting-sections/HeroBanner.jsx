import BannerHeading from "../sheared/BannerHeading";
import heroBackground from "../../assets/images/hero-guest-posting-services.png";

const HeroBanner = ({ data }) => (
  <section className="relative flex min-h-[420px] items-center overflow-hidden border-b border-border bg-gradient-to-r from-navy-800 via-navy-900 to-navy-950 text-white sm:min-h-[560px]">
    {/* Background Image with Overlay */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      {/* <img
        src={heroBackground}
        alt=""
        className="h-full w-full object-cover object-center"
      /> */}
    </div>

    <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:py-14 md:py-24">
      
      <BannerHeading
        as="h1"
        align="center"
        maxWidth="md"
        title={
          <>
            {data.title}
            <span className="block text-accent-yellow">{data.accent}</span>
          </>
        }
        titleClassName="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
        description={data.description}
      >
        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {data.ctas.map((c) => (
            <a
              key={c.label}
              href={c.href}
              className={`w-full rounded-lg px-5 py-2.5 text-center text-sm font-semibold transition-colors sm:w-auto ${
                c.primary
                  ? "bg-accent-yellow text-navy-900 hover:bg-accent-yellow/90"
                  : "border border-white/40 text-white hover:bg-white hover:text-fg"
              }`}
            >
              {c.label}
            </a>
          ))}
        </div>
      </BannerHeading>

      <dl className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-5 text-center sm:mt-10 md:grid-cols-4">
        {data.stats.map((s) => (
          <div key={s.label}>
            <dt className="text-2xl font-extrabold text-accent-yellow md:text-3xl">{s.value}</dt>
            <dd className="mt-1 text-xs text-gray-300">{s.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

export default HeroBanner;

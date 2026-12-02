// HeroSection.jsx
import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import { heroHighlights, heroPerks, reviewPlatforms } from "../../data/linkbuilding";
import BannerHeading from "../sheared/BannerHeading";

const HeroVisual = () => (
  <div className="rounded-2xl border border-white/10 bg-navy-950/80 p-4 shadow-xl backdrop-blur-sm sm:p-6">
    <p className="mb-4 text-sm font-semibold text-white/70">Campaign performance</p>
    <div className="space-y-3">
      {[
        ["finance-blog.com", "DR 72", "Live"],
        ["techdaily.io", "DR 65", "Live"],
        ["growthmag.net", "DR 58", "In review"],
      ].map(([site, dr, status]) => (
        <div key={site} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs sm:px-4 sm:py-3 sm:text-sm">
          <span className="truncate font-medium text-white">{site}</span>
          <span className="shrink-0 text-white/70">{dr}</span>
          <span className={`shrink-0 ${status === "Live" ? "font-semibold text-accent-yellow" : "font-medium text-white/60"}`}>
            {status}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const HeroSection = () => (
  <section className="relative flex min-h-[560px] items-center overflow-hidden border-b border-border bg-gradient-to-r from-navy-800 via-navy-900 to-navy-950 text-white">
    {/* Soft blurred glows matching other hero banners */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-yellow/10 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl"
    />

    <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-14 md:py-24 lg:grid-cols-2 lg:gap-12">
      <div className="text-center lg:text-left">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white sm:px-4 sm:text-sm">
          <Star className="h-3.5 w-3.5 shrink-0 text-accent-yellow sm:h-4 sm:w-4" /> Trusted by 5,000+ brands across 150+ countries
        </p>

        <BannerHeading
          tone="dark"
          as="h1"
          align="left"
          centerOnMobile={true}
          maxWidth="2xl"
          className="mt-5"
          title={
            <>
              Professional Link Building for{" "}
              <span className="text-accent-yellow">SEO Growth</span>
            </>
          }
          titleClassName="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
          description="Strategic link building tailored to your SEO goals, niche, competitors and budget—from research to reporting."
        />

        <ul className="mt-6 grid gap-3 text-left sm:mt-8 sm:grid-cols-2">
          {heroHighlights.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-medium text-white/90">
              <Icon className="h-5 w-5 shrink-0 text-accent-yellow" /> {text}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4 lg:justify-start">
          <a
            href="#contact"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent-yellow px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-accent-yellow/90 sm:w-auto"
          >
            Get a Custom Strategy <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            to="/marketplace"
            className="inline-flex w-full items-center justify-center rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-fg sm:w-auto"
          >
            Browse Marketplace
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-300 sm:mt-8 sm:text-sm lg:justify-start">
          <span>400+ SEO agencies trust us</span>
        </div>
      </div>

      <HeroVisual />
    </div>
  </section>
);

export default HeroSection;

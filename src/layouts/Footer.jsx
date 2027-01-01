// src/layouts/Footer.jsx
import { useState, useEffect } from "react";
import { useToast } from "../hooks/useToast";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import {
  footerColumns,
  legalLinks,
  socialLinks,
  contactInfo,
} from "../data/footerLinks";
import { fetchFooter } from "../services/settingService";

const SOCIAL_LABELS = {
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
};

const Footer = () => {
  const [email, setEmail] = useState("");
  const [footerData, setFooterData] = useState(null);
  const toast = useToast();

  useEffect(() => {
    let active = true;

    const loadFooter = async () => {
      try {
        const res = await fetchFooter();
        if (!active) return;
        const data = res?.data?.footer || res?.data || res?.footer || res;
        if (data && typeof data === "object") {
          setFooterData(data);
        }
      } catch {
        // Keep static fallback on error
      }
    };

    loadFooter();
    return () => {
      active = false;
    };
  }, []);

  const description =
    footerData?.description ||
    "Top #1 SEO & Guest Post Agency. We help you build a stronger online presence with trusted guest posts and link building.";

  const activeContact = {
    email: footerData?.contactInfo?.email || contactInfo.email,
    phone: footerData?.contactInfo?.phone || contactInfo.phone,
    address: footerData?.contactInfo?.address || contactInfo.address,
  };

  const newsletterTitle = footerData?.newsletter?.title || "Newsletter";
  const newsletterSubtitle =
    footerData?.newsletter?.subtitle ||
    "Get the latest updates, SEO tips, and exclusive offers.";

  const copyrightText =
    footerData?.copyrightText ||
    `© ${new Date().getFullYear()} All Rights Reserved by Sumitdevtech.`;

  const activeColumns =
    Array.isArray(footerData?.footerColumns) && footerData.footerColumns.length > 0
      ? footerData.footerColumns
      : Array.isArray(footerData?.columns) && footerData.columns.length > 0
      ? footerData.columns
      : footerColumns;

  const activeLegalLinks =
    Array.isArray(footerData?.legalLinks) && footerData.legalLinks.length > 0
      ? footerData.legalLinks
      : legalLinks;

  const activeSocialLinks = (() => {
    if (Array.isArray(footerData?.socialLinks) && footerData.socialLinks.length > 0) {
      return footerData.socialLinks;
    }
    if (footerData?.socialLinks && typeof footerData.socialLinks === "object") {
      const mapped = Object.entries(footerData.socialLinks)
        .filter(([, href]) => Boolean(href && String(href).trim()))
        .map(([key, href]) => ({
          label: SOCIAL_LABELS[key.toLowerCase()] || key,
          href,
        }));
      if (mapped.length > 0) return mapped;
    }
    return socialLinks;
  })();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    console.log("Subscribe:", email);
    toast.success("Thank you for subscribing!");
    setEmail("");
  };

  return (
    <footer className="mt-auto bg-navy-950 text-white">
      {/* Top section */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:gap-10 sm:py-14 lg:grid-cols-6">
        {/* Brand + contact */}
        <div className="col-span-2 lg:col-span-2">
          <Link to="/" className="inline-flex h-14 w-48 items-center overflow-hidden rounded-lg bg-white px-2">
            <img
              src="/images/logo.jpg"
              alt="sumit devtech"
              title="Go to homepage"
              className="h-40 w-auto max-w-none object-contain"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            {description}
          </p>

          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-accent-yellow" />
              <a href={`mailto:${activeContact.email}`} className="break-all hover:text-white">
                {activeContact.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-accent-yellow" />
              <a href={`tel:${activeContact.phone}`} className="hover:text-white">
                {activeContact.phone}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-yellow" />
              <span>{activeContact.address}</span>
            </li>
          </ul>
        </div>

        {/* Link columns */}
        {activeColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="mb-4 text-base text-white">{col.title}</h3>
            <ul className="space-y-2 text-sm text-white/70">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Newsletter + social */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-base text-white">{newsletterTitle}</h3>
            <p className="text-sm text-white/70">
              {newsletterSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="w-full min-w-0 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-primary-light"
            />
            <button
              type="submit"
              className="w-full shrink-0 rounded-lg bg-primary-light px-5 py-2 text-sm font-semibold text-white hover:bg-primary sm:w-auto"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <p>{copyrightText}</p>

          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {activeLegalLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="flex flex-wrap gap-4">
            {activeSocialLinks.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="hover:text-white"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
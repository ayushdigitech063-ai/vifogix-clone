// src/layouts/Footer.jsx
import { useState, useEffect } from "react";
import { useToast } from "../hooks/useToast";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import "./FooterSocial.css";

const SOCIAL_ICONS = {
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="footer-social-icon" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="footer-social-icon" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="footer-social-icon" aria-hidden="true">
      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="footer-social-icon" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="footer-social-icon" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
};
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
          <Link to="/" className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 shadow-sm">
            <img
              src="/images/logo.png"
              alt="sumit devtech"
              title="Go to homepage"
              className="h-20 sm:h-22 w-auto object-contain brightness-105 contrast-125 saturate-125"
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
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-6 text-sm text-white/70">
          <ul className="footer-social-list" aria-label="Social media links">
            {activeSocialLinks.map((s) => {
              const key = s.label?.toLowerCase() || "";
              const icon = key.includes("facebook")
                ? SOCIAL_ICONS.facebook
                : key.includes("twitter") || key === "x"
                  ? SOCIAL_ICONS.twitter
                  : key.includes("linkedin")
                    ? SOCIAL_ICONS.linkedin
                    : key.includes("instagram")
                      ? SOCIAL_ICONS.instagram
                      : key.includes("youtube")
                        ? SOCIAL_ICONS.youtube
                        : SOCIAL_ICONS.facebook;
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="footer-social-link"
                  >
                    {icon}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 md:flex-row">
            <p className="text-center md:text-left">{copyrightText}</p>

            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              {activeLegalLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
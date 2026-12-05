export const navLinks = [
  { label: "Marketplace", href: "/marketplace" },
  { label: "In House Sites", href: "/in-house-sites" },
  { label: "Link Building", href: "/link-building-services" },
  { label: "Guest Post Services", href: "/guest-post-services" },
  { label: "PR Services", href: "/pr-services" },
  {
    label: "Resources",
    children: [
      { label: "Blogs", href: "/blogs", description: "Guides and SEO tips" },
      { label: "About us", href: "/about-us", description: "Who we are" },
      { label: "FAQs", href: "/faqs", description: "Answers to common questions" },
      { label: "Contact us", href: "/contact-us", description: "Get in touch" },
    ],
  },
];

export const authLinks = {
  signIn: { label: "Sign In", href: "/signin" },
  signUp: { label: "Sign Up", href: "/signup" },
  dashboard: { label: "Dashboard", href: "/dashboard" },
  wishlist: { label: "Wishlist", href: "/wishlist" },
  cart: { label: "Cart", href: "/cart" },
};
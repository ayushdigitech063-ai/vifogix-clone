import { Suspense, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const MainLayout = () => {
  const { pathname } = useLocation();
  const prevPathnameRef = useRef(pathname);

  useLayoutEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    const isMarketplaceTransition =
      prev.startsWith("/marketplace") && pathname.startsWith("/marketplace");
    const isGuestPostTransition =
      prev.startsWith("/guest-post-services") &&
      pathname.startsWith("/guest-post-services");

    if (!isMarketplaceTransition && !isGuestPostTransition) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return (
    <>
      <div>
        <Navbar />
        <main>
          <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default MainLayout;

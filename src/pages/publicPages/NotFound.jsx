import { Link } from "react-router-dom";
import { ArrowLeft, Home, Search } from "lucide-react";

const NotFound = () => {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-cream px-4 py-16 font-sans">
      <div className="mx-auto max-w-lg text-center">
        <span className="inline-block rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          404 Error
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-gray-600 sm:text-base">
          Sorry, the page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 sm:w-auto"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-fg transition hover:bg-gray-50 sm:w-auto"
          >
            <Search className="h-4 w-4" />
            <span>Browse Marketplace</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Go back to previous page</span>
        </button>
      </div>
    </main>
  );
};

export default NotFound;

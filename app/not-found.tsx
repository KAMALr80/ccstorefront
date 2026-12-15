import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cs-bg flex flex-col items-center justify-center gap-6 px-4 sm:px-8 text-center">
      <div className="font-mono text-[11px] tracking-[0.12em] uppercase text-brand-orange">
        Error 404
      </div>
      <h1 className="text-[36px] sm:text-[48px] md:text-[64px] font-extrabold text-cs-navy leading-none tracking-tight">
        Page not found
      </h1>
      <p className="font-mono text-[13px] text-brand-muted max-w-md text-center leading-relaxed">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-2">
        <Link
          href="/"
          className="inline-flex min-h-6 items-center font-mono text-[11px] tracking-[0.08em] uppercase text-brand-blue hover:text-brand-blue-deep transition-colors"
        >
          ← Back to home
        </Link>
        <Link
          href="/shop"
          className="rounded-full bg-cs-red text-white text-[13px] font-bold px-6 py-3 shadow-xs hover:bg-cs-red-hover transition-colors"
        >
          Browse shop →
        </Link>
      </div>
    </div>
  );
}

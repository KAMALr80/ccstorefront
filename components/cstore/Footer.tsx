"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useSiteConfig } from "@/context/SiteConfigContext";
import { useToast } from "@/components/shared/Toast";
import { checkNewsletterEmail, subscribeToNewsletter } from "@/lib/newsletter";
import { CmsImage, useLabel, useSiteHref } from "./site";

/** Newsletter strip, footer columns and copyright row. All text and links come from the admin. */
export function Footer() {
  const { site } = useSiteConfig();
  const href = useSiteHref();
  const label = useLabel();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  async function subscribe(event: FormEvent) {
    event.preventDefault();
    const check = checkNewsletterEmail(email);
    if (!check.ok) {
      toast.error(check.error);
      return;
    }
    setSending(true);
    const result = await subscribeToNewsletter(check.email);
    setSending(false);
    if (result.status === "subscribed") {
      toast.success(site.newsletter_success || "Subscribed!");
      setEmail("");
    } else {
      toast.error(result.message);
    }
  }

  return (
    <footer id="footer" className="mt-20 border-t border-cs-border bg-cs-bg">
      {site.newsletter_enabled !== false && (
        <div className="border-b border-cs-border bg-white">
          <div className="container-1920 flex flex-col items-center justify-between gap-6 py-10 lg:flex-row">
            <div className="space-y-1 text-center lg:text-left">
              <h3 className="text-2xl font-extrabold text-cs-navy">{site.newsletter_title}</h3>
              <p className="text-sm text-cs-muted">{site.newsletter_text}</p>
            </div>
            <form onSubmit={subscribe} className="flex w-full max-w-lg gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={site.newsletter_placeholder}
                aria-label={site.newsletter_placeholder || "Email address"}
                className="flex-1 rounded-full border border-cs-border bg-cs-bg px-5 py-3 text-sm placeholder:text-[#9ca3af] focus:border-cs-navy focus:outline-none"
              />
              <button type="submit" disabled={sending} className="shrink-0 rounded-full bg-cs-red px-7 py-3 text-sm font-bold text-white transition hover:bg-cs-red-hover disabled:opacity-70">
                {site.newsletter_button_text}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="container-1920 grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <Link href="/" className="flex items-center" aria-label={site.site_name || "Home"}>
            {site.logo_url && <CmsImage src={site.logo_url} alt={site.site_name ?? ""} width={site.logo_width} height={site.logo_height} sizes="200px" className="h-12 w-auto shrink-0 object-contain" />}
          </Link>
          {site.footer_about && <p className="max-w-sm text-sm leading-relaxed text-cs-muted">{site.footer_about}</p>}
          <div className="space-y-1 pt-1 text-sm text-cs-text">
            {site.phone && <p><strong>{label("phone", "Phone:")}</strong> {site.phone}</p>}
            {site.email && <p><strong>{label("email", "Email:")}</strong> {site.email}</p>}
          </div>
        </div>

        {(site.footer_columns ?? []).map((column, index) => (
          <div key={`${column.title}-${index}`}>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-cs-navy">{column.title}</h4>
            <ul className="space-y-2.5 text-sm text-cs-muted">
              {column.links.map((link, linkIndex) => (
                <li key={`${link.label}-${linkIndex}`}><Link href={href(link.url)} className="transition hover:text-cs-red">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}

        {(site.business_hours ?? []).length > 0 && (
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-cs-navy">{site.business_hours_title}</h4>
            <ul className="space-y-2 text-sm text-cs-muted">
              {(site.business_hours ?? []).map((line, index) => <li key={index}>{line}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-cs-border bg-white py-5">
        <div className="container-1920 flex flex-col items-center justify-between gap-4 text-xs text-cs-muted sm:flex-row">
          <p>{site.footer_copyright}</p>
          <div className="flex items-center gap-4 font-semibold text-cs-navy">
            {(site.payment_labels ?? []).map((name, index) => <span key={`${name}-${index}`}>{name}</span>)}
          </div>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site";
import { formatPhone } from "@/lib/phone";
import { StoreContentPage, storePageMetadata } from "@/lib/storePage";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return storePageMetadata("about", "/about", site.site_name ? `About ${site.site_name}` : "About us");
}

export default async function AboutPage() {
  const site = await getSiteSettings();
  const phone = formatPhone(site.phone, site.address);
  return (
    <StoreContentPage pageKey="about" eyebrow="About us" fallbackTitle={site.site_name ?? "About us"}>
      {/* Contact details come from Admin → Homepage → Brand and contact. */}
      {(site.email || phone) && (
        <p>
          Contact us
          {site.email && <> at <a href={`mailto:${site.email}`}>{site.email}</a></>}
          {phone && <> or <a href={phone.href}>{phone.display}</a></>}, or see all the ways to reach us on our{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      )}
      {site.address && <p className="whitespace-pre-line">{site.address}</p>}
    </StoreContentPage>
  );
}

import { StoreContentPage, storePageMetadata } from "@/lib/storePage";

export const generateMetadata = () => storePageMetadata("terms", "/terms-and-conditions", "Terms and Conditions");

export default function TermsPage() {
  return <StoreContentPage pageKey="terms" eyebrow="Legal" fallbackTitle="Terms and Conditions" />;
}

import { StoreContentPage, storePageMetadata } from "@/lib/storePage";

export const generateMetadata = () => storePageMetadata("privacy", "/privacy-policy", "Privacy Policy");

export default function PrivacyPolicyPage() {
  return <StoreContentPage pageKey="privacy" eyebrow="Legal" fallbackTitle="Privacy Policy" />;
}

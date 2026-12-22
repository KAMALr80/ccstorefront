import { StoreContentPage, storePageMetadata } from "@/lib/storePage";

export const generateMetadata = () => storePageMetadata("blog", "/blog", "Blog");

export default function BlogPage() {
  return <StoreContentPage pageKey="blog" eyebrow="Updates" fallbackTitle="Blog" />;
}

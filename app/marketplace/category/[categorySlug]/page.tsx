import { permanentRedirect } from "next/navigation";

export default async function CategoryRedirectPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  permanentRedirect(`/marketplace?cat=${encodeURIComponent(categorySlug)}`);
}

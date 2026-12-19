import { permanentRedirect } from "next/navigation";

export default function AnalyticsRedirectPage() {
  permanentRedirect("/sell?tab=insights");
}

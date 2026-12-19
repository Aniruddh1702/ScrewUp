import { permanentRedirect } from "next/navigation";

export default function LegacyOnboardingRedirect() {
  permanentRedirect("/profile");
}

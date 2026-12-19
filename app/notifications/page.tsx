import { permanentRedirect } from "next/navigation";

export default function LegacyNotificationsRedirect() {
  permanentRedirect("/orders");
}

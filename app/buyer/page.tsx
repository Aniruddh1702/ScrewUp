import { permanentRedirect } from "next/navigation";

export default function LegacyBuyerRedirect() {
  permanentRedirect("/orders");
}

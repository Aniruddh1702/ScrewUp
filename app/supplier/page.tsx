import { permanentRedirect } from "next/navigation";

export default function LegacySupplierRedirect() {
  permanentRedirect("/sell");
}

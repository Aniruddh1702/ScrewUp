import { permanentRedirect } from "next/navigation";

export default function InventoryRedirectPage() {
  permanentRedirect("/sell");
}

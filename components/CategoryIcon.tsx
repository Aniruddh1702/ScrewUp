import React from "react";
import {
  Cpu,
  Disc,
  Factory,
  Link2,
  Nut,
  Package,
  Radar,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";

export function CategoryIcon({
  category,
  className = "h-5 w-5",
}: {
  category: string;
  className?: string;
}) {
  const c = category.toLowerCase();
  if (c.includes("nut") || c.includes("fastener"))
    return <Nut className={className} />;
  if (c.includes("bearing")) return <Disc className={className} />;
  if (c.includes("sensor")) return <Radar className={className} />;
  if (c.includes("electrical") || c.includes("contactor"))
    return <Zap className={className} />;
  if (c.includes("motor") || c.includes("drive"))
    return <Cpu className={className} />;
  if (c.includes("pneumatic") || c.includes("hydraulic"))
    return <Wind className={className} />;
  if (c.includes("belt") || c.includes("chain"))
    return <Link2 className={className} />;
  if (c.includes("machinery")) return <Factory className={className} />;
  if (c.includes("tool") || c.includes("consumable"))
    return <Wrench className={className} />;
  return <Package className={className} />;
}

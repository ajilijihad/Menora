import {
  Bell,
  Bike,
  Calculator,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Headset,
  Megaphone,
  Package,
  Palette,
  Shield,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { TeamRoleIcon } from "@/lib/team/role-icons";

const glyphs: Record<TeamRoleIcon, LucideIcon> = {
  shield: Shield,
  clipboard: ClipboardList,
  wallet: Wallet,
  palette: Palette,
  chef: ChefHat,
  utensils: UtensilsCrossed,
  bell: Bell,
  bike: Bike,
  calculator: Calculator,
  megaphone: Megaphone,
  sparkles: Sparkles,
  wrench: Wrench,
  calendar: CalendarDays,
  package: Package,
  headset: Headset,
  users: Users,
};

export function TeamRoleGlyph({
  icon,
  className = "size-6",
}: {
  icon: TeamRoleIcon;
  className?: string;
}) {
  const Icon = glyphs[icon];
  return <Icon className={className} aria-hidden="true" />;
}

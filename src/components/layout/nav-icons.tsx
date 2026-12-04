import {
  Activity, CalendarDays, ChartNoAxesColumn, CircleCheck, FileText, Flag, House, IdCard, Link2, Megaphone,
  MessagesSquare, Plug, ScrollText, Search, Settings, Shield, ShoppingBag, Sparkles, Users, Wallet,
  type LucideIcon,
} from "lucide-react";
import type { NavIcon } from "@/lib/navigation";

export const NAV_ICONS: Record<NavIcon, LucideIcon> = {
  home: House, sparkles: Sparkles, calendar: CalendarDays, chart: ChartNoAxesColumn, "id-card": IdCard,
  "shopping-bag": ShoppingBag, wallet: Wallet, messages: MessagesSquare, link: Link2, settings: Settings,
  megaphone: Megaphone, search: Search, "check-circle": CircleCheck, users: Users, "file-text": FileText,
  shield: Shield, activity: Activity, flag: Flag, scroll: ScrollText, plug: Plug,
};

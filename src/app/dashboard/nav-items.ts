import {
  Banknote,
  ChartPie,
  Layers,
  Code,
  Coins,
  Gift,
  Headset,
  House,
  Images,
  ShoppingCart,
  Store,
  TrendingUp,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  ready: boolean;
  exact?: boolean;
};

export type NavGroup = { title: string; items: NavItem[] };

export const HOME_ITEM: NavItem = {
  href: "/dashboard",
  label: "Accueil",
  icon: House,
  ready: true,
  exact: true,
};

export const PRIMARY_ITEMS: NavItem[] = [
  HOME_ITEM,
  { href: "/dashboard/recharge", label: "Recharger", icon: WalletCards, ready: true },
  { href: "/dashboard/commandes", label: "Commandes", icon: ShoppingCart, ready: true },
];

export const MENU_GROUPS: NavGroup[] = [
  {
    title: "Mon compte",
    items: [
      { href: "/dashboard/recharge", label: "Recharger mon solde", icon: WalletCards, ready: true },
      { href: "/dashboard/commandes", label: "Mes commandes", icon: ShoppingCart, ready: true },
      { href: "/dashboard/reseaux", label: "Services et tarifs", icon: Layers, ready: true },
      { href: "/dashboard/stats", label: "Mes stats", icon: ChartPie, ready: true },
    ],
  },
  {
    title: "Gagner de l’argent",
    items: [
      { href: "/dashboard/gagner", label: "Gagner des points", icon: Coins, ready: true },
      { href: "/dashboard/parrainage", label: "Parrainage", icon: Gift, ready: true },
      { href: "/dashboard/affiliation", label: "Vendre et gagner", icon: TrendingUp, ready: true },
      { href: "/dashboard/retirer", label: "Retirer mes gains", icon: Banknote, ready: true },
      { href: "/dashboard/revendeur", label: "Devenir revendeur", icon: Store, ready: true },
      { href: "/dashboard/api", label: "API", icon: Code, ready: true },
    ],
  },
  {
    title: "Aide",
    items: [
      { href: "/dashboard/support", label: "Support", icon: Headset, ready: true },
      { href: "/preuves", label: "Nos preuves", icon: Images, ready: true },
    ],
  },
];

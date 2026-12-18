export interface NavItem {
  label: string;
  href: string;
  icon: string; // lucide-react icon name key, mapped in Sidebar
}

export const mainNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutGrid" },
  { label: "Products", href: "/products", icon: "ShoppingBag" },
  { label: "Order Lists", href: "/orders", icon: "ClipboardList" },
  { label: "Product Stock", href: "/stock", icon: "PackageSearch" },
  { label: "Inbox", href: "/inbox", icon: "Inbox" },
];

export const pagesNav: NavItem[] = [
  { label: "Invoice", href: "/invoice", icon: "FileText" },
  { label: "Team", href: "/team", icon: "Users" },
  { label: "Table", href: "/table", icon: "Table" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];

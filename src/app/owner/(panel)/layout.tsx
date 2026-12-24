import { DashboardShell, type NavItem } from "@/components/dashboard-shell";
import { requireOwner } from "@/lib/owner";

export const metadata = { title: "Owner | Academy Dost", robots: { index: false, follow: false } };

const NAV: NavItem[] = [
  { href: "/owner", label: "Institutes", quick: true, icon: "institutes" },
  { href: "/owner/account", label: "My account", quick: true, icon: "settings" },
];

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const owner = await requireOwner();
  return <DashboardShell user={{ name: owner.name, email: owner.email }} nav={NAV} roleLabel="Owner" signOutAction="/api/auth/owner-logout">{children}</DashboardShell>;
}

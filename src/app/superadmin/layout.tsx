import Link from "next/link";
import { Sun, LayoutDashboard, Building2, MessageSquare, LogOut, Tag, Package } from "lucide-react";

const NAV = [
  { href: "/superadmin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/superadmin/organisations", label: "Organisations", icon: Building2 },
  { href: "/superadmin/tarifs", label: "Tarifs & Durées", icon: Tag },
  { href: "/superadmin/catalogue", label: "Catalogue matériel", icon: Package },
  { href: "/superadmin/feedbacks", label: "Feedbacks", icon: MessageSquare },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-gray-950 text-gray-100">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col bg-gray-900 border-r border-gray-800">
        <div className="h-16 flex items-center gap-2 px-5 border-b border-gray-800">
          <Sun className="h-6 w-6 text-[#D4A017] fill-[#D4A017]" />
          <div>
            <p className="text-sm font-bold text-white">SolarFlow</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Super Admin</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-gray-800">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Retour app
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

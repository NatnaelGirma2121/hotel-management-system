import { NavLink, Outlet, Link } from "react-router-dom";
import {
  HiOutlineViewGrid,
  HiOutlineOfficeBuilding,
  HiOutlineKey,
  HiOutlineCalendar,
  HiOutlineCreditCard,
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineStar,
} from "react-icons/hi";
import { useAuth } from "../../context/AuthContext.jsx";

const links = [
  { to: "/admin", label: "Overview", icon: HiOutlineViewGrid, end: true },
  { to: "/admin/hotels", label: "Hotels", icon: HiOutlineOfficeBuilding },
  { to: "/admin/rooms", label: "Rooms", icon: HiOutlineKey },
  { to: "/admin/bookings", label: "Bookings", icon: HiOutlineCalendar },
  { to: "/admin/payments", label: "Payments", icon: HiOutlineCreditCard },
  { to: "/admin/customers", label: "Customers", icon: HiOutlineUsers },
  { to: "/admin/employees", label: "Employees", icon: HiOutlineUserGroup, adminOnly: true },
  { to: "/admin/reviews", label: "Reviews", icon: HiOutlineStar, adminOnly: true },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const visibleLinks = links.filter((l) => !l.adminOnly || user?.role === "ADMIN");

  return (
    <div className="min-h-screen flex bg-parchment">
      <aside className="w-64 shrink-0 bg-ink text-parchment flex flex-col">
        <Link to="/" className="px-6 py-6 border-b border-parchment/10">
          <span className="font-display text-xl">
            Ostley <span className="text-brass">&amp;</span> Marsh
          </span>
          <p className="font-mono text-[10px] uppercase tracking-widest2 text-parchment/40 mt-1">
            Admin console
          </p>
        </Link>

        <nav className="flex-1 py-4">
          {visibleLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-parchment/10 text-brass border-r-2 border-brass"
                    : "text-parchment/70 hover:text-parchment hover:bg-parchment/5"
                }`
              }
            >
              <Icon className="text-lg" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-6 py-4 border-t border-parchment/10 text-xs text-parchment/50">
          Signed in as {user?.firstName} · <span className="text-brass">{user?.role}</span>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

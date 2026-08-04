import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Usage: <Route element={<RoleRoute allow={["ADMIN", "MANAGER"]} />}>...
 * This is a UX convenience only — every real permission check happens in
 * the backend's `authorize` middleware. Never treat this as the security
 * boundary.
 */
export default function RoleRoute({ allow }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}

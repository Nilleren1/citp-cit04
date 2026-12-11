import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../helpers/auth-context.tsx";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  return isLoggedIn ? children : <Navigate to="/login" state={{ from: location }} replace />;
}
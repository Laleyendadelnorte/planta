import {
  Outlet,
  createRootRoute,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { TRPCReactProvider } from "~/trpc/react";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  
  // Public routes that don't require authentication
  const publicRoutes = ["/", "/login", "/register"];
  
  useEffect(() => {
    const currentPath = location.pathname;
    const isPublicRoute = publicRoutes.some(route => currentPath === route);
    
    // Redirect to login if not authenticated and trying to access protected route
    if (!isAuthenticated() && !isPublicRoute) {
      navigate({ to: "/login" });
    }
    
    // Redirect to my-plants if authenticated and on login/register
    if (isAuthenticated() && (currentPath === "/login" || currentPath === "/register")) {
      navigate({ to: "/my-plants" });
    }
  }, [location.pathname, isAuthenticated, navigate]);
  
  return (
    <TRPCReactProvider>
      <Outlet />
    </TRPCReactProvider>
  );
}

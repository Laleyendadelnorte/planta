import { Link, useNavigate } from "@tanstack/react-router";
import { Leaf, History, Home, Heart, LogOut, User } from "lucide-react";
import { useAuthStore } from "~/store/useAuthStore";
import toast from "react-hot-toast";

export function Header() {
  const navigate = useNavigate();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  
  const handleLogout = () => {
    clearAuth();
    toast.success("Sesión cerrada");
    navigate({ to: "/" });
  };
  
  return (
    <header className="bg-gradient-to-r from-green-600 to-emerald-700 shadow-lg">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="rounded-full bg-white p-2 shadow-md group-hover:shadow-lg transition-shadow">
              <Leaf className="h-8 w-8 text-green-600" />
            </div>
            <div>
            <h1 className="text-2xl font-bold text-white">Planta AI</h1>
              <p className="text-sm text-green-100">
                Tu Doctor de Plantas Personal
              </p>
            </div>
          </Link>
          
          <nav className="flex items-center space-x-4">
            {isAuthenticated() ? (
              <>
                <Link
                  to="/my-plants"
                  className="flex items-center space-x-2 rounded-lg px-4 py-2 text-white hover:bg-white/10 transition-colors"
                >
                  <Heart className="h-5 w-5" />
                  <span className="hidden sm:inline">Mis Plantas</span>
                </Link>
                <Link
                  to="/history"
                  className="flex items-center space-x-2 rounded-lg px-4 py-2 text-white hover:bg-white/10 transition-colors"
                >
                  <History className="h-5 w-5" />
                  <span className="hidden sm:inline">Historial</span>
                </Link>
                
                {/* User menu */}
                <div className="flex items-center space-x-3 border-l border-white/20 pl-4">
                  <div className="hidden sm:block text-right">
                    <p className="text-sm font-medium text-white">
                      {user?.name || user?.email}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 rounded-lg bg-white/10 px-4 py-2 text-white hover:bg-white/20 transition-colors"
                    title="Cerrar sesión"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="hidden sm:inline">Salir</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center space-x-2 rounded-lg px-4 py-2 text-white hover:bg-white/10 transition-colors"
                >
                  <User className="h-5 w-5" />
                  <span>Iniciar Sesión</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center space-x-2 rounded-lg bg-white px-4 py-2 font-semibold text-green-600 hover:bg-green-50 transition-colors"
                >
                  <span>Registrarse</span>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

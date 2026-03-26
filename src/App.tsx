import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, signInWithGoogle, logout } from "./firebase";
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  CreditCard,
  LogOut,
  Menu,
  X,
  School,
  MessageSquare,
} from "lucide-react";
import { cn } from "./lib/utils";

// Components
import Dashboard from "./components/Dashboard";
import StudentList from "./components/StudentList";
import AddStudent from "./components/AddStudent";
import FeeManagement from "./components/FeeManagement";

function App() {
  const [user, loading] = useAuthState(auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background-light p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <School className="text-primary w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight mb-2">
            Tuition Manager
          </h1>
          <p className="text-gray-500 mb-8">
            Manage your students, fees, and reminders in one place.
          </p>
          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 font-bold py-3 px-4 rounded-xl hover:bg-gray-50 transition-all"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col lg:flex-row bg-background-light">
        {/* Sidebar for Desktop */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-primary p-1.5 rounded-lg text-white">
              <School size={24} />
            </div>
            <h1 className="text-xl font-bold text-black tracking-tight">
              Tuition Manager
            </h1>
          </div>

          <nav className="flex-1 space-y-2">
            <NavLink
              to="/"
              icon={<LayoutDashboard size={20} />}
              label="Dashboard"
            />
            <NavLink
              to="/students"
              icon={<Users size={20} />}
              label="Students"
            />
            <NavLink
              to="/add-student"
              icon={<PlusCircle size={20} />}
              label="Add Student"
            />
            <NavLink to="/fees" icon={<CreditCard size={20} />} label="Fees" />
          </nav>

          <div className="pt-6 border-t border-gray-100">
            <div className="flex items-center gap-3 mb-6 px-2">
              <img
                src={user.photoURL || ""}
                alt={user.displayName || ""}
                className="w-10 h-10 rounded-full border-2 border-primary/20"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate text-black">
                  {user.displayName}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-all font-bold text-sm"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <School className="text-primary" size={24} />
            <h1 className="text-lg font-bold text-black">Tuition Manager</h1>
          </div>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-600"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-white pt-20 px-6">
            <nav className="space-y-4">
              <NavLink
                to="/"
                icon={<LayoutDashboard size={24} />}
                label="Dashboard"
                onClick={() => setIsMenuOpen(false)}
              />
              <NavLink
                to="/students"
                icon={<Users size={24} />}
                label="Students"
                onClick={() => setIsMenuOpen(false)}
              />
              <NavLink
                to="/add-student"
                icon={<PlusCircle size={24} />}
                label="Add Student"
                onClick={() => setIsMenuOpen(false)}
              />
              <NavLink
                to="/fees"
                icon={<CreditCard size={24} />}
                label="Fees"
                onClick={() => setIsMenuOpen(false)}
              />
              <button
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-4 px-4 py-3 text-red-500 font-bold text-lg"
              >
                <LogOut size={24} />
                Logout
              </button>
            </nav>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<StudentList />} />
            <Route path="/add-student" element={<AddStudent />} />
            <Route path="/fees" element={<FeeManagement />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function NavLink({
  to,
  icon,
  label,
  onClick,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm",
        isActive
          ? "bg-primary text-white shadow-lg shadow-primary/20"
          : "text-gray-500 hover:bg-gray-100",
      )}
    >
      {icon}
      {label}
    </Link>
  );
}

export default App;

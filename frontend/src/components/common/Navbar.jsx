import { useState } from "react";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoMdClose, IoMdLogOut } from "react-icons/io";
import { useAuth } from "../../hooks/useAuth";
import { NavLink, useNavigate } from "react-router";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { state, logout } = useAuth();
  const loggedIn = state.isAuthenticated;
  const navigate = useNavigate();

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 bg-primary/95 backdrop-blur border-b border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <NavLink
          to="/"
          className="text-2xl font-bold tracking-tight text-brand hover:opacity-90 transition-opacity"
        >
          BlogApp
        </NavLink>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "text-brand bg-brand/10"
                  : "text-muted-text hover:text-body-text hover:bg-secondary"
              }`
            }
          >
            Home
          </NavLink>

          {loggedIn ? (
            <>
              <NavLink to="/dashboard/user" className="btn-primary btn-sm">
                Dashboard
              </NavLink>
              <button onClick={handleLogout} className="btn-danger btn-sm">
                <IoMdLogOut className="text-base" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn-secondary btn-sm">
                Login
              </NavLink>
              <NavLink to="/register" className="btn-primary btn-sm">
                Register
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden btn-icon p-2 rounded-lg text-2xl"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {isOpen ? <IoMdClose /> : <RxHamburgerMenu />}
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-primary px-4 py-4 flex flex-col gap-3 shadow-md">
          <NavLink
            to="/"
            end
            onClick={() => setIsOpen(false)}
            className="px-3 py-2 rounded-lg text-sm font-medium text-body-text hover:bg-secondary"
          >
            Home
          </NavLink>

          {loggedIn ? (
            <>
              <NavLink
                to="/dashboard/user"
                onClick={() => setIsOpen(false)}
                className="btn-primary btn-sm w-full"
              >
                Dashboard
              </NavLink>
              <button
                onClick={handleLogout}
                className="btn-danger btn-sm w-full"
              >
                <IoMdLogOut className="text-base" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={() => setIsOpen(false)}
                className="btn-secondary btn-sm w-full"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                onClick={() => setIsOpen(false)}
                className="btn-primary btn-sm w-full"
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

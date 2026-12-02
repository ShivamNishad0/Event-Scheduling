import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    showToast('Logged out successfully', 'info');
    navigate('/login');
  };

  const navLinkClass = (path) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-amber-400/15 text-amber-400'
        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/70'
    }`;

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-zinc-950/85 border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white font-bold text-lg tracking-tight hover:opacity-90 transition-opacity"
          >
            <span className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <i className="fa-regular fa-calendar-check text-base" />
            </span>
            <span>
              Event<span className="text-amber-400">Scheduler</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link to="/" className={navLinkClass('/')}>
                  Events
                </Link>
                <Link to="/create-event" className={navLinkClass('/create-event')}>
                  <i className="fa-solid fa-plus mr-1.5 text-xs" />
                  Create Event
                </Link>
                <Link to="/profile" className={navLinkClass('/profile')}>
                  <i className="fa-regular fa-user mr-1.5 text-xs" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-2 px-4 py-2 rounded-lg text-sm font-semibold border border-amber-400/60 text-amber-400 hover:bg-amber-400 hover:text-zinc-950 transition-all cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/" className={navLinkClass('/')}>
                  Events
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-200 hover:text-white hover:bg-zinc-800/70 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors shadow-sm shadow-amber-400/20"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} />
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="md:hidden border-t border-zinc-800/80 bg-zinc-950 px-4 py-3 space-y-1.5">
          {isAuthenticated ? (
            <>
              <Link to="/" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/')}`}>
                Events
              </Link>
              <Link to="/create-event" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/create-event')}`}>
                Create Event
              </Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/profile')}`}>
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-amber-400 hover:bg-amber-400/10 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/')}`}>
                Events
              </Link>
              <Link to="/login" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/login')}`}>
                Login
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className={`block ${navLinkClass('/signup')}`}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

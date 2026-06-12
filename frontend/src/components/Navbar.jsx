import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, User, Car, Shield, LayoutDashboard, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const isActive = (path) =>
    location.pathname === path
      ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
      : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400';

  const NavLinks = () => (
    <>
      <Link to="/" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/')}`}>Home</Link>

      {!isAuthenticated && (
        <Link to="/vehicles" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/vehicles')}`}>Browse</Link>
      )}

      {/* Customer Links */}
      {isAuthenticated && user?.role === 'customer' && (
        <>
          <Link to="/vehicles" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/vehicles')}`}>Browse</Link>
          <Link to="/bookings" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/bookings')}`}>My Bookings</Link>
          <Link to="/profile" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/profile')}`}>Profile</Link>
        </>
      )}

      {/* Owner Links */}
      {isAuthenticated && user?.role === 'owner' && (
        <>
          <Link to="/vehicles" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/vehicles')}`}>Browse</Link>
          <Link to="/owner-dashboard" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/owner-dashboard')}`}>Dashboard</Link>
          <Link to="/owner-vehicles" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/owner-vehicles')}`}>My Fleet</Link>
          <Link to="/owner-bookings" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/owner-bookings')}`}>Fleet Bookings</Link>
          <Link to="/bookings" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/bookings')}`}>My Rentals</Link>
        </>
      )}

      {/* Admin Links */}
      {isAuthenticated && user?.role === 'admin' && (
        <>
          <Link to="/admin" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/admin')}`}>Dashboard</Link>
          <Link to="/admin/vehicles" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/admin/vehicles')}`}>Vehicles</Link>
          <Link to="/admin/users" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/admin/users')}`}>Users</Link>
          <Link to="/admin/bookings" onClick={() => setMobileOpen(false)} className={`transition-colors text-sm ${isActive('/admin/bookings')}`}>Bookings</Link>
        </>
      )}
    </>
  );

  const roleBadgeColor = {
    owner: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    customer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    admin: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-600 rounded-lg text-white">
              <Car className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-300">
              DriveEase
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-orange-500 border border-orange-300 rounded px-1.5 py-0.5">🇮🇳 India</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-6 items-center">
            <NavLinks />
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-indigo-400 dark:hover:bg-gray-800 transition-all duration-200"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${roleBadgeColor[user?.role] || ''}`}>
                  {user?.role === 'admin' ? <LayoutDashboard className="h-3 w-3 mr-1" /> : user?.role === 'owner' ? <Shield className="h-3 w-3 mr-1" /> : <User className="h-3 w-3 mr-1" />}
                  {user?.role}
                </span>
                <span className="hidden lg:block text-sm font-medium text-gray-700 dark:text-gray-300 border-l border-gray-200 dark:border-gray-800 pl-3">
                  {user?.name.split(' ')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 p-2 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all duration-200 text-sm font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs">Logout</span>
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">Login</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all duration-200">Register</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 py-4 space-y-2 flex flex-col">
            <NavLinks />
            {!isAuthenticated && (
              <div className="flex space-x-2 pt-2 border-t border-gray-100 dark:border-gray-800 mt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 text-sm font-medium text-indigo-600 border border-indigo-300 rounded-lg">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg">Register</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

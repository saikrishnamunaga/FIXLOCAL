import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from './Button';
import { 
  Wrench, 
  Sparkles, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  PlusCircle, 
  ChevronDown,
  Briefcase,
  MapPin,
  User,
  Heart,
  Bell,
  Settings,
  ShieldCheck
} from 'lucide-react';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, isAuthenticated, logout, quickLoginAs, role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Find Repairers', path: '/repairers' },
    { label: 'Categories', path: '/categories' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'About', path: '/about' },
  ];

  const getDashboardPath = () => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'repairer') return '/repairer/dashboard';
    return '/customer/dashboard';
  };

  const getDashboardLabel = () => {
    if (role === 'admin') return 'Admin Portal';
    if (role === 'repairer') return 'Partner Dashboard';
    return 'My Bookings';
  };

  const handleRoleSwitch = async (newRole: UserRole) => {
    await quickLoginAs(newRole);
    setIsRoleDropdownOpen(false);
    if (newRole === 'admin') navigate('/admin/dashboard');
    else if (newRole === 'repairer') navigate('/repairer/dashboard');
    else navigate('/customer/dashboard');
  };

  const handleBookRepairClick = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent('/requests/new')}&message=${encodeURIComponent('Please log in or create an account to book a repair service.')}`);
      return;
    }
    navigate('/requests/new');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F0F1EB]/95 backdrop-blur-md border-b border-[#E2E5DC] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#53564E] flex items-center justify-center text-[#E2EF9E] shadow-sm transition-transform group-hover:scale-105">
              <span className="relative flex items-center justify-center">
                <Wrench className="w-5 h-5 transition-transform group-hover:rotate-12" />
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-[#242721] flex items-center gap-1.5">
                FixLocal
                <span className="inline-block w-2 h-2 rounded-full bg-[#E2EF9E]"></span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#64685E] -mt-1 flex items-center gap-1">
                <span>Hyderabad</span> &bull; <span>Repair & Reuse</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/70 p-1.5 rounded-full border border-[#E2E5DC] shadow-xs">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path || (link.path === '/repairers' && location.pathname.startsWith('/repairer'));
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-xs font-semibold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#53564E] text-white shadow-xs'
                      : 'text-[#53564E] hover:text-[#242721] hover:bg-[#E8EAE3]/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            
            {/* Quick Perspective Switcher for Testing */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsRoleDropdownOpen(!isRoleDropdownOpen);
                  setIsUserMenuOpen(false);
                }}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-[#E2E5DC] text-[#53564E] hover:border-[#53564E]/40 cursor-pointer shadow-2xs"
                title="Switch test persona"
              >
                <span className="w-2 h-2 rounded-full bg-[#E2EF9E] ring-2 ring-[#53564E]/20" />
                <span>View: <strong className="capitalize">{role || 'Guest'}</strong></span>
                <ChevronDown className="w-3 h-3 text-[#64685E]" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-[#E2E5DC] py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-[#8E9287] uppercase tracking-wider">
                    Quick Persona Switch
                  </div>
                  <button
                    onClick={() => handleRoleSwitch('customer')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F0F1EB] cursor-pointer ${role === 'customer' ? 'font-bold text-[#242721]' : 'text-[#53564E]'}`}
                  >
                    <span>Customer (Priya S.)</span>
                    {role === 'customer' && <span className="text-[#3E4B18] font-bold">&bull; Active</span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('repairer')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F0F1EB] cursor-pointer ${role === 'repairer' ? 'font-bold text-[#242721]' : 'text-[#53564E]'}`}
                  >
                    <span>Partner (Sri Sai Elec.)</span>
                    {role === 'repairer' && <span className="text-[#3E4B18] font-bold">&bull; Active</span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('admin')}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F0F1EB] cursor-pointer ${role === 'admin' ? 'font-bold text-[#242721]' : 'text-[#53564E]'}`}
                  >
                    <span>Admin (FixLocal Hyd)</span>
                    {role === 'admin' && <span className="text-[#3E4B18] font-bold">&bull; Active</span>}
                  </button>
                  {isAuthenticated && (
                    <div className="border-t border-[#E8EAE3] mt-1 pt-1">
                      <button
                        onClick={() => { logout(); setIsRoleDropdownOpen(false); }}
                        className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Log Out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Authenticated User Menu */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {role === 'customer' && (
                  <Button
                    variant="accent"
                    size="sm"
                    icon={<PlusCircle className="w-3.5 h-3.5" />}
                    onClick={handleBookRepairClick}
                  >
                    Book Repair
                  </Button>
                )}

                {/* User Dropdown Trigger */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(!isUserMenuOpen);
                      setIsRoleDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-white border border-[#E2E5DC] hover:border-[#53564E]/40 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#53564E] text-[#E2EF9E] flex items-center justify-center font-bold text-xs uppercase">
                      {user?.full_name ? user.full_name[0] : 'U'}
                    </div>
                    <span className="text-xs font-bold text-[#242721] max-w-[100px] truncate">
                      {user?.full_name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#8E9287]" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#E2E5DC] py-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-4 py-2 border-b border-[#E8EAE3]">
                        <p className="text-xs font-bold text-[#242721] truncate">{user?.full_name}</p>
                        <p className="text-[11px] text-[#8E9287] truncate">{user?.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#F0F1EB] text-[10px] font-bold uppercase tracking-wider text-[#53564E]">
                          {role}
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          to={getDashboardPath()}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#8E9287]" />
                          <span>Dashboard</span>
                        </Link>

                        {role === 'customer' && (
                          <>
                            <Link
                              to="/customer/bookings"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Wrench className="w-4 h-4 text-[#8E9287]" />
                              <span>My Bookings</span>
                            </Link>
                            <Link
                              to="/customer/favourites"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Heart className="w-4 h-4 text-[#8E9287]" />
                              <span>Saved Favourites</span>
                            </Link>
                            <Link
                              to="/customer/notifications"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Bell className="w-4 h-4 text-[#8E9287]" />
                              <span>Notifications</span>
                            </Link>
                            <Link
                              to="/customer/profile"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Settings className="w-4 h-4 text-[#8E9287]" />
                              <span>Profile Settings</span>
                            </Link>
                          </>
                        )}

                        {role === 'repairer' && (
                          <>
                            <Link
                              to="/repairer/requests"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Wrench className="w-4 h-4 text-[#8E9287]" />
                              <span>Job Requests</span>
                            </Link>
                            <Link
                              to="/repairer/profile/edit"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <Settings className="w-4 h-4 text-[#8E9287]" />
                              <span>Edit Business Profile</span>
                            </Link>
                          </>
                        )}

                        {role === 'admin' && (
                          <>
                            <Link
                              to="/admin/users"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <User className="w-4 h-4 text-[#8E9287]" />
                              <span>Manage Users</span>
                            </Link>
                            <Link
                              to="/admin/verifications"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#53564E] hover:bg-[#F0F1EB] hover:text-[#242721] transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4 text-[#8E9287]" />
                              <span>Verifications Queue</span>
                            </Link>
                          </>
                        )}
                      </div>

                      <div className="border-t border-[#E8EAE3] pt-1">
                        <button
                          onClick={() => {
                            logout();
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" size="sm">
                    Register
                  </Button>
                </Link>
                <Link to="/register?role=repairer">
                  <Button variant="accent" size="sm" icon={<Briefcase className="w-3.5 h-3.5" />}>
                    Become a Partner
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 rounded-xl bg-white border border-[#E2E5DC] text-[#53564E] hover:bg-[#F0F1EB] cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E2E5DC] px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between ${
                  location.pathname === link.path
                    ? 'bg-[#53564E] text-white'
                    : 'text-[#53564E] hover:bg-[#F0F1EB]'
                }`}
              >
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E8EAE3]">
            <span className="text-xs font-medium text-[#64685E] block mb-2">Switch Test View:</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { handleRoleSwitch('customer'); setIsMobileMenuOpen(false); }}
                className={`py-1.5 text-xs rounded-lg border text-center font-medium ${role === 'customer' ? 'bg-[#53564E] text-white' : 'bg-[#F0F1EB] text-[#53564E]'}`}
              >
                Customer
              </button>
              <button
                onClick={() => { handleRoleSwitch('repairer'); setIsMobileMenuOpen(false); }}
                className={`py-1.5 text-xs rounded-lg border text-center font-medium ${role === 'repairer' ? 'bg-[#53564E] text-white' : 'bg-[#F0F1EB] text-[#53564E]'}`}
              >
                Partner
              </button>
              <button
                onClick={() => { handleRoleSwitch('admin'); setIsMobileMenuOpen(false); }}
                className={`py-1.5 text-xs rounded-lg border text-center font-medium ${role === 'admin' ? 'bg-[#53564E] text-white' : 'bg-[#F0F1EB] text-[#53564E]'}`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8EAE3] flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Button variant="outline" className="w-full">
                    {getDashboardLabel()}
                  </Button>
                </Link>
                {role === 'customer' && (
                  <Button
                    variant="accent"
                    className="w-full"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleBookRepairClick();
                    }}
                  >
                    Book a Repair
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="w-full text-rose-600"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Log Out
                </Button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Register
                    </Button>
                  </Link>
                </div>
                <Link to="/register?role=repairer" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="accent" className="w-full" icon={<Briefcase className="w-4 h-4" />}>
                    Become a Repair Partner
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

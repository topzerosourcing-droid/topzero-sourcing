import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Search, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  Calendar,
  Check,
  ExternalLink,
  Phone
} from 'lucide-react';
import { auth } from '@/src/lib/firebase';
import { signOut } from 'firebase/auth';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'contact' | 'supplier' | 'rfq' | 'deal';
}

interface TopbarProps {
  onToggleSidebarMobile: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onNavigateToTab: (tab: string) => void;
  onSearch?: (query: string) => void;
}

export default function Topbar({
  onToggleSidebarMobile,
  theme,
  onToggleTheme,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onNavigateToTab,
  onSearch
}: TopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showContactDropdown, setShowContactDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const contactDropdownRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (contactDropdownRef.current && !contactDropdownRef.current.contains(event.target as Node)) {
        setShowContactDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date().toLocaleDateString('en-US', options);
  };

  const adminEmail = auth.currentUser?.email || 'admin@topzero.com';
  const adminName = auth.currentUser?.displayName || 'TopZero Sourcing';

  return (
    <header className="sticky top-0 h-16 bg-slate-900 border-b border-slate-800 text-slate-100 px-6 flex items-center justify-between z-30">
      
      {/* Mobile Toggle & Search Bar Frame */}
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onToggleSidebarMobile}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative max-w-md w-full">
          <span className="absolute left-3.5 text-slate-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search buyers, manufacturers, quotations..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (onSearch) onSearch(e.target.value);
            }}
            className="w-full text-xs font-medium bg-slate-950/80 border border-slate-800/80 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 py-2.5 pl-11 pr-4 rounded-xl outline-none transition-all placeholder:text-slate-500"
          />
        </form>
      </div>

      {/* Right Side Tools & Settings */}
      <div className="flex items-center gap-4 shrink-0">
        
        {/* Calendar Date Frame */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-800/50 bg-slate-950/20 text-slate-400 font-mono text-[10px] font-semibold">
          <Calendar size={14} className="text-blue-500" />
          <span>{formatDate()}</span>
        </div>

        {/* Quick Contact Dropdown */}
        <div className="relative" ref={contactDropdownRef}>
          <button
            onClick={() => {
              setShowContactDropdown(!showContactDropdown);
              setShowNotifications(false);
              setShowProfileMenu(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-800/50 bg-slate-950/20 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer text-[10px] font-semibold font-mono"
            title="Sourcing Coordination Channels"
          >
            <Phone size={12} className="text-[#25D366]" />
            <span className="hidden sm:inline">Quick Contacts</span>
          </button>
          {showContactDropdown && (
            <div className="absolute right-0 mt-3 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 text-left">
              <div className="p-3.5 border-b border-slate-800 bg-slate-950/20">
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase block">Coordination Channels</span>
              </div>
              <div className="p-3.5 space-y-3.5 text-xs text-slate-300 font-medium">
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase block mb-1 leading-none">Direct Sourcing WhatsApp</p>
                  <a href="https://wa.me/26774061099" target="_blank" rel="noopener noreferrer" className="text-[#25D366] font-bold font-mono hover:underline flex items-center gap-1 text-[11px] mt-1">
                    <span>+267 74 061 099</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase block mb-1 leading-none">Escrow Desk Inquiries</p>
                  <a href="mailto:topzerosourcing@gmail.com" className="text-slate-200 hover:text-blue-400 font-semibold font-mono text-[11px] block mt-1">
                    topzerosourcing@gmail.com
                  </a>
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-500 uppercase block mb-1 leading-none">Administrative Coordinator</p>
                  <a href="mailto:admin@topzero.com" className="text-slate-200 hover:text-blue-400 font-semibold font-mono text-[11px] block mt-1">
                    admin@topzero.com
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle (Vite Theme Context Trigger) */}
        <button
          onClick={onToggleTheme}
          className="p-2.5 rounded-xl border border-slate-800/50 bg-slate-950/20 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Toggle system theme mode"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notification Bell with Badge Count */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2.5 rounded-xl border border-slate-800/50 bg-slate-950/20 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer relative"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown Container */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 text-left">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-extrabold text-white">System Actions ({unreadCount})</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={() => {
                      onMarkAllNotificationsRead();
                      setShowNotifications(false);
                    }}
                    className="text-[10px] text-blue-400 hover:text-blue-300 font-bold transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Feed List */}
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 font-medium">
                    No new administrative notifications.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div 
                      key={item.id} 
                      className={`p-3.5 transition-colors hover:bg-slate-850 flex items-start justify-between gap-2.5 cursor-pointer ${
                        !item.read ? 'bg-blue-600/5' : ''
                      }`}
                      onClick={() => {
                        onMarkNotificationRead(item.id);
                        if (item.type === 'contact') onNavigateToTab('messages');
                        else if (item.type === 'supplier') onNavigateToTab('suppliers');
                        else if (item.type === 'rfq') onNavigateToTab('quotations');
                        else if (item.type === 'deal') onNavigateToTab('deals');
                        setShowNotifications(false);
                      }}
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-200 leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          {item.description}
                        </p>
                        <p className="text-[9px] font-mono text-slate-500">
                          {item.time}
                        </p>
                      </div>
                      {!item.read && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMarkNotificationRead(item.id);
                          }}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                          title="Mark as read"
                        >
                          <Check size={10} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Trigger & Menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-800/50 bg-slate-950/20 hover:bg-slate-800 cursor-pointer text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center uppercase">
              {adminName.charAt(0)}
            </div>
            <span className="hidden sm:inline text-xs font-bold text-slate-300 pr-1">
              {adminName}
            </span>
          </button>

          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 text-left">
              <div className="p-4 border-b border-slate-800 bg-slate-950/20">
                <p className="text-xs font-bold text-white truncate leading-tight">{adminName}</p>
                <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">{adminEmail}</p>
              </div>
              <div className="p-2 space-y-0.5">
                <button
                  onClick={() => {
                    onNavigateToTab('settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-3.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  <User size={16} className="text-slate-500" />
                  My profile details
                </button>
                <button
                  onClick={() => {
                    onNavigateToTab('settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-3.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  <Settings size={16} className="text-slate-500" />
                  System preferences
                </button>
                <div className="border-t border-slate-800/80 my-1.5" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3.5 px-3 py-2 text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut size={16} className="text-rose-400" />
                  Logout Session
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Factory, 
  FileText, 
  Briefcase, 
  HeartHandshake, 
  CheckSquare, 
  Folder, 
  BarChart3, 
  Mail, 
  Settings, 
  LogOut, 
  X, 
  UserCheck 
} from 'lucide-react';
import { auth } from '@/src/lib/firebase';
import { signOut } from 'firebase/auth';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  badgeCounts?: {
    dashboard?: number;
    buyers?: number;
    suppliers?: number;
    quotations?: number;
    deals?: number;
    crm?: number;
    tasks?: number;
    files?: number;
    analytics?: number;
    messages?: number;
    settings?: number;
  };
}

export default function Sidebar({ 
  currentTab, 
  onTabChange, 
  isOpenMobile, 
  onCloseMobile,
  badgeCounts = {} 
}: SidebarProps) {
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'buyers', label: 'Buyers', icon: Users, badge: badgeCounts.buyers },
    { id: 'suppliers', label: 'Suppliers', icon: Factory, badge: badgeCounts.suppliers },
    { id: 'quotations', label: 'Quotations', icon: FileText, badge: badgeCounts.quotations },
    { id: 'deals', label: 'Deals', icon: Briefcase, badge: badgeCounts.deals },
    { id: 'crm', label: 'CRM Desk', icon: HeartHandshake, badge: badgeCounts.crm },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: badgeCounts.tasks },
    { id: 'files', label: 'File Manager', icon: Folder, badge: badgeCounts.files },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'messages', label: 'Messages', icon: Mail, badge: badgeCounts.messages },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const adminEmail = auth.currentUser?.email || 'admin@topzero.com';
  const adminName = auth.currentUser?.displayName || 'TopZero Executive';

  return (
    <>
      {/* Mobile Backdrop Mask */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar Drawer */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 w-[260px] bg-slate-900 border-r border-slate-800 text-slate-300 z-50 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Branding Area */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white text-base shadow-lg shadow-blue-500/10">
              TZ
            </div>
            <div className="text-left">
              <span className="font-extrabold text-white text-base tracking-tight uppercase block leading-none">
                TopZero
              </span>
              <span className="text-[10px] font-semibold text-blue-400 font-mono tracking-wider uppercase block mt-1">
                Sourcing Admin
              </span>
            </div>
          </div>
          
          {/* Mobile close button */}
          <button 
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Middle Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={16} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none shrink-0 ${
                    isActive ? 'bg-white text-blue-600' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile Mini-Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 p-2 rounded-2xl border border-slate-800/40 bg-slate-900/50">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <UserCheck size={18} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-xs font-bold text-white truncate leading-tight">
                {adminName}
              </p>
              <p className="text-[10px] text-slate-500 font-mono truncate">
                {adminEmail}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
              title="Logout Session"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

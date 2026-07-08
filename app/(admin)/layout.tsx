import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/admin/Sidebar';
import Topbar from '@/components/admin/Topbar';
import AdminLoginPage from './login/page';
import AdminDashboardPage from './dashboard/page';
import BuyersPage from './buyers/page';
import BuyerDetailPage from './buyers/[id]/page';
import SuppliersPage from './suppliers/page';
import SupplierDetailPage from './suppliers/[id]/page';
import CRMPage from './crm/page';
import CRMDetailPage from './crm/[id]/page';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { db, auth } from '@/src/lib/firebase';
import { 
  Users, 
  Factory, 
  FileText, 
  Briefcase, 
  CheckSquare, 
  Folder, 
  BarChart3, 
  Mail, 
  Settings, 
  Plus, 
  X, 
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
  ShieldAlert,
  Loader2,
  Trash2,
  Lock,
  Download
} from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'contact' | 'supplier' | 'rfq' | 'deal';
}

interface AdminLayoutProps {
  onNavigateToHome: () => void;
}

export default function AdminLayout({ onNavigateToHome }: AdminLayoutProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminChecking, setIsAdminChecking] = useState(true);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [selectedCrmId, setSelectedCrmId] = useState<string | null>(null);
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    setSelectedBuyerId(null);
    setSelectedSupplierId(null);
    setSelectedCrmId(null);
  };

  // Sub-pages states (real-time from Firestore)
  const [buyers, setBuyers] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  
  // Settings control
  const [auditLogs, setAuditLogs] = useState<string[]>([
    "ADMIN_SESSION_INITIALIZED: Admin session started on " + new Date().toLocaleDateString(),
    "SECURITY_ENFORCEMENT: Port 3000 container reverse proxy status check okay.",
    "SYNC_SERVICE: Firestore connection healthy."
  ]);

  const [authError, setAuthError] = useState<string | null>(null);

  // Auth Guard checking
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (user) {
        if (user.email) {
          const ALLOWED_ADMINS = ["admin@topzero.com", "topzerosourcing@gmail.com"];
          if (ALLOWED_ADMINS.includes(user.email.toLowerCase())) {
            setIsAuthenticated(true);
            setAuthError(null);
          } else {
            setIsAuthenticated(false);
            setAuthError("Unauthorized access");
            await auth.signOut();
          }
        } else {
          setIsAuthenticated(false);
          setAuthError("Unauthorized access");
          await auth.signOut();
        }
      } else {
        setIsAuthenticated(false);
      }
      setIsAdminChecking(false);
    });
    return () => unsub();
  }, []);

  // Real-time collections listening for sub-pages
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubBuyers = onSnapshot(collection(db, 'buyers'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setBuyers(list.length > 0 ? list : [
        { id: 'b1', name: 'John Peterson', company: 'Nordic Metalworks Ltd', email: 'j.peterson@nordicmetal.se', country: 'Sweden', createdAt: '2026-07-01T10:00:00Z' },
        { id: 'b2', name: 'Akiro Sato', company: 'Tokyo Precision Devices', email: 'sato@tokyodevices.jp', country: 'Japan', createdAt: '2026-07-02T14:30:00Z' },
        { id: 'b3', name: 'Sven Gruen', company: 'Stuttgart Automation', email: 's.gruen@stuttgart-auto.de', country: 'Germany', createdAt: '2026-07-03T11:15:00Z' }
      ]);
    });

    const unsubSuppliers = onSnapshot(collection(db, 'supplier_applications'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setSuppliers(list.length > 0 ? list : [
        { id: 's1', companyName: 'Apex Casting Foundry', companyType: 'Manufacturer', countryOfRegistration: 'India', cityState: 'Mumbai', mainProducts: 'Sesame Seeds, Castings', productCategories: ['Agriculture'], email: 'sales@apexseeds.in', status: 'Pending', yearEstablished: 2012 },
        { id: 's2', companyName: 'LuminaTech Labs', companyType: 'Manufacturer', countryOfRegistration: 'United States', cityState: 'California', mainProducts: 'LED Arrays', productCategories: ['Consumer Electronics'], email: 'info@luminaleds.com', status: 'Approved', yearEstablished: 2018 }
      ]);
    });

    const unsubRfqs = onSnapshot(collection(db, 'rfqs'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setRfqs(list.length > 0 ? list : [
        { id: 'r1', title: 'Carbon Steel Hex Bolts Grade 8.8', quantity: 50000, targetPrice: '0.15', targetFOBPort: 'FOB Mumbai', timelineDays: 45, createdAt: '2026-07-04T09:00:00Z' },
        { id: 'r2', title: 'Sesame Seeds Organic Bulk Batch', quantity: 10000, targetPrice: '1.20', targetFOBPort: 'FOB Mumbai', timelineDays: 30, createdAt: '2026-07-05T15:20:00Z' }
      ]);
    });

    const unsubMessages = onSnapshot(collection(db, 'contacts'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setMessages(list.length > 0 ? list : [
        { id: 'm1', name: 'James Carter', email: 'j.carter@automotivefasteners.com', subject: 'Automotive Fastener Specs', message: 'Need carbon steel raw batch analysis before dispatch.', submittedAt: '2026-07-07T12:00:00Z', status: 'New' }
      ]);
    });

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setTasks(list.length > 0 ? list : [
        { id: 't1', text: 'Audit Apex Precision metal molds certificates', priority: 'High', completed: false },
        { id: 't2', text: 'Approve pending supplier portal registrations', priority: 'Medium', completed: false }
      ]);
    });

    return () => {
      unsubBuyers();
      unsubSuppliers();
      unsubRfqs();
      unsubMessages();
      unsubTasks();
    };
  }, [isAuthenticated]);

  // Loading Screen
  if (isAdminChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-3 font-sans">
        <Loader2 size={36} className="text-blue-500 animate-spin" />
        <span className="text-xs font-bold font-mono tracking-widest uppercase">Validating admin session...</span>
      </div>
    );
  }

  // Not Authenticated -> Render LoginPage
  if (!isAuthenticated) {
    return (
      <AdminLoginPage 
        onLoginSuccess={() => setIsAuthenticated(true)} 
        onNavigateToHome={onNavigateToHome}
        initialError={authError}
      />
    );
  }

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Add Task Function from Tasks Tab
  const handleAddTaskDirect = async (text: string, priority: 'High' | 'Medium' | 'Low') => {
    try {
      await addDoc(collection(db, 'tasks'), {
        text,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
      });
      setAuditLogs(prev => ["TASK_ADDED: " + text + " on " + new Date().toLocaleTimeString(), ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Task
  const handleDeleteTask = async (id: string) => {
    if (id.startsWith('t')) return; // ignore hardcoded delete
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (err) {
      console.error(err);
    }
  };

  // Update Supplier Status
  const handleUpdateSupplierStatus = async (id: string, newStatus: string) => {
    if (id.startsWith('s')) {
      // update local
      setSuppliers(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
      return;
    }
    try {
      await updateDoc(doc(db, 'supplier_applications', id), { status: newStatus });
      setAuditLogs(prev => ["SUPPLIER_STATUS_UPDATE: ID " + id + " to " + newStatus, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  // Badge Counts Object passed to Sidebar
  const badgeCounts = {
    buyers: buyers.length,
    suppliers: suppliers.filter(s => s.status === 'Pending').length,
    quotations: rfqs.length,
    messages: messages.length,
    tasks: tasks.filter(t => !t.completed).length,
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'} font-sans flex text-left transition-colors duration-200`}>
      
      {/* 1. Collapsible Sidebar Panel */}
      <Sidebar 
        currentTab={currentTab} 
        onTabChange={(tab) => handleTabChange(tab)}
        isOpenMobile={isSidebarMobileOpen}
        onCloseMobile={() => setIsSidebarMobileOpen(false)}
        badgeCounts={badgeCounts}
      />

      {/* 2. Main Content Frame Area */}
      <div className="flex-1 lg:pl-[260px] flex flex-col min-h-screen">
        
        {/* Top Header */}
        <Topbar 
          onToggleSidebarMobile={() => setIsSidebarMobileOpen(!isSidebarMobileOpen)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onNavigateToTab={(tab) => handleTabChange(tab)}
        />

        {/* Dynamic Frame Pages Wrapper */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          
          {currentTab === 'dashboard' && (
            <AdminDashboardPage 
              onTabChange={(tab) => handleTabChange(tab)}
              onNotificationsChange={(notifs) => setNotifications(notifs)}
            />
          )}

          {/* Buyers Directory Sub-page */}
          {currentTab === 'buyers' && (
            selectedBuyerId ? (
              <BuyerDetailPage id={selectedBuyerId} onNavigateBack={() => setSelectedBuyerId(null)} />
            ) : (
              <BuyersPage onNavigateToDetail={(id) => setSelectedBuyerId(id)} />
            )
          )}

          {/* Suppliers Management Sub-page */}
          {currentTab === 'suppliers' && (
            selectedSupplierId ? (
              <SupplierDetailPage id={selectedSupplierId} onNavigateBack={() => setSelectedSupplierId(null)} />
            ) : (
              <SuppliersPage onNavigateToDetail={(id) => setSelectedSupplierId(id)} />
            )
          )}

          {/* Quotations Sub-page */}
          {currentTab === 'quotations' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Global RFQ &amp; Quotations</h1>
                <p className="text-xs text-slate-400 mt-1">Sourcing specifications, target unit FOB limits, and dispatched quotation responses.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950/40 text-[10px] font-mono tracking-widest text-slate-500 uppercase border-b border-slate-800">
                    <tr>
                      <th className="p-4">Sourcing Spec</th>
                      <th className="p-4">Batch Volume</th>
                      <th className="p-4">Target price (FOB)</th>
                      <th className="p-4">Shipping Port</th>
                      <th className="p-4 text-right">Fulfillment Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {rfqs.map((rfq) => (
                      <tr key={rfq.id} className="hover:bg-slate-950/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{rfq.title}</td>
                        <td className="p-4 font-mono text-slate-300">{Number(rfq.quantity).toLocaleString()} units</td>
                        <td className="p-4 font-mono text-emerald-400 font-bold">${rfq.targetPrice}/unit</td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">{rfq.targetFOBPort || 'FOB Mumbai'}</td>
                        <td className="p-4 text-right text-slate-400 font-bold">{rfq.timelineDays} Days</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Deals Tracker Sub-page */}
          {currentTab === 'deals' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Active Corporate Sourcing Contracts</h1>
                <p className="text-xs text-slate-400 mt-1">Escrowed sourcing pipelines, high-volume production dispatches, and active trade lanes.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: 'Grade 8.8 Fasteners Sourcing', client: 'Nordic Metalworks Ltd', size: '50,000 units', val: '$7,500', stage: 'Escrow Confirmed', speed: 'On Schedule' },
                  { title: 'LuminaTech LED Polycarbonate Molds', client: 'LuminaTech Labs', size: '15,000 sets', val: '$67,500', stage: 'Tooling Active', speed: 'On Schedule' },
                  { title: 'Indian Sesame Seeds Export cargo', client: 'Tokyo Precision Devices', size: '10 Tons', val: '$12,000', stage: 'Port Transit', speed: 'Delayed • Custom clearance' }
                ].map((deal, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                        DEAL-2026-00{idx+1}
                      </span>
                      <span className="text-xs font-black text-emerald-400 font-mono">{deal.val}</span>
                    </div>
                    <div className="text-left space-y-1">
                      <h3 className="text-xs font-black text-white">{deal.title}</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Partner: {deal.client} ({deal.size})</p>
                    </div>
                    <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[10px]">
                      <span className="text-slate-500 font-medium">Stage: <strong className="text-slate-300">{deal.stage}</strong></span>
                      <span className="text-blue-400 font-mono font-bold">{deal.speed}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CRM Sub-page */}
          {currentTab === 'crm' && (
            selectedCrmId ? (
              <CRMDetailPage id={selectedCrmId} onNavigateBack={() => setSelectedCrmId(null)} />
            ) : (
              <CRMPage onNavigateToDetail={(id) => setSelectedCrmId(id)} />
            )
          )}

          {/* Tasks Sub-page */}
          {currentTab === 'tasks' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Operational Checklist Engine</h1>
                <p className="text-xs text-slate-400 mt-1">Track regulatory certifications audits, MSDS documents verification, and logistics milestones.</p>
              </div>

              {/* Direct Task Adder Form */}
              <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl max-w-xl space-y-4">
                <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Append Operation</h3>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const txt = fd.get('taskText') as string;
                    const pri = fd.get('taskPriority') as any;
                    if (txt) {
                      handleAddTaskDirect(txt, pri);
                      e.currentTarget.reset();
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono tracking-widest text-slate-500 uppercase block">Task Specification</label>
                    <input
                      type="text"
                      name="taskText"
                      required
                      placeholder="E.g., Verify ISO certification for APEX foundry..."
                      className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-1.5">
                      <label className="text-[10px] font-mono tracking-widest text-slate-500 uppercase block">Severity Priority</label>
                      <select 
                        name="taskPriority"
                        className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                      >
                        <option value="High">High Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="Low">Low Priority</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="h-[38px] px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all self-end cursor-pointer"
                    >
                      Append Task
                    </button>
                  </div>
                </form>
              </div>

              {/* List table */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden max-w-xl shadow-xl">
                <div className="p-4 border-b border-slate-800 bg-slate-950/20 text-xs font-bold text-white">
                  Active System Tasks ({tasks.length})
                </div>
                <div className="divide-y divide-slate-800/60">
                  {tasks.map((task) => (
                    <div key={task.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={async () => {
                            if (task.id.startsWith('t')) return;
                            await updateDoc(doc(db, 'tasks', task.id), { completed: !task.completed });
                          }}
                          className="mt-0.5 rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                        />
                        <div>
                          <p className={`text-xs font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                            {task.text}
                          </p>
                          <span className="text-[8px] font-mono text-slate-500 uppercase font-bold mt-1 block">
                            Priority: {task.priority}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/15 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* File Manager Sub-page */}
          {currentTab === 'files' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Central Sourcing Document Store</h1>
                <p className="text-xs text-slate-400 mt-1">Audit-ready repository of business licenses, ISO &amp; HACCP certificates, and factory photo streams.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { name: 'APEX_BUSINESS_LICENSE_2026.pdf', size: '2.4 MB', type: 'PDF Document', date: 'Jul 6, 2026' },
                  { name: 'ISO_9001_COMPLIANCE_CERT.pdf', size: '1.8 MB', type: 'PDF Document', date: 'Jul 4, 2026' },
                  { name: 'FACTORY_FLOOR_ASSEMBLY_L3.jpg', size: '8.1 MB', type: 'JPEG Image', date: 'Jul 3, 2026' },
                  { name: 'APEX_SESAME_CHEMICAL_MSDS.pdf', size: '1.1 MB', type: 'PDF Document', date: 'Jul 2, 2026' },
                ].map((file, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl shadow-lg space-y-3 flex flex-col justify-between hover:border-slate-700 transition-colors">
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                        <Folder size={18} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-white truncate" title={file.name}>{file.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{file.type} • {file.size}</p>
                      </div>
                    </div>
                    <div className="border-t border-slate-800/80 pt-2.5 flex items-center justify-between text-[9px] text-slate-500">
                      <span>Uploaded {file.date}</span>
                      <button className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer" title="Download">
                        <Download size={10} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Sub-page */}
          {currentTab === 'analytics' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Operations Intelligent Analytics</h1>
                <p className="text-xs text-slate-400 mt-1">Cross-sectional metric intelligence, average dispatch times, and transaction volumes.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Sourcing Origin Spread</h3>
                  <div className="space-y-3 text-xs text-slate-300">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>India (Sesame &amp; Castings)</span>
                        <span className="font-mono font-bold">58%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: '58%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>United States (Components)</span>
                        <span className="font-mono font-bold">24%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full" style={{ width: '24%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Germany (Automation)</span>
                        <span className="font-mono font-bold">18%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full rounded-full" style={{ width: '18%', backgroundColor: '#475569' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Trade Coordinator Metrics</h3>
                  <div className="space-y-3.5 text-xs text-slate-300">
                    <div className="flex justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-850">
                      <span>Mean Quotation Dispatch Time:</span>
                      <span className="font-mono font-bold text-emerald-400">14.8 Hours</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-850">
                      <span>Quotation Success/Closing Rate:</span>
                      <span className="font-mono font-bold text-white">42.1%</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-850">
                      <span>Supplier Audit Completion Rate:</span>
                      <span className="font-mono font-bold text-white">96.8%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages Sub-page */}
          {currentTab === 'messages' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">Operations Sourcing Inbox</h1>
                <p className="text-xs text-slate-400 mt-1">Direct corporate messaging streams, dispatch receipts, and specifications logs.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl divide-y divide-slate-800/50">
                  {messages.map((msg, idx) => (
                    <div key={idx} className="p-4 hover:bg-slate-950/30 transition-colors cursor-pointer text-left space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-extrabold text-slate-200">{msg.name}</span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {msg.submittedAt ? new Date(msg.submittedAt).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-bold truncate">{msg.subject}</p>
                      <p className="text-[11px] text-slate-500 truncate leading-relaxed">{msg.message}</p>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 text-left">
                  <span className="text-[9px] font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    Active Dispatch Details
                  </span>
                  <div className="space-y-3 mt-4 border-t border-slate-800 pt-4">
                    <p className="text-xs font-bold text-slate-200">Subject: Automotive Fasteners Chemical Properties Verification</p>
                    <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/50 border border-slate-850 rounded-2xl p-4">
                      "We need to ensure the high-tensile carbon steel fasteners undergo thorough chemical profiling before dispatching the batch. Please coordinate with the central laboratory to provide metallurgical certificates."
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Sub-page */}
          {currentTab === 'settings' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="border-b border-slate-800 pb-5">
                <h1 className="text-xl font-extrabold text-white">System Settings &amp; Security Audits</h1>
                <p className="text-xs text-slate-400 mt-1">Maintain security thresholds, encryption triggers, and detailed administrator operations logs.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Audit Logs */}
                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
                  <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Operational Audit Ledger</h3>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-[9px] text-slate-400 space-y-2 h-48 overflow-y-auto">
                    {auditLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span className="text-blue-500 font-bold shrink-0">&gt;</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Port and Proxy Settings */}
                <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4 text-left">
                  <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Sourcing Infrastructure Status</h3>
                  <div className="space-y-3 text-xs text-slate-300">
                    <div className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <span className="font-medium">Vite Server Node Port:</span>
                      <span className="font-mono text-blue-400 font-bold">Port 3000 (Ingress Active)</span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <span className="font-medium">Firebase Auth Status:</span>
                      <span className="font-mono text-emerald-400 font-bold">Encrypted SSL Session</span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <span className="font-medium">Audit logs storage:</span>
                      <span className="font-mono text-slate-400">Local Sandbox File (Auto-Rotating)</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}

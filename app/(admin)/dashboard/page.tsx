import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Factory, 
  FileText, 
  Briefcase, 
  Plus, 
  CheckSquare, 
  Mail, 
  Bell, 
  TrendingUp, 
  TrendingDown, 
  Loader2, 
  X,
  AlertCircle,
  FileCheck,
  Building
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db, auth } from '@/src/lib/firebase';
import useDashboardStats from '@/hooks/useDashboardStats';

// Pre-seeded static data for charting
const REVENUE_DATA = [
  { month: 'Jan', Revenue: 45000, Deals: 3, Buyers: 12, Suppliers: 45 },
  { month: 'Feb', Revenue: 52000, Deals: 4, Buyers: 15, Suppliers: 48 },
  { month: 'Mar', Revenue: 49000, Deals: 3, Buyers: 18, Suppliers: 55 },
  { month: 'Apr', Revenue: 63000, Deals: 5, Buyers: 20, Suppliers: 68 },
  { month: 'May', Revenue: 58000, Deals: 4, Buyers: 22, Suppliers: 75 },
  { month: 'Jun', Revenue: 71000, Deals: 6, Buyers: 25, Suppliers: 92 },
  { month: 'Jul', Revenue: 85000, Deals: 8, Buyers: 28, Suppliers: 142 },
];

interface Task {
  id: string;
  text: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'contact' | 'supplier' | 'rfq' | 'deal';
}

interface AdminDashboardPageProps {
  onTabChange: (tab: string) => void;
  onNotificationsChange: (notifications: Notification[]) => void;
}

export default function AdminDashboardPage({ onTabChange, onNotificationsChange }: AdminDashboardPageProps) {
  const { stats, loading: statsLoading } = useDashboardStats();

  // Selected chart metric toggle
  const [chartMetric, setChartMetric] = useState<'Revenue' | 'Deals' | 'Buyers' | 'Suppliers'>('Revenue');

  // Tasks states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isTasksLoading, setIsTasksLoading] = useState(true);

  // Notifications states (real-time derived from contacts & suppliers)
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Messages states
  const [messages, setMessages] = useState<any[]>([]);
  const [isMessagesLoading, setIsMessagesLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);

  // Buyers list
  const [buyersList, setBuyersList] = useState<any[]>([]);

  // Modal display states
  const [showAddBuyer, setShowAddBuyer] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showCreateQuote, setShowCreateQuote] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);

  // Form states
  const [buyerForm, setBuyerForm] = useState({ name: '', company: '', email: '', country: 'United States' });
  const [supplierForm, setSupplierForm] = useState({ name: '', company: '', email: '', category: 'Consumer Electronics' });
  const [quoteForm, setQuoteForm] = useState({ rfqTitle: '', targetPrice: '', quantity: '', supplier: '' });
  const [taskForm, setTaskForm] = useState({ text: '', priority: 'Medium' as 'High' | 'Medium' | 'Low' });

  // Load / Sync Tasks from Firestore
  useEffect(() => {
    const user = auth.currentUser;
    const ALLOWED_ADMINS = ["admin@topzero.com", "topzerosourcing@gmail.com"];
    if (!user || !user.email || !ALLOWED_ADMINS.includes(user.email.toLowerCase())) {
      setIsTasksLoading(false);
      return;
    }

    const unsub = onSnapshot(collection(db, 'tasks'), (snap) => {
      const list: Task[] = [];
      snap.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() } as Task);
      });
      
      if (list.length > 0) {
        setTasks(list.slice(0, 5));
      } else {
        // Fallback baseline tasks
        setTasks([
          { id: 't1', text: 'Audit Apex Precision metal molds license certificates', priority: 'High', completed: false },
          { id: 't2', text: 'Review LuminaTech UL94 flame retardant MSDS sheet', priority: 'High', completed: true },
          { id: 't3', text: 'Approve newly submitted OEM Electronics supplier portal requests', priority: 'Medium', completed: false },
          { id: 't4', text: 'Update cargo freight schedules for Botswanan shipping lines', priority: 'Low', completed: false },
        ]);
      }
      setIsTasksLoading(false);
    }, (err) => {
      console.warn("Tasks listener failed, using fallbacks:", err);
      setTasks([
        { id: 't1', text: 'Audit Apex Precision metal molds license certificates', priority: 'High', completed: false },
        { id: 't2', text: 'Review LuminaTech UL94 flame retardant MSDS sheet', priority: 'High', completed: true },
        { id: 't3', text: 'Approve newly submitted OEM Electronics supplier portal requests', priority: 'Medium', completed: false },
      ]);
      setIsTasksLoading(false);
    });

    return () => unsub();
  }, []);

  // Sync Messages from Firestore Contacts
  useEffect(() => {
    const user = auth.currentUser;
    const ALLOWED_ADMINS = ["admin@topzero.com", "topzerosourcing@gmail.com"];
    if (!user || !user.email || !ALLOWED_ADMINS.includes(user.email.toLowerCase())) {
      setIsMessagesLoading(false);
      return;
    }

    const q = query(collection(db, 'contacts'), orderBy('submittedAt', 'desc'), limit(5));
    const unsub = onSnapshot(q, (snap) => {
      const list: any[] = [];
      snap.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      
      if (list.length > 0) {
        setMessages(list);
      } else {
        setMessages([
          { id: 'm1', name: 'James Carter', subject: 'Automotive ISO Fastener Specifications', message: 'Hi TopZero, we need to ensure the high-tensile fasteners undergo full chemical profiling before shipping. Can you coordinate with the lab?', submittedAt: '2026-07-07T12:00:00Z', status: 'New' },
          { id: 'm2', name: 'Sophia Lin', subject: 'OEM USB-C Tooling Lead Times', message: 'Hello, our production timeline has shifted. We need to expedite the polycarbonate tooling mold. What are the options?', submittedAt: '2026-07-06T14:30:00Z', status: 'Read' },
          { id: 'm3', name: 'David Geller', subject: 'Distribution Partnership Botswana', message: 'Interested in partnering for Southern African distribution. We have an established logistics network.', submittedAt: '2026-07-05T09:15:00Z', status: 'Replied' }
        ]);
      }
      setIsMessagesLoading(false);
    }, (err) => {
      console.warn("Messages listener failed:", err);
      setIsMessagesLoading(false);
    });

    return () => unsub();
  }, []);

  // Real-time notifications generator merging data from multiple collections
  useEffect(() => {
    const user = auth.currentUser;
    const ALLOWED_ADMINS = ["admin@topzero.com", "topzerosourcing@gmail.com"];
    if (!user || !user.email || !ALLOWED_ADMINS.includes(user.email.toLowerCase())) {
      return;
    }

    const unsubContacts = onSnapshot(query(collection(db, 'contacts'), orderBy('submittedAt', 'desc'), limit(3)), (contactsSnap) => {
      const unsubApps = onSnapshot(query(collection(db, 'supplier_applications'), orderBy('submittedAt', 'desc'), limit(3)), (appsSnap) => {
        const unsubRfqs = onSnapshot(query(collection(db, 'rfqs'), orderBy('createdAt', 'desc'), limit(3)), (rfqsSnap) => {
          
          const combined: Notification[] = [];

          contactsSnap.forEach(docSnap => {
            const data = docSnap.data();
            combined.push({
              id: `c-${docSnap.id}`,
              title: 'New contact form submitted',
              description: `From ${data.name} on: "${data.subject}"`,
              time: data.submittedAt ? new Date(data.submittedAt).toLocaleTimeString() : 'Recent',
              read: false,
              type: 'contact'
            });
          });

          appsSnap.forEach(docSnap => {
            const data = docSnap.data();
            combined.push({
              id: `s-${docSnap.id}`,
              title: 'New supplier application',
              description: `Company: ${data.companyName} (${data.companyType})`,
              time: 'Recently',
              read: false,
              type: 'supplier'
            });
          });

          rfqsSnap.forEach(docSnap => {
            const data = docSnap.data();
            combined.push({
              id: `r-${docSnap.id}`,
              title: 'New buyer RFQ received',
              description: `Product: "${data.title}" (${data.quantity} units)`,
              time: 'Recent',
              read: false,
              type: 'rfq'
            });
          });

          // Add a baseline notification if combined is empty
          if (combined.length === 0) {
            combined.push(
              { id: 'n1', title: 'New contact form from James Carter', description: 'Subject: Fastener Specifications inquiry', time: '10:14 AM', read: false, type: 'contact' },
              { id: 'n2', title: 'New supplier application: Apex precision', description: 'Apex Precision registered as a verified Manufacturer', time: 'Yesterday', read: false, type: 'supplier' },
              { id: 'n3', title: 'New buyer RFQ: Molded Enclosures', description: 'LuminaTech Labs requested 15,000 polycarbonate enclosures', time: '2 days ago', read: true, type: 'rfq' }
            );
          }

          setNotifications(combined);
          onNotificationsChange(combined);
        });
      });
    });

    return () => {
      unsubContacts();
    };
  }, [onNotificationsChange]);

  // Handle Task Completion Toggle
  const handleToggleTask = async (id: string, currentStatus: boolean) => {
    if (id.startsWith('t')) {
      // Offline fallback toggle
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
      return;
    }
    try {
      await updateDoc(doc(db, 'tasks', id), { completed: !currentStatus });
    } catch (err) {
      console.error("Task update error:", err);
    }
  };

  // Submit Handlers for Modals
  const handleAddBuyerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'buyers'), {
        ...buyerForm,
        createdAt: new Date().toISOString(),
      });
      setShowAddBuyer(false);
      setBuyerForm({ name: '', company: '', email: '', country: 'United States' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'supplier_applications'), {
        companyName: supplierForm.company,
        contactPersonName: supplierForm.name,
        email: supplierForm.email,
        companyType: 'Manufacturer',
        submittedAt: new Date().toISOString(),
        productCategories: [supplierForm.category],
        mainProducts: 'Custom production batch',
        moqValue: 1000,
        moqUnit: 'pcs',
        minPrice: 1,
        maxPrice: 10,
        currency: 'USD',
        priceUnit: 'piece',
        samplePolicy: 'Paid',
        sampleLeadTime: '10 days',
        acceptedPaymentTerms: ['30% deposit'],
        shippingTermsOffered: ['FOB'],
        languagesSpoken: ['English'],
        whyPartner: 'Added manually by admin'
      });
      setShowAddSupplier(false);
      setSupplierForm({ name: '', company: '', email: '', category: 'Consumer Electronics' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'quotes'), {
        rfqId: `manual-${Date.now()}`,
        rfqTitle: quoteForm.rfqTitle,
        pricePerUnit: Number(quoteForm.targetPrice),
        leadTimeDays: 15,
        paymentTerms: '30% deposit',
        specificationsMatched: true,
        status: 'pending',
        notes: `Direct quote created manually for ${quoteForm.supplier}`,
        createdAt: new Date().toISOString(),
        supplierName: quoteForm.supplier,
        shippingCost: 500,
      });
      setShowCreateQuote(false);
      setQuoteForm({ rfqTitle: '', targetPrice: '', quantity: '', supplier: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'tasks'), {
        text: taskForm.text,
        priority: taskForm.priority,
        completed: false,
        createdAt: new Date().toISOString()
      });
      setShowNewTask(false);
      setTaskForm({ text: '', priority: 'Medium' });
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    onNotificationsChange(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <div id="admin-dashboard-page" className="space-y-8 animate-fade-in text-left">
      
      {/* 1. Header & Quick Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight">Sourcing Desk Operations</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time enterprise metrics, supplier pipelines, and active compliance checklists.</p>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setShowAddBuyer(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700/60 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} className="text-blue-500" /> Add Buyer
          </button>
          <button 
            onClick={() => setShowAddSupplier(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700/60 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} className="text-blue-500" /> Add Supplier
          </button>
          <button 
            onClick={() => setShowCreateQuote(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700/60 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} className="text-blue-500" /> Create Quote
          </button>
          <button 
            onClick={() => setShowNewTask(true)}
            className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} /> New Task
          </button>
        </div>
      </div>

      {/* 2. Stats Grid Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Buyers */}
        <div 
          onClick={() => onTabChange('buyers')}
          className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/30 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono tracking-widest text-slate-500 uppercase">Total Buyers</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-2xl font-black text-white">{stats.buyersCount}</h3>
            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp size={12} /> {stats.buyersTrend}
            </p>
          </div>
        </div>

        {/* Card 2: Suppliers */}
        <div 
          onClick={() => onTabChange('suppliers')}
          className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/30 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono tracking-widest text-slate-500 uppercase">Total Suppliers</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <Factory size={16} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-2xl font-black text-white">{stats.suppliersCount}</h3>
            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp size={12} /> {stats.suppliersTrend}
            </p>
          </div>
        </div>

        {/* Card 3: Quotations */}
        <div 
          onClick={() => onTabChange('quotations')}
          className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/30 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono tracking-widest text-slate-500 uppercase">Open Quotations</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <FileText size={16} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-2xl font-black text-white">{stats.quotationsCount}</h3>
            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp size={12} /> {stats.quotationsTrend}
            </p>
          </div>
        </div>

        {/* Card 4: Completed Deals */}
        <div 
          onClick={() => onTabChange('deals')}
          className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/30 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono tracking-widest text-slate-500 uppercase">Completed Deals</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <Briefcase size={16} />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <h3 className="text-2xl font-black text-white">{stats.dealsCount}</h3>
            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp size={12} /> {stats.dealsTrend}
            </p>
          </div>
        </div>

      </div>

      {/* 3. Analytics Chart & Tasks Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Recharts Revenue Tracker Frame */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Performance Revenue Tracker</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Aggregated sourcing metrics for the current calendar year.</p>
            </div>

            {/* Toggle Metric Controls */}
            <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[10px] font-bold">
              {(['Revenue', 'Deals', 'Buyers', 'Suppliers'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setChartMetric(m)}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                    chartMetric === m 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Real Recharts Implementation */}
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="month" stroke="#64748b" tickMargin={8} />
                <YAxis stroke="#64748b" tickMargin={8} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                <Line 
                  type="monotone" 
                  dataKey={chartMetric} 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tasks Widget Panel */}
        <div className="lg:col-span-4 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Operational Tasks</h3>
            <button 
              onClick={() => onTabChange('tasks')}
              className="text-[10px] text-blue-400 hover:text-blue-300 font-extrabold transition-colors cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="space-y-3 min-h-[220px]">
            {isTasksLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-xs text-slate-500">
                <Loader2 size={16} className="animate-spin text-blue-500" />
                Loading tasks...
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500">
                No active operational tasks remaining.
              </div>
            ) : (
              tasks.map((task) => (
                <div 
                  key={task.id}
                  className="flex items-start gap-3 p-3 bg-slate-950/40 rounded-xl border border-slate-850 hover:bg-slate-950/80 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id, task.completed)}
                    className="mt-1 rounded border-slate-800 bg-slate-900 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  />
                  <div className="flex-1 space-y-1.5 text-left">
                    <p className={`text-xs font-medium leading-tight ${
                      task.completed ? 'text-slate-500 line-through' : 'text-slate-200'
                    }`}>
                      {task.text}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider ${
                        task.priority === 'High' 
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                          : task.priority === 'Medium'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}>
                        {task.priority} Priority
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 4. Notification Feed & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Real-time Notifications Feed */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Security &amp; Action Feed</h3>
            <button 
              onClick={markAllNotificationsAsRead}
              className="text-[10px] text-blue-400 hover:text-blue-300 font-bold transition-colors cursor-pointer"
            >
              Mark all read
            </button>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {notifications.map((item) => (
              <div 
                key={item.id}
                className={`p-3 bg-slate-950/30 hover:bg-slate-950/60 transition-colors border rounded-xl flex items-start gap-3 text-left cursor-pointer ${
                  !item.read ? 'border-blue-500/20 bg-blue-600/5' : 'border-slate-850'
                }`}
                onClick={() => {
                  if (item.type === 'contact') onTabChange('messages');
                  else if (item.type === 'supplier') onTabChange('suppliers');
                  else if (item.type === 'rfq') onTabChange('quotations');
                  else if (item.type === 'deal') onTabChange('deals');
                }}
              >
                <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <Bell size={12} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-200 truncate">{item.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{item.description}</p>
                  <span className="text-[8px] font-mono text-slate-500 block mt-1.5">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Messages Dispatch */}
        <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">Recent Contact Inquiries</h3>
            <button 
              onClick={() => onTabChange('messages')}
              className="text-[10px] text-blue-400 hover:text-blue-300 font-extrabold transition-colors cursor-pointer"
            >
              Inbox Panel
            </button>
          </div>

          <div className="overflow-x-auto min-h-[220px]">
            {isMessagesLoading ? (
              <div className="flex items-center justify-center py-12 text-xs text-slate-500">
                <Loader2 size={16} className="animate-spin mr-2" />
                Loading inboxes...
              </div>
            ) : (
              <table className="w-full text-xs text-left text-slate-300">
                <thead className="text-[10px] font-mono tracking-wider text-slate-500 uppercase border-b border-slate-800">
                  <tr>
                    <th className="pb-3 font-semibold">Name</th>
                    <th className="pb-3 font-semibold">Subject</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {messages.map((msg) => (
                    <tr 
                      key={msg.id}
                      onClick={() => setSelectedMessage(msg)}
                      className="hover:bg-slate-950/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 pr-2 font-bold text-slate-200">{msg.name}</td>
                      <td className="py-3.5 pr-2 max-w-[180px] truncate">{msg.subject}</td>
                      <td className="py-3.5 text-slate-500 text-[10px] font-mono">
                        {msg.submittedAt ? new Date(msg.submittedAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-3.5 text-right">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider ${
                          msg.status === 'New' 
                            ? 'bg-blue-500/10 text-blue-400' 
                            : msg.status === 'Replied'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {msg.status || 'New'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>

      {/* ========================================== */}
      {/* QUICK ACTIONS MODALS */}
      {/* ========================================== */}

      {/* 1. Add Buyer Modal */}
      {showAddBuyer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md relative shadow-2xl">
            <button 
              onClick={() => setShowAddBuyer(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
              <Users size={18} className="text-blue-500" /> Create Corporate Buyer Profile
            </h3>
            <form onSubmit={handleAddBuyerSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Contact Name</label>
                  <input
                    type="text"
                    required
                    value={buyerForm.name}
                    onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="E.g., John Doe"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Company Name</label>
                  <input
                    type="text"
                    required
                    value={buyerForm.company}
                    onChange={(e) => setBuyerForm({ ...buyerForm, company: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="Enterprise Corp"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={buyerForm.email}
                  onChange={(e) => setBuyerForm({ ...buyerForm, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                  placeholder="name@company.com"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Billing Region</label>
                <input
                  type="text"
                  required
                  value={buyerForm.country}
                  onChange={(e) => setBuyerForm({ ...buyerForm, country: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 rounded-xl mt-2 transition-all cursor-pointer"
              >
                Register Corporate Buyer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Supplier Modal */}
      {showAddSupplier && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md relative shadow-2xl">
            <button 
              onClick={() => setShowAddSupplier(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
              <Factory size={18} className="text-blue-500" /> Register Verified Manufacturer
            </h3>
            <form onSubmit={handleAddSupplierSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Contact Name</label>
                  <input
                    type="text"
                    required
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="E.g., Li Wei"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Factory Legal Name</label>
                  <input
                    type="text"
                    required
                    value={supplierForm.company}
                    onChange={(e) => setSupplierForm({ ...supplierForm, company: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="Apex Moulding Ltd"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Corporate Mail</label>
                <input
                  type="email"
                  required
                  value={supplierForm.email}
                  onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                  placeholder="contact@apexprecision.com"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Primary Sourcing Desk</label>
                <select
                  value={supplierForm.category}
                  onChange={(e) => setSupplierForm({ ...supplierForm, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                >
                  <option>Consumer Electronics</option>
                  <option>Industrial Parts &amp; Machinery</option>
                  <option>Medical &amp; PPE</option>
                  <option>Apparel &amp; Textiles</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 rounded-xl mt-2 transition-all cursor-pointer"
              >
                Onboard Manufacturing Plant
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Create Quote Modal */}
      {showCreateQuote && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md relative shadow-2xl">
            <button 
              onClick={() => setShowCreateQuote(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-blue-500" /> Create Sourcing Quotation
            </h3>
            <form onSubmit={handleCreateQuoteSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Linked RFQ Specification Title</label>
                <input
                  type="text"
                  required
                  value={quoteForm.rfqTitle}
                  onChange={(e) => setQuoteForm({ ...quoteForm, rfqTitle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                  placeholder="Precision Enclosures RFQ-201"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Target Price (USD/unit)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={quoteForm.targetPrice}
                    onChange={(e) => setQuoteForm({ ...quoteForm, targetPrice: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="4.50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Batch Volume (qty)</label>
                  <input
                    type="number"
                    required
                    value={quoteForm.quantity}
                    onChange={(e) => setQuoteForm({ ...quoteForm, quantity: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                    placeholder="15000"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Target Plant/Supplier</label>
                <input
                  type="text"
                  required
                  value={quoteForm.supplier}
                  onChange={(e) => setQuoteForm({ ...quoteForm, supplier: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-sm py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500"
                  placeholder="E.g., Apex Precision"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 rounded-xl mt-2 transition-all cursor-pointer"
              >
                Dispatch Sourcing Quote
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. New Task Modal */}
      {showNewTask && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-sm relative shadow-2xl">
            <button 
              onClick={() => setShowNewTask(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
              <CheckSquare size={18} className="text-blue-500" /> Append Operational Task
            </h3>
            <form onSubmit={handleNewTaskSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Task Specification</label>
                <textarea
                  required
                  rows={3}
                  value={taskForm.text}
                  onChange={(e) => setTaskForm({ ...taskForm, text: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-white outline-none focus:border-blue-500 resize-none"
                  placeholder="Audit raw material metal compositions for ISO Fasteners batch..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Severity Priority</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['High', 'Medium', 'Low'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, priority: p })}
                      className={`py-2 text-[10px] font-bold font-mono tracking-wider uppercase rounded-xl border transition-all cursor-pointer ${
                        taskForm.priority === p 
                          ? 'bg-blue-600/15 border-blue-500 text-blue-400 shadow-sm' 
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 rounded-xl mt-2 transition-all cursor-pointer"
              >
                Log Operational Task
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Message Modal Detail View */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md relative shadow-2xl">
            <button 
              onClick={() => setSelectedMessage(null)}
              className="absolute right-4 top-4 text-slate-500 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <span className="text-[9px] font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
              {selectedMessage.inquiryType || 'General Inquiry'}
            </span>
            <h3 className="text-sm font-extrabold text-white mt-3 text-left">
              {selectedMessage.subject}
            </h3>
            <div className="mt-4 border-t border-slate-800 pt-4 space-y-3 text-left">
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                <div>
                  <span className="font-bold block text-slate-500">FROM SENDER:</span>
                  <span className="text-slate-200">{selectedMessage.name}</span>
                </div>
                <div>
                  <span className="font-bold block text-slate-500">CORP COMPANY:</span>
                  <span className="text-slate-200">{selectedMessage.company || 'Not Specified'}</span>
                </div>
                <div className="mt-2">
                  <span className="font-bold block text-slate-500">CONTACT MAIL:</span>
                  <span className="text-slate-200 break-all">{selectedMessage.email}</span>
                </div>
                <div className="mt-2">
                  <span className="font-bold block text-slate-500">DISPATCH DATE:</span>
                  <span className="text-slate-200 font-mono">
                    {selectedMessage.submittedAt ? new Date(selectedMessage.submittedAt).toLocaleString() : 'Recent'}
                  </span>
                </div>
              </div>
              <div className="bg-slate-950/55 border border-slate-800 rounded-2xl p-4 mt-4">
                <span className="text-[9px] font-mono text-slate-500 block mb-1">DISPATCH INQUIRY:</span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
                  {selectedMessage.message}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedMessage(null)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-3 rounded-xl mt-6 transition-colors cursor-pointer"
            >
              Close Inquiry
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

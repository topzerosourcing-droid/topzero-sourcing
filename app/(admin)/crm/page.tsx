import React, { useState, useEffect, useMemo } from 'react';
import { 
  HeartHandshake, 
  Search, 
  Filter, 
  Users, 
  Factory, 
  Phone, 
  Mail, 
  MessageSquare, 
  AlertCircle, 
  Calendar, 
  PlusCircle, 
  UserCheck, 
  Download, 
  ChevronDown, 
  RefreshCw, 
  FileText, 
  Trash2,
  Clock,
  ExternalLink,
  Edit2
} from 'lucide-react';
import { db, auth } from '@/src/lib/firebase';
import { collection, onSnapshot, doc, updateDoc, addDoc, getDocs, writeBatch } from 'firebase/firestore';
import FollowUpModal from '@/components/admin/crm/FollowUpModal';
import FollowUpBadge from '@/components/admin/crm/FollowUpBadge';
import WhatsAppChatModal from '@/components/admin/WhatsAppChatModal';

interface CRMEntity {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  whatsApp?: string;
  type: 'buyer' | 'supplier';
  crmStatus: 'Lead' | 'Contacted' | 'Negotiating' | 'Quotation Sent' | 'Closing' | 'Won' | 'Lost';
  crmPriority: 'High' | 'Medium' | 'Low';
  crmAssignedTo: string;
  crmAssignedToName: string;
  products: string[];
  lastInteractionAt?: string;
  lastInteractionContent?: string;
  nextFollowUpDate?: string;
  nextFollowUpNote?: string;
  nextFollowUpStatus?: 'pending' | 'completed' | 'overdue';
}

const TEAM_MEMBERS = [
  { email: 'admin@topzero.com', name: 'TopZero Administrator' },
  { email: 'topzerosourcing@gmail.com', name: 'TopZero Sourcing' },
  { email: 'sarah.m@topzero.com', name: 'Sarah Mubita' },
  { email: 'john.k@topzero.com', name: 'John Khama' },
  { email: 'bame.t@topzero.com', name: 'Bame Tau' }
];

export default function CRMPage({ onNavigateToDetail }: { onNavigateToDetail: (id: string) => void }) {
  const [entities, setEntities] = useState<CRMEntity[]>([]);
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [myAccountsOnly, setMyAccountsOnly] = useState(false);
  const [followUpDueFilter, setFollowUpDueFilter] = useState('');

  // Modals
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [activeEntityForAction, setActiveEntityForAction] = useState<CRMEntity | null>(null);
  
  // Bulk actions state
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkAssignee, setBulkAssignee] = useState('');

  const currentUser = auth.currentUser;

  // Real-time Firestore Sync
  useEffect(() => {
    setLoading(true);

    // Snapshots
    const unsubBuyers = onSnapshot(collection(db, 'buyers'), (buyersSnap) => {
      const unsubSuppliers = onSnapshot(collection(db, 'suppliers'), (suppliersSnap) => {
        const unsubFollowUps = onSnapshot(collection(db, 'follow_ups'), (followSnap) => {
          
          // Map follow ups
          const fList: any[] = [];
          followSnap.forEach(d => fList.push({ id: d.id, ...d.data() }));
          setFollowUps(fList);

          const rawBuyers: any[] = [];
          buyersSnap.forEach(docSnap => rawBuyers.push({ id: docSnap.id, ...docSnap.data() }));

          const rawSuppliers: any[] = [];
          suppliersSnap.forEach(docSnap => rawSuppliers.push({ id: docSnap.id, ...docSnap.data() }));

          // Combine & Normalize
          const unified: CRMEntity[] = [];

          // Pre-seeded fallback if Firestore is fresh
          const finalBuyers = rawBuyers.length > 0 ? rawBuyers : [
            { id: 'b1', companyName: 'Nordic Metalworks Ltd', contactPerson: 'John Peterson', email: 'j.peterson@nordicmetal.se', phone: '+46 8 123 4567', productsInterested: ['Fasteners', 'Castings'], status: 'VIP', crmStatus: 'Negotiating', crmPriority: 'High', crmAssignedTo: 'admin@topzero.com', crmAssignedToName: 'TopZero Administrator', lastInteractionAt: '2026-07-06T14:30:00Z', lastInteractionContent: 'Detailed design specifications reviewed for structural fastener mold.' },
            { id: 'b2', companyName: 'Tokyo Precision Devices', contactPerson: 'Akiro Sato', email: 'sato@tokyodevices.jp', phone: '+81 3 5555 1234', productsInterested: ['LED Arrays'], status: 'Active', crmStatus: 'Quotation Sent', crmPriority: 'Medium', crmAssignedTo: 'topzerosourcing@gmail.com', crmAssignedToName: 'TopZero Sourcing', lastInteractionAt: '2026-07-07T09:15:00Z', lastInteractionContent: 'Dispatched custom pricing sheets for high-density LED arrays.' },
            { id: 'b3', companyName: 'Stuttgart Automation', contactPerson: 'Sven Gruen', email: 's.gruen@stuttgart-auto.de', phone: '+49 711 987654', productsInterested: ['Pneumatic Valves'], status: 'New', crmStatus: 'Lead', crmPriority: 'High', crmAssignedTo: 'sarah.m@topzero.com', crmAssignedToName: 'Sarah Mubita', lastInteractionAt: '2026-07-05T11:00:00Z', lastInteractionContent: 'Inbound contact inquiry via corporate sourcing form.' }
          ];

          const finalSuppliers = rawSuppliers.length > 0 ? rawSuppliers : [
            { id: 's1', companyName: 'Ningbo Fastener Manufacturing', contactPerson: 'Sales Team', email: 'sales@ningbofastener.cn', phone: '+86 574 8888 1111', mainProducts: 'Grade 8.8 Hex Bolts', status: 'Verified', crmStatus: 'Contacted', crmPriority: 'Medium', crmAssignedTo: 'admin@topzero.com', crmAssignedToName: 'TopZero Administrator', lastInteractionAt: '2026-07-04T16:00:00Z', lastInteractionContent: 'Audit of quality certificates and salt spray test sheets successful.' },
            { id: 's2', companyName: 'Osaka precision forgings', contactPerson: 'Info Desk', email: 'info@osakaprecision.co.jp', phone: '+81 6 6222 3333', mainProducts: 'Custom Machined Molds', status: 'Approved', crmStatus: 'Won', crmPriority: 'Low', crmAssignedTo: 'sarah.m@topzero.com', crmAssignedToName: 'Sarah Mubita', lastInteractionAt: '2026-07-05T10:00:00Z', lastInteractionContent: 'Master service agreement signed by Tokyo coordinator desk.' },
            { id: 's3', companyName: 'Hanoi Industrial Springs', contactPerson: 'Export Dept', email: 'export@hanoispring.vn', phone: '+84 24 3333 4444', mainProducts: 'Helical Compression Springs', status: 'Pending', crmStatus: 'Negotiating', crmPriority: 'High', crmAssignedTo: 'topzerosourcing@gmail.com', crmAssignedToName: 'TopZero Sourcing', lastInteractionAt: '2026-07-07T14:00:00Z', lastInteractionContent: 'Discussing volume price breaks for automotive springs project.' }
          ];

          // Normalize Buyers
          finalBuyers.forEach(b => {
            // Find active follow-up
            const entityFollows = fList
              .filter(f => f.entityId === b.id && f.status !== 'completed')
              .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

            unified.push({
              id: b.id,
              companyName: b.companyName || b.company || 'Unknown Company',
              contactPerson: b.contactPerson || b.name || 'Unknown Contact',
              email: b.email || '',
              phone: b.phone || '',
              whatsApp: b.whatsApp || b.phone || '',
              type: 'buyer',
              crmStatus: b.crmStatus || 'Lead',
              crmPriority: b.crmPriority || 'Medium',
              crmAssignedTo: b.crmAssignedTo || 'admin@topzero.com',
              crmAssignedToName: b.crmAssignedToName || 'TopZero Administrator',
              products: b.productsInterested || b.products || [],
              lastInteractionAt: b.lastInteractionAt || b.createdAt || '',
              lastInteractionContent: b.lastInteractionContent || 'Sourcing Profile Initialized.',
              nextFollowUpDate: entityFollows[0]?.scheduledDate || undefined,
              nextFollowUpNote: entityFollows[0]?.note || undefined,
              nextFollowUpStatus: entityFollows[0]?.status || undefined
            });
          });

          // Normalize Suppliers
          finalSuppliers.forEach(s => {
            const entityFollows = fList
              .filter(f => f.entityId === s.id && f.status !== 'completed')
              .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

            unified.push({
              id: s.id,
              companyName: s.companyName || 'Unknown Supplier',
              contactPerson: s.contactPerson || s.name || 'Sales Desk',
              email: s.email || '',
              phone: s.phone || '',
              whatsApp: s.whatsApp || s.phone || '',
              type: 'supplier',
              crmStatus: s.crmStatus || 'Contacted',
              crmPriority: s.crmPriority || 'Medium',
              crmAssignedTo: s.crmAssignedTo || 'admin@topzero.com',
              crmAssignedToName: s.crmAssignedToName || 'TopZero Administrator',
              products: s.productCategories || (s.mainProducts ? [s.mainProducts] : []),
              lastInteractionAt: s.lastInteractionAt || s.createdAt || '',
              lastInteractionContent: s.lastInteractionContent || 'Supplier application received.',
              nextFollowUpDate: entityFollows[0]?.scheduledDate || undefined,
              nextFollowUpNote: entityFollows[0]?.note || undefined,
              nextFollowUpStatus: entityFollows[0]?.status || undefined
            });
          });

          setEntities(unified);
          setLoading(false);
        });
      });
    });

    return () => {
      unsubBuyers();
    };
  }, []);

  // Quick Action: Update Status Inline
  const handleUpdateStatus = async (entity: CRMEntity, newStatus: string) => {
    try {
      const collectionName = entity.type === 'buyer' ? 'buyers' : 'suppliers';
      const docRef = doc(db, collectionName, entity.id);
      
      const adminUser = auth.currentUser;

      // Update in DB
      await updateDoc(docRef, { crmStatus: newStatus });

      // Log Interaction Entry
      await addDoc(collection(db, 'crm_entries'), {
        entityId: entity.id,
        entityType: entity.type,
        entryType: 'deal',
        content: `Status updated inline to "${newStatus}".`,
        authorId: adminUser?.uid || 'admin',
        authorName: adminUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  // Quick Action: Update Priority Inline
  const handleUpdatePriority = async (entity: CRMEntity, newPriority: string) => {
    try {
      const collectionName = entity.type === 'buyer' ? 'buyers' : 'suppliers';
      const docRef = doc(db, collectionName, entity.id);
      
      const adminUser = auth.currentUser;

      await updateDoc(docRef, { crmPriority: newPriority });

      await addDoc(collection(db, 'crm_entries'), {
        entityId: entity.id,
        entityType: entity.type,
        entryType: 'note',
        content: `Priority updated inline to "${newPriority}".`,
        authorId: adminUser?.uid || 'admin',
        authorName: adminUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error("Error updating priority:", err);
    }
  };

  // Quick Action: Assign Inline
  const handleAssignEntity = async (entity: CRMEntity, memberEmail: string) => {
    try {
      const member = TEAM_MEMBERS.find(m => m.email === memberEmail);
      if (!member) return;

      const collectionName = entity.type === 'buyer' ? 'buyers' : 'suppliers';
      const docRef = doc(db, collectionName, entity.id);
      
      const adminUser = auth.currentUser;

      await updateDoc(docRef, {
        crmAssignedTo: member.email,
        crmAssignedToName: member.name
      });

      await addDoc(collection(db, 'crm_entries'), {
        entityId: entity.id,
        entityType: entity.type,
        entryType: 'note',
        content: `Account assigned to ${member.name}.`,
        authorId: adminUser?.uid || 'admin',
        authorName: adminUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error("Error assigning entity:", err);
    }
  };

  // Bulk Actions
  const handleBulkStatusChange = async () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    setLoading(true);
    try {
      for (const id of selectedIds) {
        const entity = entities.find(e => e.id === id);
        if (entity) {
          await handleUpdateStatus(entity, bulkStatus);
        }
      }
      setSelectedIds([]);
      setBulkStatus('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAssignChange = async () => {
    if (!bulkAssignee || selectedIds.length === 0) return;
    setLoading(true);
    try {
      for (const id of selectedIds) {
        const entity = entities.find(e => e.id === id);
        if (entity) {
          await handleAssignEntity(entity, bulkAssignee);
        }
      }
      setSelectedIds([]);
      setBulkAssignee('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkExport = () => {
    const selectedEntities = entities.filter(e => selectedIds.includes(e.id));
    const finalExportList = selectedEntities.length > 0 ? selectedEntities : entities;

    const headers = ['Company Name', 'Type', 'Contact Person', 'Email', 'Phone', 'CRM Status', 'Priority', 'Assigned Coordinator'];
    const rows = finalExportList.map(e => [
      e.companyName,
      e.type.toUpperCase(),
      e.contactPerson,
      e.email,
      e.phone,
      e.crmStatus,
      e.crmPriority,
      e.crmAssignedToName
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TopZero_CRM_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pipeline Metrics Calculation
  const pipelineMetrics = useMemo(() => {
    const counts = {
      Lead: 0,
      Contacted: 0,
      Negotiating: 0,
      'Quotation Sent': 0,
      Closing: 0,
      Won: 0,
      Lost: 0
    };

    entities.forEach(e => {
      if (counts[e.crmStatus] !== undefined) {
        counts[e.crmStatus]++;
      }
    });

    return counts;
  }, [entities]);

  // Urgent and Overdue Follow-ups Calculation
  const todayAndOverdueFollowUps = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const todayList: any[] = [];
    const overdueList: any[] = [];

    followUps.forEach(f => {
      if (f.status === 'completed') return;
      const fDate = new Date(f.scheduledDate);
      const fDateStr = f.scheduledDate.split('T')[0];

      if (fDateStr === todayStr) {
        todayList.push(f);
      } else if (fDate.getTime() < now.getTime()) {
        overdueList.push(f);
      }
    });

    return { today: todayList, overdue: overdueList };
  }, [followUps]);

  // Filtering Logic
  const filteredEntities = useMemo(() => {
    return entities.filter(e => {
      // 1. Pipeline Status filter (from cards)
      if (statusFilter && e.crmStatus !== statusFilter) return false;

      // 2. Search Term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchesName = e.companyName.toLowerCase().includes(term);
        const matchesContact = e.contactPerson.toLowerCase().includes(term);
        const matchesProd = e.products.some(p => p.toLowerCase().includes(term));
        if (!matchesName && !matchesContact && !matchesProd) return false;
      }

      // 3. Type Filter
      if (typeFilter && e.type !== typeFilter) return false;

      // 4. Priority Filter
      if (priorityFilter && e.crmPriority !== priorityFilter) return false;

      // 5. Assignee Filter
      if (assigneeFilter && e.crmAssignedTo !== assigneeFilter) return false;

      // 6. My Accounts Filter
      if (myAccountsOnly && currentUser?.email && e.crmAssignedTo.toLowerCase() !== currentUser.email.toLowerCase()) {
        return false;
      }

      // 7. Next Follow-up filter
      if (followUpDueFilter) {
        if (followUpDueFilter === 'overdue' && (!e.nextFollowUpDate || new Date(e.nextFollowUpDate).getTime() >= Date.now())) return false;
        if (followUpDueFilter === 'today') {
          if (!e.nextFollowUpDate) return false;
          const todayStr = new Date().toISOString().split('T')[0];
          if (e.nextFollowUpDate.split('T')[0] !== todayStr) return false;
        }
        if (followUpDueFilter === 'none' && e.nextFollowUpDate) return false;
      }

      return true;
    });
  }, [entities, statusFilter, searchTerm, typeFilter, priorityFilter, assigneeFilter, myAccountsOnly, followUpDueFilter, currentUser]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredEntities.map(ent => ent.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-left">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
            <HeartHandshake className="text-blue-500" />
            Customer Relationship Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Nurture leads, log interactions, coordinate follow-ups, and finalize international procurement contracts.</p>
        </div>
        <button
          onClick={() => {
            // Find a default buyer/supplier to open modal for, or we can prompt detail timeline
            if (entities.length > 0) {
              setActiveEntityForAction(entities[0]);
              setIsFollowUpOpen(true);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-500/20 rounded-xl transition-all cursor-pointer"
        >
          <PlusCircle size={14} />
          <span>Add Interaction</span>
        </button>
      </div>

      {/* Follow-up Alerts Widget Grid */}
      {(todayAndOverdueFollowUps.overdue.length > 0 || todayAndOverdueFollowUps.today.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Overdue Alerts */}
          {todayAndOverdueFollowUps.overdue.length > 0 && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <AlertCircle size={18} className="animate-bounce" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-rose-300">Overdue Follow-ups ({todayAndOverdueFollowUps.overdue.length})</h4>
                  <span className="text-[9px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full uppercase">Action Required</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  You have urgent follow-ups waiting response. Delay in replies reduces sourcing conversion by up to 40%.
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  {todayAndOverdueFollowUps.overdue.slice(0, 3).map((f, i) => (
                    <button
                      key={i}
                      onClick={() => onNavigateToDetail(f.entityId)}
                      className="text-[10px] font-bold bg-slate-900 border border-slate-850 hover:border-rose-500/40 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {f.entityName || 'Entity'}: "{f.note.substring(0, 25)}..."
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Today Followups */}
          {todayAndOverdueFollowUps.today.length > 0 && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-amber-300">Today's Scheduled Events ({todayAndOverdueFollowUps.today.length})</h4>
                  <span className="text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full uppercase">Due Today</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Make sure to check specifications, draft quotes, and contact coordinates as per checklist schedules today.
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  {todayAndOverdueFollowUps.today.slice(0, 3).map((f, i) => (
                    <button
                      key={i}
                      onClick={() => onNavigateToDetail(f.entityId)}
                      className="text-[10px] font-bold bg-slate-900 border border-slate-850 hover:border-amber-500/40 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {f.entityName || 'Entity'} at {new Date(f.scheduledDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pipeline Kanban Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
        {(['Lead', 'Contacted', 'Negotiating', 'Quotation Sent', 'Closing', 'Won', 'Lost'] as const).map((status) => {
          const isActive = statusFilter === status;
          const count = pipelineMetrics[status] || 0;
          const colors: Record<string, string> = {
            Lead: 'border-sky-500/20 text-sky-400 bg-sky-500/5 hover:border-sky-500/50',
            Contacted: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5 hover:border-indigo-500/50',
            Negotiating: 'border-purple-500/20 text-purple-400 bg-purple-500/5 hover:border-purple-500/50',
            'Quotation Sent': 'border-pink-500/20 text-pink-400 bg-pink-500/5 hover:border-pink-500/50',
            Closing: 'border-amber-500/20 text-amber-400 bg-amber-500/5 hover:border-amber-500/50',
            Won: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5 hover:border-emerald-500/50',
            Lost: 'border-slate-500/20 text-slate-400 bg-slate-500/5 hover:border-slate-500/50'
          };

          return (
            <button
              key={status}
              onClick={() => setStatusFilter(isActive ? null : status)}
              className={`p-4 rounded-2xl border text-center transition-all duration-300 cursor-pointer flex flex-col justify-between items-center ${
                isActive 
                  ? 'border-blue-500 bg-blue-500/10 text-white scale-102 ring-1 ring-blue-500/30' 
                  : colors[status]
              }`}
            >
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase block">{status}</span>
              <span className="text-xl font-black block mt-2 font-mono">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Faceted Filters Toolbar */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-xl">
        
        {/* Search & Selection Options */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          
          {/* Main Search */}
          <div className="md:col-span-4 relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search company, contact, specs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 py-2.5 pl-10 pr-4 rounded-xl outline-none transition-all placeholder:text-slate-600 text-slate-100"
            />
          </div>

          {/* Type Filter */}
          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-2.5 px-3 rounded-xl outline-none text-slate-300"
            >
              <option value="">All Entities</option>
              <option value="buyer">Buyers Only</option>
              <option value="supplier">Suppliers Only</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-2.5 px-3 rounded-xl outline-none text-slate-300"
            >
              <option value="">All Priorities</option>
              <option value="High">🔴 High Priority</option>
              <option value="Medium">🟡 Medium Priority</option>
              <option value="Low">🟢 Low Priority</option>
            </select>
          </div>

          {/* Follow-up Schedule Filter */}
          <div className="md:col-span-2">
            <select
              value={followUpDueFilter}
              onChange={(e) => setFollowUpDueFilter(e.target.value)}
              className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-2.5 px-3 rounded-xl outline-none text-slate-300"
            >
              <option value="">All Follow-ups</option>
              <option value="overdue">Overdue Alerts</option>
              <option value="today">Due Today</option>
              <option value="none">No Follow-up Scheduled</option>
            </select>
          </div>

          {/* Assignee Filter */}
          <div className="md:col-span-2">
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-2.5 px-3 rounded-xl outline-none text-slate-300"
            >
              <option value="">All Assignees</option>
              {TEAM_MEMBERS.map((m) => (
                <option key={m.email} value={m.email}>{m.name}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Bottom Toolbar Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/60">
          
          {/* Left: My Accounts check */}
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={myAccountsOnly}
              onChange={(e) => setMyAccountsOnly(e.target.checked)}
              className="rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
            />
            <span className="text-xs text-slate-300 font-bold">Only Show My Assigned Accounts</span>
          </label>

          {/* Right: Reset Filters, Exporter */}
          <div className="flex items-center gap-2.5">
            {(searchTerm || typeFilter || priorityFilter || assigneeFilter || myAccountsOnly || statusFilter || followUpDueFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setTypeFilter('');
                  setPriorityFilter('');
                  setAssigneeFilter('');
                  setMyAccountsOnly(false);
                  setStatusFilter(null);
                  setFollowUpDueFilter('');
                }}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 py-1.5 px-3 transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
            <button
              onClick={handleBulkExport}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white py-2 px-3.5 rounded-xl transition-all cursor-pointer"
            >
              <Download size={12} />
              <span>Export Ledger</span>
            </button>
          </div>

        </div>

      </div>

      {/* Bulk Actions Console */}
      {selectedIds.length > 0 && (
        <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-blue-400 font-mono bg-blue-500/20 px-2.5 py-1 rounded-lg">
              {selectedIds.length} SELECTED
            </span>
            <span className="text-xs text-slate-300 font-medium">Perform batch operations on checked trade accounts:</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Bulk Status Select */}
            <div className="flex items-center gap-1.5">
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-1.5 px-3 rounded-lg outline-none text-slate-300"
              >
                <option value="">Change Status...</option>
                <option value="Lead">Lead</option>
                <option value="Contacted">Contacted</option>
                <option value="Negotiating">Negotiating</option>
                <option value="Quotation Sent">Quotation Sent</option>
                <option value="Closing">Closing</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
              <button
                disabled={!bulkStatus}
                onClick={handleBulkStatusChange}
                className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
              >
                Apply
              </button>
            </div>

            {/* Bulk Assignee Select */}
            <div className="flex items-center gap-1.5">
              <select
                value={bulkAssignee}
                onChange={(e) => setBulkAssignee(e.target.value)}
                className="text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 py-1.5 px-3 rounded-lg outline-none text-slate-300"
              >
                <option value="">Change Assignee...</option>
                {TEAM_MEMBERS.map(m => (
                  <option key={m.email} value={m.email}>{m.name}</option>
                ))}
              </select>
              <button
                disabled={!bulkAssignee}
                onClick={handleBulkAssignChange}
                className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRM Main Table Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/40 text-[10px] font-mono tracking-widest text-slate-500 uppercase border-b border-slate-800">
              <tr>
                <th className="p-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={filteredEntities.length > 0 && selectedIds.length === filteredEntities.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-800 bg-slate-950 text-blue-600 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-4">Entity &amp; Company</th>
                <th className="p-4">Primary Contact</th>
                <th className="p-4">CRM Status</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Assigned To</th>
                <th className="p-4">Next Follow-Up</th>
                <th className="p-4">Products / Deals</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-16 text-center text-slate-500">
                    <RefreshCw className="animate-spin text-blue-500 mx-auto mb-3" size={24} />
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider">Syncing global CRM databases...</span>
                  </td>
                </tr>
              ) : filteredEntities.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-16 text-center text-slate-500 font-medium">
                    No active trade accounts match current search parameters.
                  </td>
                </tr>
              ) : (
                filteredEntities.map((entity) => {
                  const isChecked = selectedIds.includes(entity.id);
                  return (
                    <tr 
                      key={entity.id} 
                      className={`hover:bg-slate-950/25 transition-colors ${
                        isChecked ? 'bg-blue-600/5' : ''
                      }`}
                    >
                      {/* Checkbox column */}
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleSelectOne(entity.id, e.target.checked)}
                          className="rounded border-slate-800 bg-slate-950 text-blue-600 w-4 h-4 cursor-pointer"
                        />
                      </td>

                      {/* Entity profile column */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-100 hover:text-blue-400 transition-colors cursor-pointer" onClick={() => onNavigateToDetail(entity.id)}>
                              {entity.companyName}
                            </span>
                            {entity.type === 'buyer' ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase font-mono">
                                <Users size={8} /> Buyer
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase font-mono">
                                <Factory size={8} /> Supplier
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-mono">ID: {entity.id}</p>
                        </div>
                      </td>

                      {/* Primary Contact details */}
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <p className="text-xs font-extrabold text-slate-200">{entity.contactPerson}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{entity.email}</p>
                        </div>
                      </td>

                      {/* Status select column */}
                      <td className="p-4">
                        <select
                          value={entity.crmStatus}
                          onChange={(e) => handleUpdateStatus(entity, e.target.value)}
                          className={`text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl border border-slate-800 bg-slate-950/80 outline-none cursor-pointer ${
                            entity.crmStatus === 'Won' ? 'text-emerald-400 border-emerald-500/20' :
                            entity.crmStatus === 'Lost' ? 'text-slate-500 border-slate-850' : 'text-blue-400'
                          }`}
                        >
                          <option value="Lead">Lead</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Negotiating">Negotiating</option>
                          <option value="Quotation Sent">Quotation Sent</option>
                          <option value="Closing">Closing</option>
                          <option value="Won">Won</option>
                          <option value="Lost">Lost</option>
                        </select>
                      </td>

                      {/* Priority selector */}
                      <td className="p-4">
                        <select
                          value={entity.crmPriority}
                          onChange={(e) => handleUpdatePriority(entity, e.target.value)}
                          className="text-[10px] font-extrabold bg-slate-950 border border-slate-800 py-1 px-1.5 rounded-lg text-slate-200 outline-none"
                        >
                          <option value="High">🔴 High</option>
                          <option value="Medium">🟡 Medium</option>
                          <option value="Low">🟢 Low</option>
                        </select>
                      </td>

                      {/* Assigned Coordinator */}
                      <td className="p-4">
                        <select
                          value={entity.crmAssignedTo}
                          onChange={(e) => handleAssignEntity(entity, e.target.value)}
                          className="text-[10px] font-semibold bg-slate-950 border border-slate-800 py-1 px-1.5 rounded-lg text-slate-300 max-w-[130px]"
                        >
                          {TEAM_MEMBERS.map(m => (
                            <option key={m.email} value={m.email}>{m.name}</option>
                          ))}
                        </select>
                      </td>

                      {/* Next follow-up badge */}
                      <td className="p-4">
                        {entity.nextFollowUpDate ? (
                          <div className="space-y-1">
                            <FollowUpBadge scheduledDate={entity.nextFollowUpDate} status={entity.nextFollowUpStatus} />
                            <p className="text-[10px] text-slate-500 line-clamp-1 max-w-[130px] font-medium" title={entity.nextFollowUpNote}>
                              {entity.nextFollowUpNote}
                            </p>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setActiveEntityForAction(entity);
                              setIsFollowUpOpen(true);
                            }}
                            className="text-[9px] font-mono font-black text-slate-500 hover:text-blue-400 transition-colors uppercase cursor-pointer"
                          >
                            + Schedule
                          </button>
                        )}
                      </td>

                      {/* Products / Deals categories */}
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {entity.products.slice(0, 2).map((p, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded bg-slate-950 text-[9px] font-mono text-slate-400 font-semibold border border-slate-850">
                              {p}
                            </span>
                          ))}
                          {entity.products.length > 2 && (
                            <span className="text-[9px] font-mono text-slate-500 font-extrabold">+{entity.products.length - 2} more</span>
                          )}
                        </div>
                      </td>

                      {/* Actions Buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Timeline view */}
                          <button
                            onClick={() => onNavigateToDetail(entity.id)}
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                            title="View Interaction Timeline"
                          >
                            <FileText size={12} />
                          </button>

                          {/* WhatsApp Chat */}
                          {entity.whatsApp && (
                            <button
                              onClick={() => {
                                setActiveEntityForAction(entity);
                                setIsWhatsAppOpen(true);
                              }}
                              className="p-1.5 rounded bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] transition-colors cursor-pointer"
                              title="Send WhatsApp message"
                            >
                              <MessageSquare size={12} />
                            </button>
                          )}

                          {/* Email Client mailto */}
                          <a
                            href={`mailto:${entity.email}?subject=TopZero Sourcing Platform - Sourcing Inquiry Follow-up&body=Dear ${entity.contactPerson},%0D%0A%0D%0AFollowing up on our discussions regarding ${entity.products.join(', ') || 'your sourcing project'}...%0D%0A%0D%0A---%0D%0ABest regards,%0D%0ATopZero Sourcing Team%0D%0AWhatsApp: +267 74 061 099%0D%0AEmail: topzerosourcing@gmail.com`}
                            onClick={async () => {
                              // Log Email dispatch to CRM entries
                              try {
                                await addDoc(collection(db, 'crm_entries'), {
                                  entityId: entity.id,
                                  entityType: entity.type,
                                  entryType: 'email',
                                  content: `Sent follow-up email regarding: ${entity.products.join(', ') || 'sourcing specifications'}.`,
                                  authorId: currentUser?.uid || 'admin',
                                  authorName: currentUser?.displayName || 'TopZero Sourcing',
                                  timestamp: new Date().toISOString()
                                });
                              } catch (e) {
                                console.error(e);
                              }
                            }}
                            className="p-1.5 rounded bg-slate-850 hover:bg-slate-750 text-slate-400 hover:text-white transition-colors"
                            title="Send email (Auto Logs)"
                          >
                            <Mail size={12} />
                          </a>

                          {/* Schedule calendar follow-up */}
                          <button
                            onClick={() => {
                              setActiveEntityForAction(entity);
                              setIsFollowUpOpen(true);
                            }}
                            className="p-1.5 rounded bg-slate-850 hover:bg-slate-750 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Schedule Next Follow-Up"
                          >
                            <Calendar size={12} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Modals Rendering */}
      {activeEntityForAction && isFollowUpOpen && (
        <FollowUpModal
          isOpen={isFollowUpOpen}
          onClose={() => {
            setIsFollowUpOpen(false);
            setActiveEntityForAction(null);
          }}
          entityId={activeEntityForAction.id}
          entityType={activeEntityForAction.type}
          entityName={activeEntityForAction.companyName}
        />
      )}

      {activeEntityForAction && isWhatsAppOpen && (
        <WhatsAppChatModal
          isOpen={isWhatsAppOpen}
          onClose={() => {
            setIsWhatsAppOpen(false);
            setActiveEntityForAction(null);
          }}
          entityName={activeEntityForAction.contactPerson}
          phone={activeEntityForAction.whatsApp || activeEntityForAction.phone}
          productName={activeEntityForAction.products[0] || '[Product]'}
        />
      )}

      {/* Firestore Schema Documentation Panel (as Comments) */}
      <div className="p-6 bg-slate-900/20 border border-slate-800 rounded-3xl space-y-3.5">
        <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase">CRM Operational Firestore Blueprint</h3>
        <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
          This system implements real-time CRM coordination using an isolated, indexed ledger database. Below is the blueprint map of the collections:
        </p>
        <pre className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl text-[9px] font-mono text-slate-400 overflow-x-auto leading-relaxed">
{`/* 
1. crm_entries/{entryId}:
   - entityId (buyer or supplier ID)
   - entityType ("buyer" | "supplier")
   - entryType ("email", "call", "whatsapp", "meeting", "note", "quote", "deal", "follow_up", "file")
   - content (string summary of interaction)
   - authorId (UID of logged-in user)
   - authorName (Display name of administrator)
   - timestamp (ISO string)
   - linkedQuoteId (optional)
   - linkedDealId (optional)
   - fileUrl (optional)

2. follow_ups/{followUpId}:
   - entityId (buyer or supplier ID)
   - entityType ("buyer" | "supplier")
   - scheduledDate (ISO string / timestamp)
   - reminderType ("email", "in_app", "whatsapp", "both", "all")
   - note (goal specification)
   - status ("pending", "completed", "overdue")
   - createdBy (creator email)
   - completedAt (optional timestamp)
*/`}
        </pre>
      </div>

    </div>
  );
}

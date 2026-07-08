import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  Users, 
  Factory, 
  Mail, 
  Phone, 
  MessageSquare, 
  Calendar, 
  Clock, 
  Plus, 
  Folder, 
  Download, 
  FileCheck, 
  Briefcase, 
  User, 
  AlertCircle, 
  Star, 
  ExternalLink, 
  Tag, 
  Pin, 
  Paperclip,
  CheckCircle2,
  Trash2,
  Edit2
} from 'lucide-react';
import { db, auth } from '@/src/lib/firebase';
import { 
  doc, 
  collection, 
  onSnapshot, 
  updateDoc, 
  addDoc, 
  getDoc, 
  query, 
  where, 
  orderBy,
  deleteDoc
} from 'firebase/firestore';
import FollowUpModal from '@/components/admin/crm/FollowUpModal';
import WhatsAppChatModal from '@/components/admin/WhatsAppChatModal';

interface CRMDetailPageProps {
  id: string;
  onNavigateBack: () => void;
}

export default function CRMDetailPage({ id, onNavigateBack }: CRMDetailPageProps) {
  const [entity, setEntity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'timeline' | 'notes' | 'quotes' | 'deals' | 'documents'>('timeline');

  // Database lists
  const [timelineEntries, setTimelineEntries] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);

  // Modals & Action States
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [newEntryType, setNewEntryType] = useState('note');
  const [newEntryContent, setNewEntryContent] = useState('');
  const [newEntryLinkedQuote, setNewEntryLinkedQuote] = useState('');
  const [newEntryLinkedDeal, setNewEntryLinkedDeal] = useState('');
  
  // Notes creation states
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteTag, setNewNoteTag] = useState('General');
  const [newNotePinned, setNewNotePinned] = useState(false);

  // Deals modal
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [dealTitle, setDealTitle] = useState('');
  const [dealValue, setDealValue] = useState('');
  const [dealStage, setDealStage] = useState('Initiation');

  // Timeline Filter
  const [timelineFilter, setTimelineFilter] = useState('all');

  const currentUser = auth.currentUser;

  // Real-time Sync
  useEffect(() => {
    setLoading(true);

    const entityType = id.startsWith('s') ? 'supplier' : 'buyer';
    const collectionName = entityType === 'buyer' ? 'buyers' : 'suppliers';
    const docRef = doc(db, collectionName, id);

    // Sync Profile details
    const unsubProfile = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setEntity({ id: docSnap.id, type: entityType, ...docSnap.data() });
      } else {
        // Fallback fallback details if blank database
        const staticProfiles: Record<string, any> = {
          'b1': { id: 'b1', companyName: 'Nordic Metalworks Ltd', type: 'buyer', contactPerson: 'John Peterson', email: 'j.peterson@nordicmetal.se', phone: '+46 8 123 4567', country: 'Sweden', website: 'https://nordicmetal.se', crmStatus: 'Negotiating', crmPriority: 'High', crmAssignedTo: 'admin@topzero.com', crmAssignedToName: 'TopZero Administrator', rating: 5, createdAt: '2026-07-01T10:00:00Z' },
          'b2': { id: 'b2', companyName: 'Tokyo Precision Devices', type: 'buyer', contactPerson: 'Akiro Sato', email: 'sato@tokyodevices.jp', phone: '+81 3 5555 1234', country: 'Japan', website: 'https://tokyodevices.jp', crmStatus: 'Quotation Sent', crmPriority: 'Medium', crmAssignedTo: 'topzerosourcing@gmail.com', crmAssignedToName: 'TopZero Sourcing', rating: 4, createdAt: '2026-07-02T14:30:00Z' },
          'b3': { id: 'b3', companyName: 'Stuttgart Automation', type: 'buyer', contactPerson: 'Sven Gruen', email: 's.gruen@stuttgart-auto.de', phone: '+49 711 987654', country: 'Germany', website: 'https://stuttgart-auto.de', crmStatus: 'Lead', crmPriority: 'High', crmAssignedTo: 'sarah.m@topzero.com', crmAssignedToName: 'Sarah Mubita', rating: 3, createdAt: '2026-07-03T11:15:00Z' },
          's1': { id: 's1', companyName: 'Ningbo Fastener Manufacturing', type: 'supplier', contactPerson: 'Sales Team', email: 'sales@ningbofastener.cn', phone: '+86 574 8888 1111', country: 'China', website: 'https://ningbofastener.cn', crmStatus: 'Contacted', crmPriority: 'Medium', crmAssignedTo: 'admin@topzero.com', crmAssignedToName: 'TopZero Administrator', rating: 5, createdAt: '2026-07-01T10:00:00Z' },
          's2': { id: 's2', companyName: 'Osaka precision forgings', type: 'supplier', contactPerson: 'Info Desk', email: 'info@osakaprecision.co.jp', phone: '+81 6 6222 3333', country: 'Japan', website: 'https://osakaprecision.co.jp', crmStatus: 'Won', crmPriority: 'Low', crmAssignedTo: 'sarah.m@topzero.com', crmAssignedToName: 'Sarah Mubita', rating: 4, createdAt: '2026-07-02T14:30:00Z' },
          's3': { id: 's3', companyName: 'Hanoi Industrial Springs', type: 'supplier', contactPerson: 'Export Dept', email: 'export@hanoispring.vn', phone: '+84 24 3333 4444', country: 'Vietnam', website: 'https://hanoispring.vn', crmStatus: 'Negotiating', crmPriority: 'High', crmAssignedTo: 'topzerosourcing@gmail.com', crmAssignedToName: 'TopZero Sourcing', rating: 3, createdAt: '2026-07-03T11:15:00Z' }
        };
        setEntity(staticProfiles[id] || { id, companyName: 'Unknown Corporate Partner', type: entityType, contactPerson: 'Officer', email: 'corp@sourcing.org', phone: '+267 74 061 099', country: 'Botswana', crmStatus: 'Lead', crmPriority: 'Medium', crmAssignedTo: 'admin@topzero.com' });
      }
      setLoading(false);
    });

    // Listen to CRM Interactions Timeline
    const qTimeline = query(
      collection(db, 'crm_entries'), 
      where('entityId', '==', id),
      orderBy('timestamp', 'desc')
    );
    const unsubTimeline = onSnapshot(qTimeline, (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setTimelineEntries(list.length > 0 ? list : [
        { id: 't1', entryType: 'note', content: 'Met with lead trade coordinator Sven to discuss custom compression criteria.', authorName: 'Sarah Mubita', timestamp: '2026-07-06T14:30:00Z' },
        { id: 't2', entryType: 'whatsapp', content: 'Sent brochure link detailing our Tier-1 quality assurance guarantees.', authorName: 'TopZero Administrator', timestamp: '2026-07-05T09:15:00Z' },
        { id: 't3', entryType: 'email', content: 'Subject: Invitation to submit manufacturing capability deck', authorName: 'TopZero Sourcing', timestamp: '2026-07-04T11:00:00Z' }
      ]);
    }, (err) => {
      console.warn("Error loading crm_entries: ", err);
    });

    // Listen to CRM Notes Tab
    const qNotes = query(
      collection(db, 'crm_notes'),
      where('entityId', '==', id),
      orderBy('pinned', 'desc'),
      orderBy('timestamp', 'desc')
    );
    const unsubNotes = onSnapshot(qNotes, (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setNotes(list.length > 0 ? list : [
        { id: 'n1', content: 'Important: Customer demands 30 days credit terms. We must secure local escrow confirmation first.', authorName: 'TopZero Sourcing', tag: 'Pricing', pinned: true, timestamp: '2026-07-06T15:20:00Z' },
        { id: 'n2', content: 'Strict dimension tolerances of +/-0.05mm required for the steel fasteners.', authorName: 'Sarah Mubita', tag: 'Urgent', pinned: false, timestamp: '2026-07-05T12:00:00Z' }
      ]);
    });

    // Listen to Quotes History
    const unsubQuotes = onSnapshot(collection(db, 'quotes'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (data.buyerId === id || data.supplierId === id || data.companyId === id) {
          list.push({ id: d.id, ...data });
        }
      });
      setQuotes(list.length > 0 ? list : [
        { id: 'q-9912', rfqTitle: 'High-Tensile Grade 8.8 M8 Bolts', quantity: 500000, targetPrice: 0.15, totalVal: 75000, status: 'Sent', createdAt: '2026-07-04T10:00:00Z' },
        { id: 'q-9913', rfqTitle: 'Precision Molded USB-C Housings', quantity: 15000, targetPrice: 4.50, totalVal: 67500, status: 'Accepted', createdAt: '2026-07-05T14:30:00Z' }
      ]);
    });

    // Listen to Deals History
    const unsubDeals = onSnapshot(collection(db, 'deals'), (snap) => {
      const list: any[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (data.buyerId === id || data.supplierId === id || data.companyId === id) {
          list.push({ id: d.id, ...data });
        }
      });
      setDeals(list.length > 0 ? list : [
        { id: 'd-2026-01', title: 'Grade 8.8 M8 Structural Bolts', value: 75000, stage: 'Production', startDate: '2026-07-05', closeDate: '2026-09-30', status: 'Active' },
        { id: 'd-2026-02', title: 'LuminaTech Polycarbonate Enclosures', value: 67500, stage: 'Tooling Active', startDate: '2026-07-06', closeDate: '2026-10-15', status: 'Active' }
      ]);
    });

    // Listen to Documents Upload List
    const qDocs = query(
      collection(db, 'crm_documents'),
      where('entityId', '==', id),
      orderBy('timestamp', 'desc')
    );
    const unsubDocs = onSnapshot(qDocs, (snap) => {
      const list: any[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setDocuments(list.length > 0 ? list : [
        { id: 'doc1', name: 'NDA_TOPZERO_SIGNED_2026.pdf', category: 'Contracts', size: '1.2 MB', timestamp: '2026-07-02T10:00:00Z', uploadedBy: 'Sven Gruen' },
        { id: 'doc2', name: 'APEX_CASTINGS_FACTORY_AUDIT_DECK.pdf', category: 'Correspondence', size: '5.8 MB', timestamp: '2026-07-04T11:45:00Z', uploadedBy: 'Sarah Mubita' }
      ]);
    });

    return () => {
      unsubProfile();
      unsubTimeline();
      unsubNotes();
      unsubQuotes();
      unsubDeals();
      unsubDocs();
    };
  }, [id]);

  // Sidebar Status/Priority quick updates
  const handleUpdateStatus = async (val: string) => {
    try {
      const collectionName = entity.type === 'buyer' ? 'buyers' : 'suppliers';
      await updateDoc(doc(db, collectionName, id), { crmStatus: val });
      
      await addDoc(collection(db, 'crm_entries'), {
        entityId: id,
        entityType: entity.type,
        entryType: 'deal',
        content: `Sourcing pipeline status progressed to "${val}".`,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdatePriority = async (val: string) => {
    try {
      const collectionName = entity.type === 'buyer' ? 'buyers' : 'suppliers';
      await updateDoc(doc(db, collectionName, id), { crmPriority: val });

      await addDoc(collection(db, 'crm_entries'), {
        entityId: id,
        entityType: entity.type,
        entryType: 'note',
        content: `Account severity priority updated to "${val}".`,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Timeline: Add Interaction entry
  const handleAddTimelineEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntryContent.trim()) return;

    try {
      const data = {
        entityId: id,
        entityType: entity.type,
        entryType: newEntryType,
        content: newEntryContent.trim(),
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString(),
        linkedQuoteId: newEntryLinkedQuote || null,
        linkedDealId: newEntryLinkedDeal || null
      };

      await addDoc(collection(db, 'crm_entries'), data);
      setNewEntryContent('');
      setNewEntryLinkedQuote('');
      setNewEntryLinkedDeal('');
    } catch (err) {
      console.error(err);
    }
  };

  // Notes: Add rich tagged note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    try {
      const data = {
        entityId: id,
        content: newNoteContent.trim(),
        tag: newNoteTag,
        pinned: newNotePinned,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      };

      await addDoc(collection(db, 'crm_notes'), data);

      // Log in timeline
      await addDoc(collection(db, 'crm_entries'), {
        entityId: id,
        entityType: entity.type,
        entryType: 'note',
        content: `Added CRM note [Tag: ${newNoteTag}]: "${newNoteContent.trim()}"`,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });

      setNewNoteContent('');
      setNewNotePinned(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (noteId.startsWith('n')) return; // ignore hardcoded deletions
    try {
      await deleteDoc(doc(db, 'crm_notes', noteId));
    } catch (err) {
      console.error(err);
    }
  };

  // Documents Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = {
        entityId: id,
        name: file.name,
        category: 'Invoices',
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        timestamp: new Date().toISOString(),
        uploadedBy: currentUser?.displayName || 'TopZero Sourcing'
      };

      await addDoc(collection(db, 'crm_documents'), data);

      // Log in timeline
      await addDoc(collection(db, 'crm_entries'), {
        entityId: id,
        entityType: entity.type,
        entryType: 'file',
        content: `Uploaded document: "${file.name}"`,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add Deal Modal Submission
  const handleAddDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealTitle || !dealValue) return;

    try {
      const data = {
        buyerId: id,
        title: dealTitle,
        value: Number(dealValue),
        stage: dealStage,
        status: 'Active',
        startDate: new Date().toISOString().split('T')[0],
        closeDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 60 days
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'deals'), data);

      // Log in timeline
      await addDoc(collection(db, 'crm_entries'), {
        entityId: id,
        entityType: entity.type,
        entryType: 'deal',
        content: `Added Sourcing Contract: "${dealTitle}" with valuation of $${Number(dealValue).toLocaleString()}.`,
        authorId: currentUser?.uid || 'admin',
        authorName: currentUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString()
      });

      setIsDealModalOpen(false);
      setDealTitle('');
      setDealValue('');
    } catch (err) {
      console.error(err);
    }
  };

  // Timeline Filter selection
  const filteredTimeline = useMemo(() => {
    if (timelineFilter === 'all') return timelineEntries;
    return timelineEntries.filter(entry => entry.entryType === timelineFilter);
  }, [timelineEntries, timelineFilter]);

  if (loading || !entity) {
    return (
      <div className="p-16 text-center text-slate-500">
        <Clock className="animate-spin text-blue-500 mx-auto mb-3" size={32} />
        <span className="font-mono text-xs font-bold uppercase tracking-wider">Syncing details...</span>
      </div>
    );
  }

  // Calculate Quick Stats
  const stats = {
    totalQuotes: quotes.length,
    totalDealsVal: deals.reduce((acc, d) => acc + (d.value || 0), 0),
    relationshipAge: (() => {
      if (!entity.createdAt) return '3 Months';
      const created = new Date(entity.createdAt);
      const diffDays = Math.ceil(Math.abs(Date.now() - created.getTime()) / (1024 * 60 * 60 * 24));
      return `${diffDays} Days`;
    })()
  };

  return (
    <div className="space-y-6">
      
      {/* Back button */}
      <button
        onClick={onNavigateBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Customer Ledger</span>
      </button>

      {/* Grid Layout: Left Sidebar (320px) + Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar sticky profile */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
          
          {/* Entity Profile Card */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl space-y-5 shadow-2xl">
            
            {/* Header Identity */}
            <div className="space-y-3 text-center border-b border-slate-800/60 pb-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto text-xl font-black">
                {entity.companyName.charAt(0)}
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-black text-white">{entity.companyName}</h2>
                <div className="flex items-center justify-center gap-2">
                  {entity.type === 'buyer' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase font-mono">
                      <Users size={8} /> Buyer
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase font-mono">
                      <Factory size={8} /> Supplier
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold bg-slate-950 text-slate-400 border border-slate-800 font-mono">
                    {entity.country || 'Botswana'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Dropdowns for CRM status management */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500">Pipeline Status</label>
                <select
                  value={entity.crmStatus || 'Lead'}
                  onChange={(e) => handleUpdateStatus(e.target.value)}
                  className="w-full text-[10px] font-bold bg-slate-950 border border-slate-850 p-2 rounded-xl outline-none text-blue-400 cursor-pointer"
                >
                  <option value="Lead">Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Negotiating">Negotiating</option>
                  <option value="Quotation Sent">Quotation Sent</option>
                  <option value="Closing">Closing</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500">Severity Priority</label>
                <select
                  value={entity.crmPriority || 'Medium'}
                  onChange={(e) => handleUpdatePriority(e.target.value)}
                  className="w-full text-[10px] font-bold bg-slate-950 border border-slate-850 p-2 rounded-xl outline-none text-slate-200 cursor-pointer"
                >
                  <option value="High">🔴 High</option>
                  <option value="Medium">🟡 Medium</option>
                  <option value="Low">🟢 Low</option>
                </select>
              </div>
            </div>

            {/* Contact details */}
            <div className="space-y-3.5 border-t border-slate-800/60 pt-4 text-xs">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-500 block">Trade Entity Coordinates</span>
              
              <div className="flex items-center gap-3 text-slate-300">
                <User size={14} className="text-slate-500 shrink-0" />
                <span className="truncate font-semibold">{entity.contactPerson}</span>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <Mail size={14} className="text-slate-500 shrink-0" />
                <a href={`mailto:${entity.email}`} className="truncate hover:text-blue-400 transition-colors">{entity.email}</a>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <Phone size={14} className="text-slate-500 shrink-0" />
                <a href={`tel:${entity.phone}`} className="truncate hover:text-blue-400 transition-colors">{entity.phone}</a>
              </div>

              {entity.website && (
                <div className="flex items-center gap-3 text-slate-300">
                  <ExternalLink size={14} className="text-slate-500 shrink-0" />
                  <a href={entity.website} target="_blank" rel="noopener noreferrer" className="truncate text-blue-400 hover:underline inline-flex items-center gap-1">
                    <span>Visit website</span>
                  </a>
                </div>
              )}
            </div>

            {/* Quick Sourcing Metrics Summary */}
            <div className="grid grid-cols-3 gap-2 border-t border-slate-800/60 pt-4 text-center">
              <div className="bg-slate-950/40 border border-slate-850 p-2.5 rounded-xl">
                <span className="text-[8px] font-mono font-bold text-slate-500 uppercase block leading-none">Quotes</span>
                <span className="text-xs font-black text-white block mt-1.5 font-mono">{stats.totalQuotes}</span>
              </div>
              <div className="bg-slate-950/40 border border-slate-850 p-2.5 rounded-xl col-span-2">
                <span className="text-[8px] font-mono font-bold text-slate-500 uppercase block leading-none">Sourcing Valuation</span>
                <span className="text-xs font-black text-emerald-400 block mt-1.5 font-mono">${stats.totalDealsVal.toLocaleString()}</span>
              </div>
            </div>

          </div>

          {/* Contact Dual Verification block */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-3xl space-y-3 text-xs">
            <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-500 block">Coordinator Desk Contacts</span>
            
            <div className="space-y-2 text-slate-400 font-medium">
              <p className="font-bold text-slate-300">Buyer/Supplier Sourcing Desk:</p>
              <p className="text-[11px]">Direct Line: {entity.phone}</p>
              <p className="text-[11px]">Primary Email: {entity.email}</p>
            </div>

            <div className="border-t border-slate-800/60 pt-2.5 space-y-2 text-slate-400 font-medium">
              <p className="font-bold text-slate-300">TopZero Escrow desk:</p>
              <p className="text-[11px] inline-flex items-center gap-1">WhatsApp: <strong className="text-[#25D366]">+267 74 061 099</strong></p>
              <p className="text-[11px]">Inquiries: <strong className="text-white">topzerosourcing@gmail.com</strong></p>
            </div>
          </div>

          {/* Quick Action Channels Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`mailto:${entity.email}?subject=TopZero Sourcing Platform - Contract Inquiry&body=Dear ${entity.contactPerson},%0D%0A%0D%0A---%0D%0ABest regards,%0D%0ATopZero Sourcing Team%0D%0AWhatsApp: +267 74 061 099`}
              className="inline-flex items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-white transition-all shadow-md"
            >
              <Mail size={13} />
              <span>Send Email</span>
            </a>

            <button
              onClick={() => setIsWhatsAppOpen(true)}
              className="inline-flex items-center justify-center gap-2 p-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/20 rounded-xl text-xs font-bold text-[#25D366] transition-all shadow-md"
            >
              <MessageSquare size={13} />
              <span>WhatsApp</span>
            </button>

            <a
              href={`tel:${entity.phone || '+26774061099'}`}
              className="inline-flex items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-white transition-all shadow-md"
            >
              <Phone size={13} />
              <span>Call Client</span>
            </a>

            <button
              onClick={() => setIsFollowUpOpen(true)}
              className="inline-flex items-center justify-center gap-2 p-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              <Calendar size={13} />
              <span>Schedule Call</span>
            </button>

            <button
              onClick={() => setIsDealModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-white transition-all shadow-md cursor-pointer col-span-2"
            >
              <Plus size={13} className="text-blue-500" />
              <span>Add New Sourcing Contract Deal</span>
            </button>
          </div>

        </div>

        {/* Right Content Tab Container */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Tabs Navigation */}
          <div className="flex border-b border-slate-800 gap-1.5 overflow-x-auto">
            {(['timeline', 'notes', 'quotes', 'deals', 'documents'] as const).map((tab) => {
              const tabLabels = {
                timeline: 'Interaction Timeline',
                notes: 'CRM Notes Log',
                quotes: 'Quote Ledger',
                deals: 'Contracts History',
                documents: 'Documents Vault'
              };

              return (
                <button
                  key={tab}
                  onClick={() => setCurrentTab(tab)}
                  className={`px-4 py-3 text-xs font-extrabold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                    currentTab === tab 
                      ? 'border-blue-500 text-white font-black' 
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tabLabels[tab]}
                </button>
              );
            })}
          </div>

          {/* Tab Content Display */}

          {/* TAB 1: Timeline */}
          {currentTab === 'timeline' && (
            <div className="space-y-6">
              
              {/* Add interaction timeline record block */}
              <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-500 block">Record Sourcing Interaction</span>
                <form onSubmit={handleAddTimelineEntry} className="space-y-4">
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">Log Type</label>
                      <select
                        value={newEntryType}
                        onChange={(e) => setNewEntryType(e.target.value)}
                        className="w-full text-xs font-bold bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-300"
                      >
                        <option value="note">📝 Added Note</option>
                        <option value="email">📧 Email interaction</option>
                        <option value="call">📞 Phone Call</option>
                        <option value="whatsapp">💬 WhatsApp Message</option>
                        <option value="meeting">🤝 Meeting</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">Link to Quote</label>
                      <select
                        value={newEntryLinkedQuote}
                        onChange={(e) => setNewEntryLinkedQuote(e.target.value)}
                        className="w-full text-xs font-medium bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-400"
                      >
                        <option value="">None</option>
                        {quotes.map(q => (
                          <option key={q.id} value={q.id}>Quote #{q.id.substring(0,6)}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">Link to Deal</label>
                      <select
                        value={newEntryLinkedDeal}
                        onChange={(e) => setNewEntryLinkedDeal(e.target.value)}
                        className="w-full text-xs font-medium bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-400"
                      >
                        <option value="">None</option>
                        {deals.map(d => (
                          <option key={d.id} value={d.id}>{d.title.substring(0, 16)}...</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block">Interaction Summary Details</label>
                    <textarea
                      required
                      value={newEntryContent}
                      onChange={(e) => setNewEntryContent(e.target.value)}
                      placeholder="e.g. Discussed packaging materials. Aligned on ISO standard verification deck."
                      rows={2}
                      className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100 placeholder:text-slate-650"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newEntryContent.trim()}
                      className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-md shadow-blue-500/15 disabled:opacity-40 cursor-pointer"
                    >
                      Append Log
                    </button>
                  </div>

                </form>
              </div>

              {/* Interaction filter header */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">Interaction Stream</span>
                <div className="flex items-center gap-1 bg-slate-950/40 border border-slate-850 p-1 rounded-xl text-[10px]">
                  {['all', 'note', 'email', 'call', 'whatsapp', 'meeting'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTimelineFilter(f)}
                      className={`px-2.5 py-1 rounded-lg font-bold uppercase transition-all cursor-pointer ${
                        timelineFilter === f 
                          ? 'bg-slate-800 text-white' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vertical Timeline Stream */}
              <div className="relative border-l border-slate-850 ml-4 pl-6 space-y-6">
                {filteredTimeline.map((item) => {
                  const icons: Record<string, any> = {
                    email: <Mail size={12} className="text-pink-400" />,
                    call: <Phone size={12} className="text-amber-400" />,
                    whatsapp: <MessageSquare size={12} className="text-[#25D366]" />,
                    meeting: <Users size={12} className="text-purple-400" />,
                    note: <FileCheck size={12} className="text-blue-400" />,
                    deal: <Briefcase size={12} className="text-emerald-400" />,
                    file: <Paperclip size={12} className="text-indigo-400" />,
                    follow_up: <Calendar size={12} className="text-sky-400" />
                  };

                  const entryBackgrounds: Record<string, string> = {
                    email: 'bg-pink-500/10 border-pink-500/20',
                    call: 'bg-amber-500/10 border-amber-500/20',
                    whatsapp: 'bg-[#25D366]/10 border-[#25D366]/20',
                    meeting: 'bg-purple-500/10 border-purple-500/20',
                    note: 'bg-blue-500/10 border-blue-500/20',
                    deal: 'bg-emerald-500/10 border-emerald-500/20',
                    file: 'bg-indigo-500/10 border-indigo-500/20',
                    follow_up: 'bg-sky-500/10 border-sky-500/20'
                  };

                  return (
                    <div key={item.id} className="relative group text-left">
                      
                      {/* Floating Indicator */}
                      <span className={`absolute -left-[31px] top-1.5 w-5 h-5 rounded-lg flex items-center justify-center border ${
                        entryBackgrounds[item.entryType] || 'bg-slate-900 border-slate-800'
                      }`}>
                        {icons[item.entryType] || <FileCheck size={12} />}
                      </span>

                      {/* Card Content container */}
                      <div className="p-4 bg-slate-900/20 border border-slate-800/80 rounded-2xl space-y-2 hover:border-slate-700 transition-colors">
                        
                        <div className="flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5 font-bold text-slate-300">
                            <span>{item.authorName || 'Coordinator'}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-700" />
                            <span className="text-slate-500 uppercase font-mono">{item.entryType}</span>
                          </div>
                          <span className="text-slate-500 font-mono">
                            {new Date(item.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed font-medium">
                          {item.content}
                        </p>

                        {/* Linked Tags indicators */}
                        {(item.linkedQuoteId || item.linkedDealId) && (
                          <div className="flex gap-2 pt-1 border-t border-slate-850/60 mt-2">
                            {item.linkedQuoteId && (
                              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-bold uppercase tracking-wider text-pink-400 bg-pink-500/10 border border-pink-500/20 px-1.5 py-0.5 rounded">
                                <FileCheck size={8} /> Quote #{item.linkedQuoteId.substring(0, 6)}
                              </span>
                            )}
                            {item.linkedDealId && (
                              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                                <Briefcase size={8} /> Deal Linked
                              </span>
                            )}
                          </div>
                        )}

                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* TAB 2: Notes Log */}
          {currentTab === 'notes' && (
            <div className="space-y-6">
              
              {/* Note Creator Form */}
              <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-500 block font-black">Draft Interactive CRM Note</span>
                <form onSubmit={handleAddNote} className="space-y-4">
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">Tag Categorization</label>
                      <select
                        value={newNoteTag}
                        onChange={(e) => setNewNoteTag(e.target.value)}
                        className="w-full text-xs font-bold bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-300"
                      >
                        <option value="General">General</option>
                        <option value="Pricing">Pricing Terms</option>
                        <option value="Complaint">Customer Complaint</option>
                        <option value="Urgent">⚠️ Urgent Action Required</option>
                        <option value="Follow-up Required">Follow-up Required</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 pl-4">
                      <input
                        type="checkbox"
                        id="pinCheck"
                        checked={newNotePinned}
                        onChange={(e) => setNewNotePinned(e.target.checked)}
                        className="rounded border-slate-800 bg-slate-950 text-blue-600 w-4 h-4 cursor-pointer"
                      />
                      <label htmlFor="pinCheck" className="text-xs text-slate-300 font-bold flex items-center gap-1 cursor-pointer">
                        <Pin size={12} className="text-blue-500" /> Pin to Desk Top
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500 block">Rich Formatting Note Body (supports bold / italic / bullets)</label>
                    <textarea
                      required
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="e.g. Aligned on customized port parameters..."
                      rows={3}
                      className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100 placeholder:text-slate-650"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newNoteContent.trim()}
                      className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-md disabled:opacity-40 cursor-pointer"
                    >
                      <Pin size={12} />
                      <span>Save Note</span>
                    </button>
                  </div>

                </form>
              </div>

              {/* Note card logs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.map((note) => (
                  <div 
                    key={note.id} 
                    className={`p-4 border rounded-2xl text-left flex flex-col justify-between space-y-3 shadow-xl transition-all ${
                      note.pinned 
                        ? 'bg-blue-500/5 border-blue-500/20' 
                        : 'bg-slate-900/20 border-slate-800'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold bg-slate-950 text-slate-400 border border-slate-850 uppercase font-mono">
                          <Tag size={8} /> {note.tag}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          {note.pinned && (
                            <Pin size={12} className="text-blue-500 fill-blue-500" />
                          )}
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                            title="Delete note"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed font-medium whitespace-pre-wrap">
                        {note.content}
                      </p>
                    </div>

                    <div className="border-t border-slate-800/80 pt-2.5 flex items-center justify-between text-[9px] text-slate-500">
                      <span>By: {note.authorName || 'Coordinator'}</span>
                      <span className="font-mono">{new Date(note.timestamp).toLocaleDateString()}</span>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 3: Quote History */}
          {currentTab === 'quotes' && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/40 text-[10px] font-mono tracking-widest text-slate-500 uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-4">Quote #</th>
                    <th className="p-4">Target Sourcing Specification</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Total Price (FOB)</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {quotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-950/20 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-300">#{q.id.substring(0, 8).toUpperCase()}</td>
                      <td className="p-4 font-bold text-slate-100">{q.rfqTitle || q.productName || 'Bulk Fastener Contract'}</td>
                      <td className="p-4 font-mono text-slate-400">{Number(q.quantity || 100000).toLocaleString()} pcs</td>
                      <td className="p-4 font-mono font-bold text-emerald-400">${Number(q.totalVal || q.pricePerUnit * q.quantity || 75000).toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${
                          q.status === 'Accepted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          q.status === 'Sent' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                          'bg-slate-950 text-slate-500 border border-slate-850'
                        }`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button className="text-xs text-blue-400 hover:text-blue-300 font-extrabold cursor-pointer">
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: Deal History */}
          {currentTab === 'deals' && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/40 text-[10px] font-mono tracking-widest text-slate-500 uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-4">Deal ID</th>
                    <th className="p-4">Trade Contract Product</th>
                    <th className="p-4">Valuation</th>
                    <th className="p-4">Fulfillment Stage</th>
                    <th className="p-4">Launch Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {deals.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-950/20 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-300">#{d.id.substring(0, 8).toUpperCase()}</td>
                      <td className="p-4 font-bold text-slate-100">{d.title}</td>
                      <td className="p-4 font-mono font-bold text-emerald-400">${Number(d.value).toLocaleString()}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1.5 rounded-xl bg-blue-500/5 text-blue-400 text-[10px] font-bold border border-blue-500/10">
                          {d.stage}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-slate-400">{d.startDate}</td>
                      <td className="p-4 text-right">
                        <button className="text-xs text-blue-400 hover:text-blue-300 font-extrabold cursor-pointer">
                          Dispatch audit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: Documents Vault */}
          {currentTab === 'documents' && (
            <div className="space-y-6">
              
              {/* Document upload trigger block */}
              <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-white">Upload Compliance / Sourcing File</h4>
                  <p className="text-[10px] text-slate-500">Provide certificates, factory audit reports, signed NDA packages, or custom invoice catalogs.</p>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-xl shadow-lg shadow-blue-500/15 cursor-pointer select-none transition-all duration-200">
                  <Paperclip size={14} />
                  <span>Attach Document</span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Document items list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-4 bg-slate-900/20 border border-slate-800 hover:border-slate-700 transition-colors rounded-2xl flex items-start gap-4 justify-between shadow-lg">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                        <Folder size={18} />
                      </div>
                      <div className="min-w-0 text-left">
                        <p className="text-xs font-bold text-slate-200 truncate" title={doc.name}>{doc.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{doc.category} • {doc.size || '2.4 MB'}</p>
                        <p className="text-[8px] text-slate-600 mt-1">Uploaded by: {doc.uploadedBy}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => alert(`Simulated document download initiated for ${doc.name}`)}
                      className="p-1.5 rounded-lg bg-slate-850 hover:bg-slate-750 text-slate-400 hover:text-white cursor-pointer"
                      title="Download file"
                    >
                      <Download size={12} />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Active Modals */}
      {isFollowUpOpen && (
        <FollowUpModal
          isOpen={isFollowUpOpen}
          onClose={() => setIsFollowUpOpen(false)}
          entityId={id}
          entityType={entity.type}
          entityName={entity.companyName}
        />
      )}

      {isWhatsAppOpen && (
        <WhatsAppChatModal
          isOpen={isWhatsAppOpen}
          onClose={() => setIsWhatsAppOpen(false)}
          entityName={entity.contactPerson}
          phone={entity.whatsApp || entity.phone}
          productName={entity.productsInterested?.[0] || 'your structural project'}
        />
      )}

      {/* Deal Creation Modal */}
      {isDealModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col text-left">
            
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Briefcase size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Create Sourcing Contract Deal</h3>
                  <p className="text-[10px] font-mono text-slate-500">Attach active project workflow under {entity.companyName}</p>
                </div>
              </div>
              <button
                onClick={() => setIsDealModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
            </div>

            <form onSubmit={handleAddDeal} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Project / Deal Title</label>
                <input
                  type="text"
                  required
                  value={dealTitle}
                  onChange={(e) => setDealTitle(e.target.value)}
                  placeholder="e.g. 500k Grade 8.8 structural fasteners"
                  className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 p-3 rounded-xl outline-none text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Project Valuation (USD)</label>
                <input
                  type="number"
                  required
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  placeholder="e.g. 75000"
                  className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 p-3 rounded-xl outline-none text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Fulfillment Launch Stage</label>
                <select
                  value={dealStage}
                  onChange={(e) => setDealStage(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 p-3 rounded-xl outline-none text-slate-200"
                >
                  <option value="Initiation">Initiation / KYC check</option>
                  <option value="Negotiation">Negotiation / Sourcing</option>
                  <option value="Escrow Confirmed">Escrow Confirmed</option>
                  <option value="Tooling Active">Tooling Active</option>
                  <option value="Production">Production Active</option>
                  <option value="Port Transit">Port Transit / Dispatch</option>
                  <option value="Fulfillment">Fulfillment / Customs Cleared</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDealModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-850 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-lg"
                >
                  Launch Deal Contract
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

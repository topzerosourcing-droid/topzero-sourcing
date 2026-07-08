import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Globe, 
  MapPin, 
  Star, 
  Plus, 
  FileText, 
  MessageSquare, 
  Briefcase, 
  Clock, 
  Download, 
  Edit2, 
  Calendar, 
  DollarSign, 
  Loader2,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { db } from '@/src/lib/firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import StatusBadge from '@/components/admin/StatusBadge';
import CountryFlag from '@/components/admin/CountryFlag';
import FileUploader from '@/components/admin/FileUploader';
import BuyerModal from '@/components/admin/buyers/BuyerModal';

const PRE_SEEDED_BUYERS_MAP: Record<string, any> = {
  'b1': { id: 'b1', companyName: 'Nordic Metalworks Ltd', legalName: 'Nordic Metalworks AB', registrationNumber: 'SE5561234567', yearEstablished: 1998, website: 'https://nordicmetal.se', industry: 'Industrial Machinery', employeeCount: 150, annualRevenue: '$20M+', status: 'VIP', contactPerson: 'John Peterson', jobTitle: 'Sourcing Director', email: 'j.peterson@nordicmetal.se', phone: '+46 8 123 4567', officeAddress: 'Kungsgatan 12, Stockholm, Sweden', billingAddress: 'Kungsgatan 12, Stockholm, Sweden', productsInterested: ['Fasteners', 'Castings', 'Machined Molds'], preferredShippingTerms: ['FOB'], preferredPaymentTerms: ['Net 30'], targetMarkets: ['Europe'], buyingFrequency: 'Monthly', rating: 5, createdAt: '2026-07-01T10:00:00Z', notes: [], documents: [] },
  'b2': { id: 'b2', companyName: 'Tokyo Precision Devices', legalName: 'Tokyo Precision KK', registrationNumber: 'JP100012345', yearEstablished: 2005, website: 'https://tokyodevices.jp', industry: 'Consumer Electronics', employeeCount: 300, annualRevenue: '$20M+', status: 'Active', contactPerson: 'Akiro Sato', jobTitle: 'Chief Procurement Officer', email: 'sato@tokyodevices.jp', phone: '+81 3 5555 1234', officeAddress: 'Chiyoda-ku, Tokyo, Japan', billingAddress: 'Chiyoda-ku, Tokyo, Japan', productsInterested: ['LED Arrays', 'Microcontrollers'], preferredShippingTerms: ['CIF'], preferredPaymentTerms: ['L/C'], targetMarkets: ['Asia', 'North America'], buyingFrequency: 'Quarterly', rating: 4, createdAt: '2026-07-02T14:30:00Z', notes: [], documents: [] },
  'b3': { id: 'b3', companyName: 'Stuttgart Automation', legalName: 'Stuttgart Automation GmbH', registrationNumber: 'DE812345678', yearEstablished: 2011, website: 'https://stuttgart-auto.de', industry: 'Automotive Sourcing', employeeCount: 80, annualRevenue: '$5M - $20M', status: 'New', contactPerson: 'Sven Gruen', jobTitle: 'Lead Trade Coordinator', email: 's.gruen@stuttgart-auto.de', phone: '+49 711 987654', officeAddress: 'Stuttgart, Germany', billingAddress: 'Stuttgart, Germany', productsInterested: ['Pneumatic Valves', 'Carbon Steel Cargo'], preferredShippingTerms: ['EXW'], preferredPaymentTerms: ['T/T'], targetMarkets: ['Europe', 'South America'], buyingFrequency: 'Quarterly', rating: 3, createdAt: '2026-07-03T11:15:00Z', notes: [], documents: [] },
  'b4': { id: 'b4', companyName: 'Johannesburg Solar Systems', legalName: 'Johannesburg Solar Pty Ltd', registrationNumber: 'ZA2015/123456/07', yearEstablished: 2015, website: 'https://joburgsolar.co.za', industry: 'Renewable Energy', employeeCount: 45, annualRevenue: '$1M - $5M', status: 'Inactive', contactPerson: 'Thabo Mbeki', jobTitle: 'Operations Head', email: 't.mbeki@joburgsolar.co.za', phone: '+27 11 444 5555', officeAddress: 'Sandton, Johannesburg, South Africa', billingAddress: 'Sandton, Johannesburg, South Africa', productsInterested: ['Solar Mounting Racks', 'Copper Cables'], preferredShippingTerms: ['FOB'], preferredPaymentTerms: ['Net 60'], targetMarkets: ['Africa'], buyingFrequency: 'One-Off Sourcing', rating: 2, createdAt: '2026-05-15T09:00:00Z', notes: [], documents: [] }
};

interface BuyerDetailPageProps {
  id: string;
  onNavigateBack: () => void;
}

export default function BuyerDetailPage({ id, onNavigateBack }: BuyerDetailPageProps) {
  const [buyer, setBuyer] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Detail Subsections State
  const [communications, setCommunications] = useState<any[]>([
    { id: 'c1', type: 'Email', subject: 'Initial OEM Sourcing Call', summary: 'Discussed high-tensile fasteners custom thread requirements for Scandinavian automotive structures.', dateTime: '2026-07-04T14:00:00Z', loggedBy: 'Admin Coordinator' },
    { id: 'c2', type: 'Call', subject: 'MOQ and Tooling Scope Review', summary: 'Aligned on 50,000 units target. Clarified mold durability standards.', dateTime: '2026-07-06T11:30:00Z', loggedBy: 'Lead Sourcing Lead' }
  ]);
  const [quotes, setQuotes] = useState<any[]>([
    { id: 'q1', rfqTitle: 'Custom Grade 8.8 Fasteners Spec', quantity: 50000, targetPrice: 0.15, fobPort: 'FOB Mumbai', status: 'Sent', createdAt: '2026-07-05T09:00:00Z', validUntil: '2026-08-05' }
  ]);
  const [deals, setDeals] = useState<any[]>([
    { id: 'dl1', title: 'Carbon Steel Batch Sourcing Contract', value: 7500, stage: 'Escrow Confirmed', status: 'Active', startDate: '2026-07-07T12:00:00Z', targetFulfillmentDate: '2026-08-20' }
  ]);
  const [documents, setDocuments] = useState<any[]>([
    { id: 'doc1', name: 'Bilateral_NDA_Signed_TopZero.pdf', size: '1.2 MB', category: 'NDA', uploadedAt: '2026-07-01T10:05:00Z', uploadedBy: 'Sourcing System' },
    { id: 'doc2', name: 'Fasteners_Sourcing_Specification_Draft_V2.pdf', size: '2.8 MB', category: 'PO', uploadedAt: '2026-07-03T14:12:00Z', uploadedBy: 'John Peterson' }
  ]);
  const [activityLogs, setActivityLogs] = useState<any[]>([
    { id: 'act1', type: 'Account Created', description: 'Buyer account registered and compliance pipeline opened.', timestamp: '2026-07-01T10:00:00Z' },
    { id: 'act2', type: 'NDA Signed', description: 'Mutual trade secrecy agreement signed & archived.', timestamp: '2026-07-01T10:05:00Z' },
    { id: 'act3', type: 'RFQs Dispatched', description: 'Dispatched custom fastener tooling specs to Indian Foundries.', timestamp: '2026-07-04T12:00:00Z' }
  ]);

  // Modal additions states
  const [commType, setCommType] = useState<'Email' | 'Call' | 'Meeting' | 'Note'>('Call');
  const [commSubject, setCommSubject] = useState('');
  const [commSummary, setCommSummary] = useState('');
  const [showCommModal, setShowCommModal] = useState(false);

  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteQty, setQuoteQty] = useState('');
  const [quotePrice, setQuotePrice] = useState('');
  const [quotePort, setQuotePort] = useState('FOB Mumbai');
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  const [dealTitle, setDealTitle] = useState('');
  const [dealVal, setDealVal] = useState('');
  const [showDealModal, setShowDealModal] = useState(false);

  // Sync Buyer Info
  useEffect(() => {
    setLoading(true);
    if (id.startsWith('b')) {
      // Fetch mock
      const mockBuyer = PRE_SEEDED_BUYERS_MAP[id];
      if (mockBuyer) {
        setBuyer(mockBuyer);
        if (mockBuyer.documents?.length > 0) setDocuments(mockBuyer.documents);
        if (mockBuyer.notes?.length > 0) {
          const mappedNotes = mockBuyer.notes.map((n: any) => ({
            id: n.id,
            type: 'Note',
            subject: 'Internal Admin Note',
            summary: n.content,
            dateTime: n.createdAt,
            loggedBy: n.author
          }));
          setCommunications(prev => [...mappedNotes, ...prev]);
        }
      }
      setLoading(false);
    } else {
      // Real firebase sync
      const unsub = onSnapshot(doc(db, 'buyers', id), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setBuyer({ id: snap.id, ...data });
          if (data.documents?.length > 0) setDocuments(data.documents);
          if (data.notes?.length > 0) {
            const mappedNotes = data.notes.map((n: any) => ({
              id: n.id,
              type: 'Note',
              subject: 'Internal Admin Note',
              summary: n.content,
              dateTime: n.createdAt,
              loggedBy: n.author
            }));
            // unique filter
            setCommunications(prev => {
              const base = prev.filter(c => !c.id.startsWith('n-'));
              return [...mappedNotes, ...base];
            });
          }
        }
        setLoading(false);
      }, (err) => {
        console.warn("Error loading buyer detail:", err);
        setLoading(false);
      });
      return () => unsub();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3 font-sans">
        <Loader2 size={32} className="text-blue-500 animate-spin" />
        <span className="text-[10px] font-mono tracking-widest uppercase">Streaming profile records...</span>
      </div>
    );
  }

  if (!buyer) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3 font-sans">
        <ArrowLeft size={24} className="text-slate-600 cursor-pointer" onClick={onNavigateBack} />
        <span className="text-xs">The requested Buyer profile does not exist or was deleted.</span>
      </div>
    );
  }

  // Handle Communication Logging
  const handleAddCommSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commSubject.trim() || !commSummary.trim()) return;

    const newComm = {
      id: 'c-' + Math.random().toString(36).substr(2, 9),
      type: commType,
      subject: commSubject.trim(),
      summary: commSummary.trim(),
      dateTime: new Date().toISOString(),
      loggedBy: 'Admin Coordinator'
    };

    setCommunications([newComm, ...communications]);
    setActivityLogs([
      { id: 'act-' + Math.random().toString(36).substr(2, 9), type: 'Interaction Logged', description: `Logged a ${commType}: "${commSubject}"`, timestamp: new Date().toISOString() },
      ...activityLogs
    ]);

    setCommSubject('');
    setCommSummary('');
    setShowCommModal(false);
  };

  // Handle Quote Logging
  const handleAddQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteTitle.trim() || !quoteQty || !quotePrice) return;

    const newQuote = {
      id: 'q-' + Math.random().toString(36).substr(2, 9),
      rfqTitle: quoteTitle.trim(),
      quantity: Number(quoteQty),
      targetPrice: Number(quotePrice),
      fobPort: quotePort,
      status: 'Sent',
      createdAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    setQuotes([newQuote, ...quotes]);
    setActivityLogs([
      { id: 'act-' + Math.random().toString(36).substr(2, 9), type: 'Quote Issued', description: `Issued pricing quote response: "${quoteTitle}"`, timestamp: new Date().toISOString() },
      ...activityLogs
    ]);

    setQuoteTitle('');
    setQuoteQty('');
    setQuotePrice('');
    setShowQuoteModal(false);
  };

  // Handle Sourcing Deal Logging
  const handleAddDealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealTitle.trim() || !dealVal) return;

    const newDeal = {
      id: 'dl-' + Math.random().toString(36).substr(2, 9),
      title: dealTitle.trim(),
      value: Number(dealVal),
      stage: 'Initiation',
      status: 'Active',
      startDate: new Date().toISOString(),
      targetFulfillmentDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    setDeals([newDeal, ...deals]);
    setActivityLogs([
      { id: 'act-' + Math.random().toString(36).substr(2, 9), type: 'Deal Started', description: `Created Sourcing Pipeline Contract: "${dealTitle}"`, timestamp: new Date().toISOString() },
      ...activityLogs
    ]);

    setDealTitle('');
    setDealVal('');
    setShowDealModal(false);
  };

  const handleDocumentUploaded = (file: any) => {
    const docItem = {
      id: 'd-' + Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      category: 'Contract',
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Admin Coordinator'
    };
    setDocuments([...documents, docItem]);
  };

  return (
    <div className="space-y-6 text-left font-sans w-full">
      {/* Back to registry */}
      <button 
        onClick={onNavigateBack}
        className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Buyers Registry</span>
      </button>

      {/* Two Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column (sticky profile details) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          
          {/* Main Card */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6 text-left">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
                <User size={32} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">{buyer.companyName || buyer.company}</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{buyer.industry} • Established {buyer.yearEstablished || 2011}</p>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={buyer.status} />
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star 
                      key={idx} 
                      size={12} 
                      className={idx < (buyer.rating || 4) ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-5 space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Headquarters:</span>
                <CountryFlag country={buyer.country || buyer.billingAddress?.split(',').pop()?.trim() || 'Sweden'} />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Contact Person:</span>
                <span className="font-bold text-slate-300">{buyer.contactPerson || buyer.name}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Job Title:</span>
                <span className="text-slate-400 font-medium">{buyer.jobTitle || 'Procurement Officer'}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Email Sourcing:</span>
                <span className="font-mono text-blue-400 select-all">{buyer.email}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Direct Phone:</span>
                <span className="font-mono text-slate-300">{buyer.phone}</span>
              </div>

              {buyer.website && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Website:</span>
                  <a 
                    href={buyer.website} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="font-mono text-blue-400 hover:underline"
                  >
                    {buyer.website.replace('https://', '')}
                  </a>
                </div>
              )}
            </div>

            {/* Quick Sourcing Actions */}
            <div className="border-t border-slate-800/80 pt-5 space-y-2.5">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
              >
                <Edit2 size={13} />
                <span>Modify Profile Details</span>
              </button>
              
              <a
                href={`mailto:${buyer.email}?subject=TopZero Sourcing Partnership Update`}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-blue-600/10 border border-blue-500/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold transition-all cursor-pointer text-center"
              >
                <Mail size={13} />
                <span>Dispatch Sourcing Email</span>
              </a>
            </div>
          </div>

          {/* Quick Stats Summary Widget */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-white font-mono uppercase tracking-wider text-[10px]">Trade Portfolio Health</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between p-2 bg-slate-950/40 rounded-lg border border-slate-850">
                <span className="text-slate-400">Total Sourced Value:</span>
                <strong className="text-emerald-400 font-mono">${deals.reduce((acc, d) => acc + d.value, 0).toLocaleString()}</strong>
              </div>
              <div className="flex justify-between p-2 bg-slate-950/40 rounded-lg border border-slate-850">
                <span className="text-slate-400">Buying Frequency:</span>
                <strong className="text-white font-bold">{buyer.buyingFrequency || 'Quarterly'}</strong>
              </div>
              <div className="flex justify-between p-2 bg-slate-950/40 rounded-lg border border-slate-850">
                <span className="text-slate-400">Product Interests:</span>
                <strong className="text-blue-400 font-mono">{(buyer.productsInterested || buyer.products || []).length} Categories</strong>
              </div>
            </div>
          </div>

        </div>

        {/* Right column (Workspace timelines) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Interactive tabs details lists */}
          
          {/* Section: Communications Timeline */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">Communications History</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Historical logs of phone syncs, verification audits, and legal meetings.</p>
              </div>
              <button
                onClick={() => setShowCommModal(true)}
                className="inline-flex items-center gap-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white cursor-pointer"
              >
                <Plus size={11} />
                <span>Log Interaction</span>
              </button>
            </div>

            <div className="space-y-4 relative before:absolute before:left-3.5 before:top-4 before:bottom-4 before:w-[2px] before:bg-slate-800">
              {communications.map((comm) => (
                <div key={comm.id} className="flex gap-4 relative">
                  <div className="w-7.5 h-7.5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 z-10 text-slate-400">
                    <MessageSquare size={12} />
                  </div>
                  <div className="flex-1 bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-bold uppercase">{comm.type}</span>
                        <span className="text-slate-400 font-bold">{comm.subject}</span>
                      </div>
                      <span>{new Date(comm.dateTime).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{comm.summary}</p>
                    <div className="text-[10px] text-slate-600 font-mono">Logged by: {comm.loggedBy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Sourcing Quotes Response */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">Quote History</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Dispatched pricing quotes and FOB port limits responding to buyer RFQs.</p>
              </div>
              <button
                onClick={() => setShowQuoteModal(true)}
                className="inline-flex items-center gap-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white cursor-pointer"
              >
                <Plus size={11} />
                <span>Issue Quote</span>
              </button>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                  <tr>
                    <th className="p-3">RFQ Sourcing Target</th>
                    <th className="p-3">Batch Quantity</th>
                    <th className="p-3">Target FOB Price</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Valid Until</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {quotes.map(q => (
                    <tr key={q.id} className="hover:bg-slate-900/20">
                      <td className="p-3 font-bold text-slate-200">{q.rfqTitle}</td>
                      <td className="p-3 font-mono">{q.quantity.toLocaleString()}</td>
                      <td className="p-3 font-mono font-bold text-emerald-400">${q.targetPrice}/unit</td>
                      <td className="p-3"><StatusBadge status={q.status} /></td>
                      <td className="p-3 text-right font-mono text-slate-500">{q.validUntil}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Sourcing Pipeline Deals */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">Sourcing Contracts &amp; Deals</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Active escrowed sourcing pipelines, high-volume batches, and freight dispatches.</p>
              </div>
              <button
                onClick={() => setShowDealModal(true)}
                className="inline-flex items-center gap-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white cursor-pointer"
              >
                <Plus size={11} />
                <span>Log Deal Contract</span>
              </button>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                  <tr>
                    <th className="p-3">Contract Pipeline</th>
                    <th className="p-3">Deal Value</th>
                    <th className="p-3">Operational Stage</th>
                    <th className="p-3">Fulfillment Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {deals.map(dl => (
                    <tr key={dl.id} className="hover:bg-slate-900/20">
                      <td className="p-3 font-bold text-slate-200">{dl.title}</td>
                      <td className="p-3 font-mono text-emerald-400 font-bold">${dl.value.toLocaleString()}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1.5 text-blue-400 font-bold text-[11px]">
                          <Clock size={11} className="animate-pulse" />
                          <span>{dl.stage}</span>
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">{dl.targetFulfillmentDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Shared Documents Vault */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Documents Vault</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Secure repository of factory auditing logs, bilateral NDAs, and production orders.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/20 space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Upload Sourcing Doc</h4>
                <FileUploader onUploadComplete={handleDocumentUploaded} />
              </div>

              <div className="divide-y divide-slate-800 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden self-start">
                {documents.map(d => (
                  <div key={d.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-900/10">
                    <div className="flex items-center gap-2.5">
                      <FileText size={16} className="text-blue-500 shrink-0" />
                      <div className="max-w-[150px] truncate">
                        <p className="font-bold text-slate-300 truncate" title={d.name}>{d.name}</p>
                        <p className="text-[10px] text-slate-600 font-mono">{d.size || 'N/A'} • {d.category}</p>
                      </div>
                    </div>
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); alert("Secure workspace downloading is simulated. File is fully authorized."); }}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                      title="Download File"
                    >
                      <Download size={12} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Audit Logs */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-white">Activity Log Timeline</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Automated immutable ledger tracking account setup, trade updates, and state overrides.</p>
            </div>

            <div className="space-y-3">
              {activityLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950/40 rounded-xl border border-slate-850/80 flex items-start gap-3">
                  <CheckCircle2 size={13} className="text-emerald-500 mt-0.5 shrink-0" />
                  <div className="flex-1 space-y-0.5 text-left">
                    <p className="text-xs text-slate-300">
                      <strong className="text-white">{log.type}</strong>: {log.description}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* MODAL 1: Add Comm log */}
      {showCommModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowCommModal(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl z-10 text-left">
            <h3 className="text-sm font-extrabold text-white mb-4">Log Sourcing Interaction</h3>
            <form onSubmit={handleAddCommSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Interaction Channel</label>
                <select
                  value={commType}
                  onChange={e => setCommType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="Call">Phone Call</option>
                  <option value="Email">Email Thread</option>
                  <option value="Meeting">Video/Office Meeting</option>
                  <option value="Note">Internal System Note</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Subject / Agenda</label>
                <input
                  type="text"
                  required
                  value={commSubject}
                  onChange={e => setCommSubject(e.target.value)}
                  placeholder="E.g., Call regarding fasteners specifications"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Summary &amp; Decisions</label>
                <textarea
                  required
                  rows={3}
                  value={commSummary}
                  onChange={e => setCommSummary(e.target.value)}
                  placeholder="Record what was discussed and the next action items..."
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCommModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                >
                  Append Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Add Pricing Quote */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowQuoteModal(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl z-10 text-left">
            <h3 className="text-sm font-extrabold text-white mb-4">Issue Sourcing Quotation Response</h3>
            <form onSubmit={handleAddQuoteSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">RFQ Sourcing Target</label>
                <input
                  type="text"
                  required
                  value={quoteTitle}
                  onChange={e => setQuoteTitle(e.target.value)}
                  placeholder="E.g., Carbon Steel Hex Bolts Grade 8.8"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase text-slate-500">Batch Quantity</label>
                  <input
                    type="number"
                    required
                    value={quoteQty}
                    onChange={e => setQuoteQty(e.target.value)}
                    placeholder="E.g., 50000"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase text-slate-500">Price Per Unit (FOB)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={quotePrice}
                    onChange={e => setQuotePrice(e.target.value)}
                    placeholder="E.g., 0.15"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Target Loading FOB Port</label>
                <input
                  type="text"
                  value={quotePort}
                  onChange={e => setQuotePort(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                >
                  Dispatch Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Add Sourcing Pipeline Deal */}
      {showDealModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowDealModal(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl z-10 text-left">
            <h3 className="text-sm font-extrabold text-white mb-4">Log Sourcing Pipeline Contract</h3>
            <form onSubmit={handleAddDealSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Contract/Pipeline Title</label>
                <input
                  type="text"
                  required
                  value={dealTitle}
                  onChange={e => setDealTitle(e.target.value)}
                  placeholder="E.g., APEX Molds Escrow Sourcing"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Total Contract Value (USD)</label>
                <input
                  type="number"
                  required
                  value={dealVal}
                  onChange={e => setDealVal(e.target.value)}
                  placeholder="E.g., 7500"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDealModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                >
                  Confirm Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Buyer Editing Modal */}
      <BuyerModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        buyer={buyer}
        onSaveSuccess={() => {
          setIsEditModalOpen(false);
        }}
      />

    </div>
  );
}

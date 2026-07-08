import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  Factory, 
  MapPin, 
  Star, 
  Mail, 
  Phone, 
  Globe, 
  ShieldCheck, 
  ShieldAlert, 
  Plus, 
  Award, 
  FileText, 
  MessageSquare, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  ClipboardCheck,
  Ship,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';
import { db } from '@/src/lib/firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import StatusBadge from '@/components/admin/StatusBadge';
import CountryFlag from '@/components/admin/CountryFlag';
import FileUploader from '@/components/admin/FileUploader';
import SupplierModal from '@/components/admin/suppliers/SupplierModal';

const PRE_SEEDED_SUPPLIERS_MAP: Record<string, any> = {
  's1': { id: 's1', companyName: 'Ningbo Fastener Manufacturing', countryOfRegistration: 'China', cityState: 'Zhejiang', mainProducts: 'High-tensile Grade 8.8 Hex Bolts & Nuts', productCategories: ['Fasteners'], moq: 10000, productionCapacity: '1,500,000 units/month', samplePolicy: 'Free samples, freight collect', priceRange: '$0.05 - $0.20 / unit', nearestPort: 'Ningbo Port', email: 'sales@ningbofastener.cn', phone: '+86 574 8888 1111', status: 'Verified', rating: 5, onTimeDeliveryPct: 98, qualityScore: 99, responseTimeHours: 3, certifications: ['ISO 9001', 'CE'], languagesSpoken: ['English', 'Chinese'], redFlags: 'None detected during annual audit.' },
  's2': { id: 's2', companyName: 'Osaka precision forgings', countryOfRegistration: 'Japan', cityState: 'Osaka', mainProducts: 'Custom Machined Molds & Engine Components', productCategories: ['Castings', 'Machined Molds'], moq: 500, productionCapacity: '120,000 units/month', samplePolicy: 'Paid samples, deductible on PO', priceRange: '$12.00 - $45.00 / unit', nearestPort: 'Kobe Port', email: 'info@osakaprecision.co.jp', phone: '+81 6 6222 3333', status: 'Approved', rating: 4, onTimeDeliveryPct: 99, qualityScore: 100, responseTimeHours: 6, certifications: ['ISO 9001', 'ISO 14001', 'JIS'], languagesSpoken: ['English', 'Japanese'], redFlags: 'Requires 50% deposit upfront.' },
  's3': { id: 's3', companyName: 'Hanoi Industrial Springs', countryOfRegistration: 'Vietnam', cityState: 'Hanoi', mainProducts: 'Helical Compression & Tension Springs', productCategories: ['Fasteners', 'Automotive Springs'], moq: 5000, productionCapacity: '800,000 units/month', samplePolicy: 'Paid samples, refundable on PO', priceRange: '$0.12 - $0.50 / unit', nearestPort: 'Haiphong Port', email: 'export@hanoispring.vn', phone: '+84 24 3333 4444', status: 'Pending', rating: 3, onTimeDeliveryPct: 91, qualityScore: 92, responseTimeHours: 12, certifications: ['ISO 9001'], languagesSpoken: ['English', 'Vietnamese'], redFlags: 'Recent shipment delayed by 5 days.' },
  's4': { id: 's4', companyName: 'Bangalore Alloy Castings', countryOfRegistration: 'India', cityState: 'Karnataka', mainProducts: 'Carbon & Stainless Steel Valve Castings', productCategories: ['Castings'], moq: 1000, productionCapacity: '350,000 units/month', samplePolicy: 'Paid samples, deductible', priceRange: '$3.50 - $12.00 / unit', nearestPort: 'Chennai Port', email: 'sourcing@bangalorealloys.in', phone: '+91 80 5555 6666', status: 'Verified', rating: 5, onTimeDeliveryPct: 96, qualityScore: 97, responseTimeHours: 4, certifications: ['ISO 9001', 'PED', 'AD2000'], languagesSpoken: ['English', 'Hindi'], redFlags: 'Slightly higher shipping times to EU.' }
};

interface SupplierDetailPageProps {
  id: string;
  onNavigateBack: () => void;
}

export default function SupplierDetailPage({ id, onNavigateBack }: SupplierDetailPageProps) {
  const [supplier, setSupplier] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Audited Certificates States
  const [certs, setCerts] = useState<any[]>([
    { id: 'c1', name: 'ISO 9001 Quality Management System', issuer: 'SGS Auditing', expiry: '2028-12-01', status: 'Verified', notes: 'Perfect records maintained. No corrective action requested.' },
    { id: 'c2', name: 'CE Mark Compliance Certification', issuer: 'TÜV Rheinland', expiry: '2027-05-15', status: 'Verified', notes: 'Product safety matches EU directive 2014/35/EU.' }
  ]);

  // Communications & Factory Logs
  const [logs, setLogs] = useState<any[]>([
    { id: 'l1', type: 'Audit', title: 'Annual Factory Audit', summary: 'Conducted virtual line tour. Inspected raw steel intake and heavy CNC calibration stamps.', date: '2026-07-01T10:00:00Z', loggedBy: 'Lead Inspector Chang' },
    { id: 'l2', type: 'Call', title: 'MOQ Negotiation and Lead Times', summary: 'Aligned on 25 days lead time for custom batches. Confirmed FOB terms.', date: '2026-07-05T14:30:00Z', loggedBy: 'Admin Coordinator' }
  ]);

  const [newLogType, setNewLogType] = useState<'Call' | 'Meeting' | 'Audit' | 'Inspection'>('Audit');
  const [newLogTitle, setNewLogTitle] = useState('');
  const [newLogSummary, setNewLogSummary] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);

  // Sync / Fetch Supplier details
  useEffect(() => {
    setLoading(true);
    if (id.startsWith('s')) {
      const mockSup = PRE_SEEDED_SUPPLIERS_MAP[id];
      if (mockSup) {
        setSupplier(mockSup);
        // Map certifications from seeded list
        if (mockSup.certifications) {
          const mappedCerts = mockSup.certifications.map((c: string, idx: number) => ({
            id: `seed-c-${idx}`,
            name: `${c} System Certification`,
            issuer: 'Global Standard Board',
            expiry: '2028-06-30',
            status: mockSup.status === 'Verified' ? 'Verified' : 'Pending',
            notes: 'Verification checked and approved by trade specialists.'
          }));
          setCerts(mappedCerts);
        }
      }
      setLoading(false);
    } else {
      const unsub = onSnapshot(doc(db, 'suppliers', id), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSupplier({ id: snap.id, ...data });
          if (data.certifications) {
            const mappedCerts = data.certifications.map((c: string, idx: number) => ({
              id: `db-c-${idx}`,
              name: `${c} Standard Certification`,
              issuer: 'Global Standard Board',
              expiry: '2028-06-30',
              status: data.status === 'Verified' ? 'Verified' : 'Pending',
              notes: 'Uploaded and verified by our system.'
            }));
            setCerts(mappedCerts);
          }
        }
        setLoading(false);
      }, (err) => {
        console.warn("Error loading supplier details:", err);
        setLoading(false);
      });
      return () => unsub();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3 font-sans">
        <Loader2 size={32} className="text-blue-500 animate-spin" />
        <span className="text-[10px] font-mono tracking-widest uppercase">Streaming capabilities ledger...</span>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 gap-3 font-sans">
        <ArrowLeft size={24} className="text-slate-600 cursor-pointer" onClick={onNavigateBack} />
        <span className="text-xs">The requested Factory Partner does not exist.</span>
      </div>
    );
  }

  // Handle Certificate status toggle
  const handleToggleCertStatus = (certId: string) => {
    setCerts(prev => prev.map(c => {
      if (c.id === certId) {
        const nextStatus = c.status === 'Verified' ? 'Pending' : 'Verified';
        return { ...c, status: nextStatus };
      }
      return c;
    }));
  };

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogTitle.trim() || !newLogSummary.trim()) return;

    const newEntry = {
      id: 'l-' + Math.random().toString(36).substr(2, 9),
      type: newLogType,
      title: newLogTitle.trim(),
      summary: newLogSummary.trim(),
      date: new Date().toISOString(),
      loggedBy: 'Lead Inspector Chang'
    };

    setLogs([newEntry, ...logs]);
    setNewLogTitle('');
    setNewLogSummary('');
    setShowLogModal(false);
  };

  return (
    <div className="space-y-6 text-left font-sans w-full">
      {/* Back to registry */}
      <button 
        onClick={onNavigateBack}
        className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Suppliers Registry</span>
      </button>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (Sticky Profile Summary Card) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
                <Factory size={32} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">{supplier.companyName}</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{supplier.companyType} • Registered {supplier.cityState}</p>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={supplier.status} />
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star 
                      key={idx} 
                      size={12} 
                      className={idx < (supplier.rating || 4) ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-5 space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Headquarters:</span>
                <CountryFlag country={supplier.countryOfRegistration || supplier.country || 'China'} />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Sourcing Manager:</span>
                <span className="font-bold text-slate-300">{supplier.assignedManager || 'Michael Chang'}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Sales Email:</span>
                <span className="font-mono text-blue-400 select-all">{supplier.email}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Direct Phone:</span>
                <span className="font-mono text-slate-300">{supplier.phone}</span>
              </div>

              {supplier.website && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Website:</span>
                  <a href={supplier.website} target="_blank" rel="noreferrer" className="font-mono text-blue-400 hover:underline">
                    {supplier.website.replace('https://', '')}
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
                <span>Edit Supplier Profile</span>
              </button>
              
              <a
                href={`mailto:${supplier.email}?subject=TopZero Sourcing Partnership Update`}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-blue-600/10 border border-blue-500/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold transition-all cursor-pointer text-center"
              >
                <Mail size={13} />
                <span>Contact Factory Team</span>
              </a>
            </div>
          </div>

          {/* Sourcing Performance Health widget */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-white font-mono uppercase tracking-wider text-[10px]">On-Time Delivery &amp; Auditing</h3>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span>On-Time Delivery Performance:</span>
                  <strong className="text-emerald-400">{supplier.onTimeDeliveryPct || 95}%</strong>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${supplier.onTimeDeliveryPct || 95}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span>Quality Control Audit Score:</span>
                  <strong className="text-blue-400">{supplier.qualityScore || 97}%</strong>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${supplier.qualityScore || 97}%` }} />
                </div>
              </div>

              <div className="flex justify-between p-2 bg-slate-950/40 rounded-lg border border-slate-850 text-[11px] font-mono">
                <span className="text-slate-400">Average Response Time:</span>
                <strong className="text-white">{supplier.responseTimeHours || 4} Hours</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Workspace Timelines) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Section: Production Capabilities & Capacity */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <ClipboardCheck className="text-blue-500" size={16} />
                <span>Production Capabilities</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Asset capacity, heavy machinery, and sampling policies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-3 text-xs">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Capacity Specs</h4>
                <div className="space-y-2">
                  <div className="flex justify-between"><span className="text-slate-500">Monthly Capacity:</span> <span className="font-semibold text-slate-300">{supplier.productionCapacity || '150,000 units/month'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Minimum Order (MOQ):</span> <span className="font-mono font-bold text-slate-300">{(supplier.moq || 1000).toLocaleString()} units</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Price Band:</span> <span className="text-emerald-400 font-bold">{supplier.priceRange || '$1.50 - $4.00 per unit'}</span></div>
                </div>
              </div>

              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-3 text-xs">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Sample Policy</h4>
                <p className="text-slate-400 leading-relaxed text-[11px]">{supplier.samplePolicy || 'Paid samples, fully deductible or refundable upon placing first container purchase order.'}</p>
              </div>
            </div>

            {/* Simulated Factory Photo Grid */}
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1">
                <ImageIcon size={11} />
                <span>Factory Floor &amp; CNC lines (3)</span>
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {[
                  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80',
                  'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80',
                  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=400&q=80'
                ].map((url, idx) => (
                  <div key={idx} className="aspect-video bg-slate-950 border border-slate-800 rounded-xl overflow-hidden relative group">
                    <img src={url} alt="Factory floor" className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Trade and Logistics details */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Ship className="text-blue-500" size={16} />
                <span>Trade, Terms &amp; Logistics Routing</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Accepted payment terms, nearest loading ports, and communication parameters.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-2.5">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Logistics &amp; Port Access</h4>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Nearest Cargo Port:</span>
                  <span className="font-sans font-bold text-slate-300">{supplier.nearestPort || 'Ningbo Port'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Terms of Delivery:</span>
                  <span className="font-mono text-slate-400">FOB, CIF, EXW</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-2.5">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Trade Communication</h4>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Spoken Languages:</span>
                  <span className="font-sans text-slate-300">{(supplier.languagesSpoken || ['English', 'Chinese']).join(', ')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Approved Payments:</span>
                  <span className="font-mono text-slate-400">T/T, L/C, Net 30</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Compliance Directory */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 text-left">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Award className="text-blue-500" size={16} />
                <span>Compliance &amp; Quality Certificates Directory</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Toggle verification logs and review accredited quality-assurance systems.</p>
            </div>

            <div className="divide-y divide-slate-800 border border-slate-800 bg-slate-950/30 rounded-xl overflow-hidden text-xs">
              {certs.map(c => (
                <div key={c.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Award size={14} className="text-amber-500 shrink-0" />
                      <h4 className="font-extrabold text-slate-200">{c.name}</h4>
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono">Issued by: {c.issuer} • Expiry: {c.expiry}</p>
                    <p className="text-slate-400 text-[11px] leading-relaxed pt-1">{c.notes}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider ${
                      c.status === 'Verified' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                    }`}>
                      {c.status}
                    </span>
                    <button
                      onClick={() => handleToggleCertStatus(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white text-slate-400 text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Toggle Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Interaction Timeline */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 text-left">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <MessageSquare className="text-blue-500" size={16} />
                  <span>Interaction &amp; Audit Logs</span>
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Chronological record of phone calls, container audits, and factory inspections.</p>
              </div>
              <button
                onClick={() => setShowLogModal(true)}
                className="inline-flex items-center gap-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-[10px] font-bold text-white cursor-pointer"
              >
                <Plus size={11} />
                <span>Log Interaction</span>
              </button>
            </div>

            <div className="space-y-4 relative before:absolute before:left-3.5 before:top-4 before:bottom-4 before:w-[2px] before:bg-slate-800">
              {logs.map((log) => (
                <div key={log.id} className="flex gap-4 relative">
                  <div className="w-7.5 h-7.5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 z-10 text-slate-400">
                    <MessageSquare size={12} />
                  </div>
                  <div className="flex-1 bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-slate-850 text-slate-300 rounded font-bold uppercase">{log.type}</span>
                        <span className="text-slate-400 font-bold">{log.title}</span>
                      </div>
                      <span>{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{log.summary}</p>
                    <div className="text-[10px] text-slate-600 font-mono">Inspector: {log.loggedBy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Log Interaction Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowLogModal(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl z-10 text-left">
            <h3 className="text-sm font-extrabold text-white mb-4">Log Sourcing Interaction</h3>
            <form onSubmit={handleAddLogSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Log Classification</label>
                <select
                  value={newLogType}
                  onChange={e => setNewLogType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="Audit">Annual Audit</option>
                  <option value="Inspection">Container Pre-shipment Inspection</option>
                  <option value="Call">Phone Call Sync</option>
                  <option value="Meeting">Office Meeting</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Subject / Agenda</label>
                <input
                  type="text"
                  required
                  value={newLogTitle}
                  onChange={e => setNewLogTitle(e.target.value)}
                  placeholder="E.g., CNC Line 3 calibration inspect"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-slate-500">Summary &amp; Decisions</label>
                <textarea
                  required
                  rows={3}
                  value={newLogSummary}
                  onChange={e => setNewLogSummary(e.target.value)}
                  placeholder="Record audited parameters, machines checked, or conversation results..."
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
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

      {/* Supplier Editing Modal */}
      <SupplierModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        supplier={supplier}
        onSaveSuccess={() => {
          setIsEditModalOpen(false);
        }}
      />

    </div>
  );
}

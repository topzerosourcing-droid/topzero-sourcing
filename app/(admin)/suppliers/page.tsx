import React, { useState, useEffect, useMemo } from 'react';
import { 
  Factory, 
  Plus, 
  Trash2, 
  Eye, 
  Edit2, 
  Mail, 
  Star, 
  Scale, 
  X, 
  AlertTriangle,
  Award, 
  ShieldAlert, 
  TrendingUp, 
  Zap,
  Filter
} from 'lucide-react';
import { db } from '@/src/lib/firebase';
import { collection, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import DataTable, { Column } from '@/components/admin/DataTable';
import StatusBadge from '@/components/admin/StatusBadge';
import CountryFlag from '@/components/admin/CountryFlag';
import CSVExporter from '@/components/admin/CSVExporter';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import SupplierModal from '@/components/admin/suppliers/SupplierModal';

const PRE_SEEDED_SUPPLIERS = [
  { id: 's1', companyName: 'Ningbo Fastener Manufacturing', countryOfRegistration: 'China', cityState: 'Zhejiang', mainProducts: 'High-tensile Grade 8.8 Hex Bolts & Nuts', productCategories: ['Fasteners'], moq: 10000, productionCapacity: '1,500,000 units/month', samplePolicy: 'Free samples, freight collect', priceRange: '$0.05 - $0.20 / unit', nearestPort: 'Ningbo Port', email: 'sales@ningbofastener.cn', phone: '+86 574 8888 1111', status: 'Verified', rating: 5, onTimeDeliveryPct: 98, qualityScore: 99, responseTimeHours: 3, certifications: ['ISO 9001', 'CE'], languagesSpoken: ['English', 'Chinese'], redFlags: 'None detected during annual audit.' },
  { id: 's2', companyName: 'Osaka precision forgings', countryOfRegistration: 'Japan', cityState: 'Osaka', mainProducts: 'Custom Machined Molds & Engine Components', productCategories: ['Castings', 'Machined Molds'], moq: 500, productionCapacity: '120,000 units/month', samplePolicy: 'Paid samples, deductible on PO', priceRange: '$12.00 - $45.00 / unit', nearestPort: 'Kobe Port', email: 'info@osakaprecision.co.jp', phone: '+81 6 6222 3333', status: 'Approved', rating: 4, onTimeDeliveryPct: 99, qualityScore: 100, responseTimeHours: 6, certifications: ['ISO 9001', 'ISO 14001', 'JIS'], languagesSpoken: ['English', 'Japanese'], redFlags: 'Requires 50% deposit upfront.' },
  { id: 's3', companyName: 'Hanoi Industrial Springs', countryOfRegistration: 'Vietnam', cityState: 'Hanoi', mainProducts: 'Helical Compression & Tension Springs', productCategories: ['Fasteners', 'Automotive Springs'], moq: 5000, productionCapacity: '800,000 units/month', samplePolicy: 'Paid samples, refundable on PO', priceRange: '$0.12 - $0.50 / unit', nearestPort: 'Haiphong Port', email: 'export@hanoispring.vn', phone: '+84 24 3333 4444', status: 'Pending', rating: 3, onTimeDeliveryPct: 91, qualityScore: 92, responseTimeHours: 12, certifications: ['ISO 9001'], languagesSpoken: ['English', 'Vietnamese'], redFlags: 'Recent shipment delayed by 5 days.' },
  { id: 's4', companyName: 'Bangalore Alloy Castings', countryOfRegistration: 'India', cityState: 'Karnataka', mainProducts: 'Carbon & Stainless Steel Valve Castings', productCategories: ['Castings'], moq: 1000, productionCapacity: '350,000 units/month', samplePolicy: 'Paid samples, deductible', priceRange: '$3.50 - $12.00 / unit', nearestPort: 'Chennai Port', email: 'sourcing@bangalorealloys.in', phone: '+91 80 5555 6666', status: 'Verified', rating: 5, onTimeDeliveryPct: 96, qualityScore: 97, responseTimeHours: 4, certifications: ['ISO 9001', 'PED', 'AD2000'], languagesSpoken: ['English', 'Hindi'], redFlags: 'Slightly higher shipping times to EU.' }
];

interface SuppliersPageProps {
  onNavigateToDetail?: (id: string) => void;
}

export default function SuppliersPage({ onNavigateToDetail }: SuppliersPageProps) {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplierForEdit, setSelectedSupplierForEdit] = useState<any | null>(null);

  // Compare Feature State
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareDialog, setShowCompareDialog] = useState(false);

  // Faceted Filters State
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [certFilter, setCertFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [otdSlider, setOtdSlider] = useState(80);

  // Delete Confirmation
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);

  // Sync / Fetch Suppliers
  useEffect(() => {
    setLoading(true);
    const unsub = onSnapshot(collection(db, 'suppliers'), (snap) => {
      const list: any[] = [];
      snap.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });

      if (list.length > 0) {
        setSuppliers(list);
      } else {
        setSuppliers(PRE_SEEDED_SUPPLIERS);
      }
      setLoading(false);
    }, (err) => {
      console.warn("Error listing suppliers:", err);
      setSuppliers(PRE_SEEDED_SUPPLIERS);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Stats Counters
  const statsSummary = useMemo(() => {
    const total = suppliers.length;
    const pending = suppliers.filter(s => s.status === 'Pending').length;
    const verified = suppliers.filter(s => s.status === 'Verified').length;
    const highQuality = suppliers.filter(s => (s.qualityScore || s.qualityRating || 0) >= 95).length;
    return { total, pending, verified, highQuality };
  }, [suppliers]);

  // Extract unique categories and certifications for faceted filters
  const uniqueCategories = useMemo(() => {
    const cats: string[] = [];
    suppliers.forEach(s => {
      const list = s.productCategories || [];
      cats.push(...list);
    });
    return Array.from(new Set(cats)).filter(Boolean);
  }, [suppliers]);

  const uniqueCertifications = useMemo(() => {
    const certs: string[] = [];
    suppliers.forEach(s => {
      const list = s.certifications || [];
      certs.push(...list);
    });
    return Array.from(new Set(certs)).filter(Boolean);
  }, [suppliers]);

  // Filtered array passed to DataTable
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(s => {
      // 1. Status Filter
      if (statusFilter && s.status !== statusFilter) return false;

      // 2. Category Filter
      const sCats = s.productCategories || [];
      if (categoryFilter && !sCats.includes(categoryFilter)) return false;

      // 3. Certifications Filter
      const sCerts = s.certifications || [];
      if (certFilter && !sCerts.includes(certFilter)) return false;

      // 4. Rating Filter
      if (ratingFilter && Number(s.rating || 0) < Number(ratingFilter)) return false;

      // 5. OTD Slider
      if (Number(s.onTimeDeliveryPct || 100) < Number(otdSlider)) return false;

      return true;
    });
  }, [suppliers, statusFilter, categoryFilter, certFilter, ratingFilter, otdSlider]);

  const handleOpenAddModal = () => {
    setSelectedSupplierForEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (supplier: any) => {
    setSelectedSupplierForEdit(supplier);
    setIsModalOpen(true);
  };

  const triggerDelete = (id: string) => {
    setIdToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteSupplier = async () => {
    if (!idToDelete) return;

    try {
      if (!idToDelete.startsWith('s')) {
        await deleteDoc(doc(db, 'suppliers', idToDelete));
      } else {
        setSuppliers(prev => prev.filter(s => s.id !== idToDelete));
      }
      setSelectedIds(prev => prev.filter(id => id !== idToDelete));
      setCompareIds(prev => prev.filter(id => id !== idToDelete));
      setDeleteConfirmOpen(false);
      setIdToDelete(null);
    } catch (err) {
      console.error(err);
      setDeleteConfirmOpen(false);
    }
  };

  // Compare Toggle Handler
  const handleToggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      setCompareIds(compareIds.filter(i => i !== id));
    } else {
      if (compareIds.length >= 3) {
        alert("Maximum of 3 suppliers can be selected for comparison side-by-side.");
        return;
      }
      setCompareIds([...compareIds, id]);
    }
  };

  const compareList = useMemo(() => {
    return suppliers.filter(s => compareIds.includes(s.id));
  }, [suppliers, compareIds]);

  // CSV Exporter Headers
  const csvHeaders = [
    { label: 'Company Name', key: 'companyName' },
    { label: 'Country', key: 'countryOfRegistration' },
    { label: 'Main Products', key: 'mainProducts' },
    { label: 'Email', key: 'email' },
    { label: 'Phone', key: 'phone' },
    { label: 'Status', key: 'status' },
    { label: 'Quality Score %', key: 'qualityScore' },
    { label: 'OTD Delivery %', key: 'onTimeDeliveryPct' }
  ];

  // Column config for DataTable
  const columns: Column<any>[] = [
    {
      header: 'Company Name',
      key: 'companyName',
      sortable: true,
      render: (row) => (
        <button
          onClick={() => onNavigateToDetail && onNavigateToDetail(row.id)}
          className="font-extrabold text-blue-400 hover:text-blue-300 transition-colors text-left font-sans cursor-pointer"
        >
          {row.companyName}
        </button>
      )
    },
    {
      header: 'Country',
      key: 'countryOfRegistration',
      sortable: true,
      render: (row) => <CountryFlag country={row.countryOfRegistration || row.country || 'China'} />
    },
    {
      header: 'Main Products',
      key: 'mainProducts',
      sortable: true,
      render: (row) => (
        <span className="font-sans text-slate-300 max-w-[200px] truncate block" title={row.mainProducts}>
          {row.mainProducts}
        </span>
      )
    },
    {
      header: 'Rating',
      key: 'rating',
      sortable: true,
      render: (row) => (
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star 
              key={idx} 
              size={11} 
              className={idx < (row.rating || 4) ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} 
            />
          ))}
        </div>
      )
    },
    {
      header: 'Status',
      key: 'status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'On-Time OTD',
      key: 'onTimeDeliveryPct',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2 font-mono">
          <div className="w-12 bg-slate-950 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${row.onTimeDeliveryPct >= 95 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${row.onTimeDeliveryPct || 90}%` }}
            />
          </div>
          <span className="text-[10px] font-bold">{row.onTimeDeliveryPct || 90}%</span>
        </div>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleToggleCompare(row.id)}
            title={compareIds.includes(row.id) ? 'Remove from Compare' : 'Add to Compare'}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              compareIds.includes(row.id)
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Scale size={12} />
          </button>
          <button
            onClick={() => onNavigateToDetail && onNavigateToDetail(row.id)}
            title="View Details"
            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <Eye size={12} />
          </button>
          <button
            onClick={() => handleOpenEditModal(row)}
            title="Edit"
            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={() => triggerDelete(row.id)}
            title="Delete"
            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left w-full relative">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Factory className="text-blue-500" size={24} />
            <span>Supplier Database</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Verified global manufacturers, manufacturing metrics, production lines, and trade certificates.
          </p>
        </div>

        <div className="flex gap-3">
          {compareIds.length > 0 && (
            <button
              onClick={() => setShowCompareDialog(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg"
            >
              <Scale size={14} />
              <span>Compare Selected ({compareIds.length}/3)</span>
            </button>
          )}
          <CSVExporter data={filteredSuppliers} filename="suppliers-database.csv" headers={csvHeaders} />
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Supplier</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Registered Factories', count: statsSummary.total, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Pending Safety Review', count: statsSummary.pending, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          { label: 'Verified Partners', count: statsSummary.verified, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
          { label: 'High Quality (>95% Score)', count: statsSummary.highQuality, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' }
        ].map((stat, idx) => (
          <div key={idx} className={`p-4 border rounded-2xl ${stat.bg} shadow-lg space-y-1 text-left`}>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{stat.label}</p>
            <h3 className={`text-xl font-extrabold font-mono ${stat.color}`}>{stat.count}</h3>
          </div>
        ))}
      </div>

      {/* Filter Options */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
          <Filter size={13} />
          <span>Faceted Search &amp; Quality Limits</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Status filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Audit Status</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending Audit</option>
              <option value="Approved">Approved</option>
              <option value="Verified">Verified Supplier</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Product Category filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Faceted Category</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">All Categories</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Certifications filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Registered Certificates</label>
            <select
              value={certFilter}
              onChange={e => setCertFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">All Certificates</option>
              {uniqueCertifications.map(cert => (
                <option key={cert} value={cert}>{cert}</option>
              ))}
            </select>
          </div>

          {/* Star Rating filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Minimum Rating Stars</label>
            <select
              value={ratingFilter}
              onChange={e => setRatingFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">Any Rating</option>
              <option value="3">3+ Stars</option>
              <option value="4">4+ Stars</option>
              <option value="5">5 Stars</option>
            </select>
          </div>

          {/* On-Time Delivery Slider */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase text-slate-500">
              <span>Min On-Time (OTD):</span>
              <strong className="text-blue-400">{otdSlider}%</strong>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="70"
                max="98"
                step="2"
                value={otdSlider}
                onChange={e => setOtdSlider(Number(e.target.value))}
                className="w-full accent-blue-500 bg-slate-950 cursor-pointer h-1 rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Data Registry Table */}
      <div className="w-full">
        <DataTable
          id="suppliers-main-data-table"
          data={filteredSuppliers}
          columns={columns}
          loading={loading}
          searchPlaceholder="Search by name, country, products, manager..."
          searchFields={['companyName', 'countryOfRegistration', 'mainProducts', 'assignedManager']}
          getRowId={(row) => row.id}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
        />
      </div>

      {/* Modals & Dialogs */}
      <SupplierModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        supplier={selectedSupplierForEdit}
        onSaveSuccess={() => {
          setIsModalOpen(false);
          setSelectedIds([]);
        }}
      />

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Revoke Factory Supplier Partner"
        message="Are you sure you want to delete this manufacturer profile from the TopZero sourcing directory? All archived capability audits, QC checklists, and nearest port registrations will be lost permanently."
        confirmText="Confirm Delete"
        cancelText="Keep Partner"
        onConfirm={confirmDeleteSupplier}
        onCancel={() => setDeleteConfirmOpen(false)}
      />

      {/* COMPARE DIALOG: Side-By-Side Evaluator */}
      {showCompareDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowCompareDialog(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl flex flex-col max-h-[85vh] relative shadow-2xl z-10 text-left">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Scale className="text-blue-500" size={18} />
                  <span>Sourcing Factory Evaluator Side-by-Side</span>
                </h3>
                <p className="text-[10px] text-slate-400">Directly evaluate factory capacity, nearest ports, on-time delivery metrics, and certifications.</p>
              </div>
              <button onClick={() => setShowCompareDialog(false)} className="text-slate-400 hover:text-slate-200 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Comparison Grid */}
            <div className="flex-1 overflow-x-auto p-6">
              <div className="min-w-[650px] grid grid-cols-4 divide-x divide-slate-800/80">
                {/* Specs list column */}
                <div className="pr-4 space-y-6 text-xs font-mono uppercase tracking-widest text-slate-500 font-bold self-start pt-16">
                  <div>Factory Rating</div>
                  <div className="pt-2">Faceted Category</div>
                  <div className="pt-3">MOQ Limit</div>
                  <div className="pt-3">Price Range</div>
                  <div className="pt-3">Delivery (OTD)</div>
                  <div className="pt-3">Quality Score</div>
                  <div className="pt-4">Nearest Port</div>
                  <div className="pt-4">Certifications</div>
                  <div className="pt-4">Sourcing Manager</div>
                  <div className="pt-6">Risk Profile</div>
                </div>

                {/* Selected suppliers columns */}
                {compareList.map(sup => (
                  <div key={sup.id} className="px-4 space-y-6 text-xs text-left">
                    {/* Header profile */}
                    <div className="h-10 text-left flex flex-col justify-end">
                      <h4 className="font-extrabold text-white truncate">{sup.companyName}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        <CountryFlag country={sup.countryOfRegistration || sup.country || 'China'} />
                        <StatusBadge status={sup.status} />
                      </div>
                    </div>

                    {/* Specs items */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} size={11} className={idx < (sup.rating || 4) ? 'text-amber-400 fill-amber-400' : 'text-slate-800'} />
                      ))}
                    </div>

                    <div className="truncate text-slate-300 font-semibold">{sup.productCategories?.join(', ') || 'N/A'}</div>
                    <div className="font-mono text-slate-300 font-bold">{(sup.moq || 100).toLocaleString()} units</div>
                    <div className="text-emerald-400 font-bold">{sup.priceRange || '$0.05 - $0.20 / unit'}</div>
                    
                    {/* OTD progress line */}
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-white">{sup.onTimeDeliveryPct}%</span>
                      <span className="text-[10px] text-slate-500">On-Time</span>
                    </div>

                    {/* Quality rating */}
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-emerald-400">{sup.qualityScore}%</span>
                      <span className="text-[10px] text-slate-500">Audit Score</span>
                    </div>

                    <div className="text-slate-300 font-bold">{sup.nearestPort || 'N/A'}</div>
                    
                    <div className="flex flex-wrap gap-1">
                      {sup.certifications?.map((c: string) => (
                        <span key={c} className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                          {c}
                        </span>
                      )) || 'N/A'}
                    </div>

                    <div className="text-slate-400">{sup.assignedManager}</div>

                    <div className="p-2.5 bg-rose-500/5 border border-rose-500/10 text-rose-400 rounded-lg text-[11px] leading-relaxed flex items-start gap-1.5">
                      <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                      <span>{sup.redFlags || 'None flagged during current evaluation cycle.'}</span>
                    </div>
                  </div>
                ))}

                {/* Empty column slots to keep layout stable */}
                {Array.from({ length: 3 - compareList.length }).map((_, idx) => (
                  <div key={idx} className="px-4 flex flex-col items-center justify-center text-center text-slate-600 font-mono py-16">
                    <Scale size={20} className="mb-2 opacity-30" />
                    <p className="text-[10px]">Select another supplier to compare</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/40">
              <button
                onClick={() => setCompareIds([])}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
              >
                Clear Selections
              </button>
              <button
                onClick={() => setShowCompareDialog(false)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer"
              >
                Close Evaluator
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating compare indicator bar */}
      {compareIds.length > 0 && !showCompareDialog && (
        <div className="fixed bottom-6 right-6 z-40 bg-blue-600 hover:bg-blue-500 border border-blue-500/20 text-white rounded-2xl py-3 px-5 flex items-center gap-4 shadow-2xl transition-all animate-bounce">
          <div className="flex items-center gap-2">
            <Scale size={16} />
            <span className="text-xs font-bold font-sans">Compare Factories ({compareIds.length}/3 selected)</span>
          </div>
          <div className="flex items-center gap-2 border-l border-white/20 pl-3">
            <button
              onClick={() => setShowCompareDialog(true)}
              className="text-xs font-extrabold uppercase tracking-widest text-white hover:underline cursor-pointer"
            >
              Evaluate
            </button>
            <button
              onClick={() => setCompareIds([])}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

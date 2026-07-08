import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  User,
  Plus, 
  Mail, 
  Trash2, 
  Eye, 
  Edit2, 
  PlusCircle, 
  Search, 
  Filter,
  TrendingUp,
  AlertCircle,
  FileCheck2,
  Bookmark,
  Calendar
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, onSnapshot, doc, deleteDoc, updateDoc, addDoc } from 'firebase/firestore';
import DataTable, { Column } from '@/components/admin/DataTable';
import StatusBadge from '@/components/admin/StatusBadge';
import CountryFlag from '@/components/admin/CountryFlag';
import CSVExporter from '@/components/admin/CSVExporter';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import BuyerModal from '@/components/admin/buyers/BuyerModal';

const PRE_SEEDED_BUYERS = [
  { id: 'b1', companyName: 'Nordic Metalworks Ltd', legalName: 'Nordic Metalworks AB', registrationNumber: 'SE5561234567', yearEstablished: 1998, website: 'https://nordicmetal.se', industry: 'Industrial Machinery', employeeCount: 150, annualRevenue: '$20M+', status: 'VIP', contactPerson: 'John Peterson', jobTitle: 'Sourcing Director', email: 'j.peterson@nordicmetal.se', phone: '+46 8 123 4567', officeAddress: 'Kungsgatan 12, Stockholm, Sweden', billingAddress: 'Kungsgatan 12, Stockholm, Sweden', productsInterested: ['Fasteners', 'Castings', 'Machined Molds'], preferredShippingTerms: ['FOB'], preferredPaymentTerms: ['Net 30'], targetMarkets: ['Europe'], buyingFrequency: 'Monthly', rating: 5, createdAt: '2026-07-01T10:00:00Z', notes: [], documents: [] },
  { id: 'b2', companyName: 'Tokyo Precision Devices', legalName: 'Tokyo Precision KK', registrationNumber: 'JP100012345', yearEstablished: 2005, website: 'https://tokyodevices.jp', industry: 'Consumer Electronics', employeeCount: 300, annualRevenue: '$20M+', status: 'Active', contactPerson: 'Akiro Sato', jobTitle: 'Chief Procurement Officer', email: 'sato@tokyodevices.jp', phone: '+81 3 5555 1234', officeAddress: 'Chiyoda-ku, Tokyo, Japan', billingAddress: 'Chiyoda-ku, Tokyo, Japan', productsInterested: ['LED Arrays', 'Microcontrollers'], preferredShippingTerms: ['CIF'], preferredPaymentTerms: ['L/C'], targetMarkets: ['Asia', 'North America'], buyingFrequency: 'Quarterly', rating: 4, createdAt: '2026-07-02T14:30:00Z', notes: [], documents: [] },
  { id: 'b3', companyName: 'Stuttgart Automation', legalName: 'Stuttgart Automation GmbH', registrationNumber: 'DE812345678', yearEstablished: 2011, website: 'https://stuttgart-auto.de', industry: 'Automotive Sourcing', employeeCount: 80, annualRevenue: '$5M - $20M', status: 'New', contactPerson: 'Sven Gruen', jobTitle: 'Lead Trade Coordinator', email: 's.gruen@stuttgart-auto.de', phone: '+49 711 987654', officeAddress: 'Stuttgart, Germany', billingAddress: 'Stuttgart, Germany', productsInterested: ['Pneumatic Valves', 'Carbon Steel Cargo'], preferredShippingTerms: ['EXW'], preferredPaymentTerms: ['T/T'], targetMarkets: ['Europe', 'South America'], buyingFrequency: 'Quarterly', rating: 3, createdAt: '2026-07-03T11:15:00Z', notes: [], documents: [] },
  { id: 'b4', companyName: 'Johannesburg Solar Systems', legalName: 'Johannesburg Solar Pty Ltd', registrationNumber: 'ZA2015/123456/07', yearEstablished: 2015, website: 'https://joburgsolar.co.za', industry: 'Renewable Energy', employeeCount: 45, annualRevenue: '$1M - $5M', status: 'Inactive', contactPerson: 'Thabo Mbeki', jobTitle: 'Operations Head', email: 't.mbeki@joburgsolar.co.za', phone: '+27 11 444 5555', officeAddress: 'Sandton, Johannesburg, South Africa', billingAddress: 'Sandton, Johannesburg, South Africa', productsInterested: ['Solar Mounting Racks', 'Copper Cables'], preferredShippingTerms: ['FOB'], preferredPaymentTerms: ['Net 60'], targetMarkets: ['Africa'], buyingFrequency: 'One-Off Sourcing', rating: 2, createdAt: '2026-05-15T09:00:00Z', notes: [], documents: [] }
];

interface BuyersPageProps {
  onNavigateToDetail?: (id: string) => void;
}

export default function BuyersPage({ onNavigateToDetail }: BuyersPageProps) {
  const [buyers, setBuyers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBuyerForEdit, setSelectedBuyerForEdit] = useState<any | null>(null);

  // Filters state
  const [statusFilter, setStatusFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [selectedInterest, setSelectedInterest] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Delete Confirmation
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);

  // Fetch / Sync real-time
  useEffect(() => {
    setLoading(true);
    const unsub = onSnapshot(collection(db, 'buyers'), (snap) => {
      const list: any[] = [];
      snap.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      
      // If Firestore is empty, we pre-seed it or show pre-seeded
      if (list.length > 0) {
        setBuyers(list);
      } else {
        setBuyers(PRE_SEEDED_BUYERS);
      }
      setLoading(false);
    }, (err) => {
      console.warn("Error listening to buyers collection:", err);
      setBuyers(PRE_SEEDED_BUYERS);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Stats Counters
  const statsSummary = useMemo(() => {
    const total = buyers.length;
    const active = buyers.filter(b => b.status === 'Active' || b.status === 'VIP').length;
    const vip = buyers.filter(b => b.status === 'VIP').length;
    
    // Calculate new this month (July 2026 based on current date)
    const newThisMonth = buyers.filter(b => {
      if (!b.createdAt) return false;
      const date = new Date(b.createdAt);
      return date.getFullYear() === 2026 && date.getMonth() === 6; // index 6 is July
    }).length;

    return { total, active, newThisMonth, vip };
  }, [buyers]);

  // Extract unique countries and product interests for dropdown filters
  const uniqueCountries = useMemo(() => {
    const countries = buyers.map(b => b.country || b.billingAddress?.split(',').pop()?.trim() || 'Sweden');
    return Array.from(new Set(countries)).filter(Boolean);
  }, [buyers]);

  const uniqueInterests = useMemo(() => {
    const allInts: string[] = [];
    buyers.forEach(b => {
      const interests = b.productsInterested || b.products || [];
      allInts.push(...interests);
    });
    return Array.from(new Set(allInts)).filter(Boolean);
  }, [buyers]);

  // Filtered Buyers Array passed to Table
  const filteredBuyers = useMemo(() => {
    return buyers.filter(b => {
      // 1. Status Filter
      if (statusFilter && b.status !== statusFilter) return false;

      // 2. Country Filter
      const bCountry = b.country || b.billingAddress?.split(',').pop()?.trim() || 'Sweden';
      if (countryFilter && bCountry.toLowerCase() !== countryFilter.toLowerCase()) return false;

      // 3. Product Interest Filter
      const bInterests = b.productsInterested || b.products || [];
      if (selectedInterest && !bInterests.some((p: string) => p.toLowerCase().includes(selectedInterest.toLowerCase()))) {
        return false;
      }

      // 4. Date Range Filter
      if (b.createdAt) {
        const createDate = new Date(b.createdAt);
        if (startDate && createDate < new Date(startDate)) return false;
        if (endDate && createDate > new Date(endDate + 'T23:59:59')) return false;
      }

      return true;
    });
  }, [buyers, statusFilter, countryFilter, selectedInterest, startDate, endDate]);

  const handleOpenAddModal = () => {
    setSelectedBuyerForEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (buyer: any) => {
    setSelectedBuyerForEdit(buyer);
    setIsModalOpen(true);
  };

  const triggerDelete = (id: string) => {
    setIdToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteBuyer = async () => {
    if (!idToDelete) return;

    try {
      if (!idToDelete.startsWith('b')) {
        await deleteDoc(doc(db, 'buyers', idToDelete));
      } else {
        // mock removal
        setBuyers(prev => prev.filter(b => b.id !== idToDelete));
      }
      setSelectedIds(prev => prev.filter(id => id !== idToDelete));
      setDeleteConfirmOpen(false);
      setIdToDelete(null);
    } catch (err) {
      console.error(err);
      setDeleteConfirmOpen(false);
    }
  };

  // CSV Headers Definition
  const csvHeaders = [
    { label: 'Company Name', key: 'companyName' },
    { label: 'Contact Person', key: 'contactPerson' },
    { label: 'Email', key: 'email' },
    { label: 'Phone', key: 'phone' },
    { label: 'Status', key: 'status' },
    { label: 'Industry', key: 'industry' },
    { label: 'Buying Frequency', key: 'buyingFrequency' }
  ];

  // Column Configuration for DataTable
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
          {row.companyName || row.company}
        </button>
      )
    },
    {
      header: 'Contact Person',
      key: 'contactPerson',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 font-sans">
          <User size={12} className="text-slate-500" />
          <span>{row.contactPerson || row.name}</span>
        </div>
      )
    },
    {
      header: 'Country',
      key: 'country',
      sortable: true,
      render: (row) => <CountryFlag country={row.country || row.billingAddress?.split(',').pop()?.trim() || 'Sweden'} />
    },
    {
      header: 'Email',
      key: 'email',
      sortable: true,
      render: (row) => <span className="font-mono text-[11px] text-slate-400">{row.email}</span>
    },
    {
      header: 'Product Interests',
      key: 'productsInterested',
      render: (row) => {
        const list = row.productsInterested || row.products || [];
        return (
          <div className="flex flex-wrap gap-1 max-w-[180px]">
            {list.slice(0, 3).map((item: string) => (
              <span key={item} className="px-1.5 py-0.5 rounded-md bg-slate-950 text-slate-400 border border-slate-800 text-[9px] font-mono font-medium">
                {item}
              </span>
            ))}
            {list.length > 3 && (
              <span className="text-[9px] font-mono font-bold text-slate-500">+{list.length - 3}</span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Status',
      key: 'status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Last Modified',
      key: 'updatedAt',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-[10px] text-slate-500">
          {row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : 'N/A'}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => onNavigateToDetail && onNavigateToDetail(row.id)}
            title="View Detail"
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
          <a
            href={`mailto:${row.email}?subject=TopZero Sourcing Partnership Inquiry`}
            title="Email"
            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <Mail size={12} />
          </a>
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
    <div className="space-y-6 text-left w-full">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Users className="text-blue-500" size={24} />
            <span>Buyer Database</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Global catalog of corporate buyers, sourcing agents, and enterprise contract records.
          </p>
        </div>

        <div className="flex gap-3">
          <CSVExporter data={filteredBuyers} filename="buyers-database.csv" headers={csvHeaders} />
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Buyer</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Sourced Buyers', count: statsSummary.total, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Active Partnerships', count: statsSummary.active, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
          { label: 'New Registrations (Mo)', count: statsSummary.newThisMonth, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'VIP Corporate Tier', count: statsSummary.vip, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' }
        ].map((stat, idx) => (
          <div key={idx} className={`p-4 border rounded-2xl ${stat.bg} shadow-lg space-y-1 text-left`}>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{stat.label}</p>
            <h3 className={`text-xl font-extrabold font-mono ${stat.color}`}>{stat.count}</h3>
          </div>
        ))}
      </div>

      {/* Filter and Query Options */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
          <Filter size={13} />
          <span>Faceted Search &amp; Filter Filters</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Status filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Buyer Status</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Active">Active</option>
              <option value="VIP">VIP</option>
              <option value="Inactive">Inactive</option>
              <option value="Blacklisted">Blacklisted</option>
            </select>
          </div>

          {/* Country filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Region / Country</label>
            <select
              value={countryFilter}
              onChange={e => setCountryFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">All Regions</option>
              {uniqueCountries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Interest filter */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500">Core Category Interest</label>
            <select
              value={selectedInterest}
              onChange={e => setSelectedInterest(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-xl text-slate-300 outline-none"
            >
              <option value="">All Interests</option>
              {uniqueInterests.map(i => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500 flex items-center gap-1">
              <Calendar size={10} />
              <span>Registered Since</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-1.5 px-3 rounded-xl text-slate-300 outline-none"
            />
          </div>

          {/* End Date */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase text-slate-500 flex items-center gap-1">
              <Calendar size={10} />
              <span>Registered Before</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs py-1.5 px-3 rounded-xl text-slate-300 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Data Registry Table */}
      <div className="w-full">
        <DataTable
          id="buyers-main-data-table"
          data={filteredBuyers}
          columns={columns}
          loading={loading}
          searchPlaceholder="Search by name, company, email, country, products..."
          searchFields={['companyName', 'contactPerson', 'email', 'industry']}
          getRowId={(row) => row.id}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
        />
      </div>

      {/* Modals & Dialogs */}
      <BuyerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        buyer={selectedBuyerForEdit}
        onSaveSuccess={() => {
          setIsModalOpen(false);
          setSelectedIds([]);
        }}
      />

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Revoke Corporate Buyer Record"
        message="Are you sure you want to delete this buyer record from the TopZero sourcing directory? All archived communications, PO records, and NDAs will be lost permanently."
        confirmText="Confirm Delete"
        cancelText="Keep Record"
        onConfirm={confirmDeleteBuyer}
        onCancel={() => setDeleteConfirmOpen(false)}
      />

    </div>
  );
}

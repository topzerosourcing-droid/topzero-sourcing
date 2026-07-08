import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Plus, Trash2, ShieldCheck, Factory, Award, Landmark } from 'lucide-react';
import { db } from '@/src/lib/firebase';
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore';
import FileUploader from '../FileUploader';

const supplierSchema = z.object({
  companyName: z.string().min(2, 'Company Name must be at least 2 characters'),
  companyType: z.enum(['Manufacturer', 'Wholesaler', 'Agent']),
  countryOfRegistration: z.string().min(2, 'Country of Registration is required'),
  cityState: z.string().min(2, 'City/State is required'),
  mainProducts: z.string().min(2, 'Main Products list is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number is required'),
  website: z.string().url('Invalid URL').or(z.string().length(0)).optional(),
  officeAddress: z.string().optional(),
  status: z.enum(['Pending', 'Approved', 'Rejected', 'Verified']),
  assignedManager: z.string().min(1, 'Assigned Manager is required'),
  moq: z.coerce.number().min(1, 'MOQ must be at least 1 unit'),
  productionCapacity: z.string().optional(),
  samplePolicy: z.string().optional(),
  priceRange: z.string().optional(),
  nearestPort: z.string().optional(),
  onTimeDeliveryPct: z.coerce.number().min(0).max(100).optional(),
  qualityScore: z.coerce.number().min(0).max(100).optional(),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplier?: any; // If provided, we are in Edit Mode
  onSaveSuccess: () => void;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  isOpen,
  onClose,
  supplier,
  onSaveSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'capabilities' | 'compliance' | 'trade'>('general');
  const [productCategories, setProductCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [certifications, setCertifications] = useState<string[]>([]);
  const [newCert, setNewCert] = useState('');
  const [languagesSpoken, setLanguagesSpoken] = useState<string[]>(['English', 'Chinese']);
  const [newLanguage, setNewLanguage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(supplierSchema) as any,
    defaultValues: {
      companyName: '',
      companyType: 'Manufacturer',
      countryOfRegistration: 'China',
      cityState: 'Zhejiang',
      mainProducts: '',
      email: '',
      phone: '',
      website: '',
      officeAddress: '',
      status: 'Pending',
      assignedManager: 'Michael Chang',
      moq: 100,
      productionCapacity: '150,000 units/month',
      samplePolicy: 'Paid samples, refundable on main order',
      priceRange: '$1.50 - $4.00 per unit',
      nearestPort: 'Ningbo Port',
      onTimeDeliveryPct: 98,
      qualityScore: 97,
    }
  });

  // Prepopulate form when in Edit Mode
  useEffect(() => {
    if (supplier) {
      reset({
        companyName: supplier.companyName || '',
        companyType: supplier.companyType || 'Manufacturer',
        countryOfRegistration: supplier.countryOfRegistration || supplier.country || 'China',
        cityState: supplier.cityState || 'Zhejiang',
        mainProducts: supplier.mainProducts || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        website: supplier.website || '',
        officeAddress: supplier.officeAddress || '',
        status: supplier.status || 'Pending',
        assignedManager: supplier.assignedManager || 'Michael Chang',
        moq: supplier.moq || 100,
        productionCapacity: supplier.productionCapacity || '150,000 units/month',
        samplePolicy: supplier.samplePolicy || 'Paid samples, refundable on main order',
        priceRange: supplier.priceRange || '$1.50 - $4.00 per unit',
        nearestPort: supplier.nearestPort || 'Ningbo Port',
        onTimeDeliveryPct: supplier.onTimeDeliveryPct || 98,
        qualityScore: supplier.qualityScore || 97,
      });
      setProductCategories(supplier.productCategories || []);
      setCertifications(supplier.certifications || []);
      setLanguagesSpoken(supplier.languagesSpoken || ['English', 'Chinese']);
    } else {
      reset();
      setProductCategories([]);
      setCertifications([]);
      setLanguagesSpoken(['English', 'Chinese']);
    }
  }, [supplier, reset, isOpen]);

  if (!isOpen) return null;

  const handleAddCategory = () => {
    if (newCategory.trim() && !productCategories.includes(newCategory.trim())) {
      setProductCategories([...productCategories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setProductCategories(productCategories.filter(c => c !== cat));
  };

  const handleAddCert = () => {
    if (newCert.trim() && !certifications.includes(newCert.trim())) {
      setCertifications([...certifications, newCert.trim()]);
      setNewCert('');
    }
  };

  const handleRemoveCert = (cert: string) => {
    setCertifications(certifications.filter(c => c !== cert));
  };

  const handleAddLanguage = () => {
    if (newLanguage.trim() && !languagesSpoken.includes(newLanguage.trim())) {
      setLanguagesSpoken([...languagesSpoken, newLanguage.trim()]);
      setNewLanguage('');
    }
  };

  const handleRemoveLanguage = (lang: string) => {
    setLanguagesSpoken(languagesSpoken.filter(l => l !== lang));
  };

  const onSubmit = async (data: any) => {
    setIsSaving(true);
    setError(null);

    const supplierData = {
      ...data,
      productCategories,
      certifications,
      languagesSpoken,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (supplier && supplier.id && !supplier.id.startsWith('s')) {
        // Real firestore update
        await updateDoc(doc(db, 'suppliers', supplier.id), supplierData);
      } else {
        // Real firestore create
        await addDoc(collection(db, 'suppliers'), {
          ...supplierData,
          createdAt: new Date().toISOString(),
          rating: 4,
          isFavorite: false
        });
      }
      setIsSaving(false);
      onSaveSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to persist supplier record to database.');
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm" />

      {/* Dialog Frame */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl flex flex-col max-h-[85vh] relative shadow-2xl z-10 text-left">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Factory className="text-blue-500" size={18} />
              <span>{supplier ? `Modify Supplier: ${supplier.companyName}` : 'Add Sourcing Factory Partner'}</span>
            </h3>
            <p className="text-[10px] text-slate-400">Onboard verified manufacturing assets, capacity records, and trade agreements.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-800/80 px-4 bg-slate-950/20">
          {(['general', 'capabilities', 'compliance', 'trade'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-[10px] font-mono uppercase tracking-widest border-b-2 font-bold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Company Name *</label>
                <input
                  type="text"
                  {...register('companyName')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none focus:border-blue-500"
                />
                {errors.companyName && <p className="text-[10px] text-rose-500">{errors.companyName.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Company Classification *</label>
                <select
                  {...register('companyType')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="Manufacturer">Manufacturer (Factory)</option>
                  <option value="Wholesaler">Wholesaler (Distributor)</option>
                  <option value="Agent">Agent (Trading House)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Country of Registration *</label>
                <input
                  type="text"
                  {...register('countryOfRegistration')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.countryOfRegistration && <p className="text-[10px] text-rose-500">{errors.countryOfRegistration.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">City / State Province *</label>
                <input
                  type="text"
                  {...register('cityState')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.cityState && <p className="text-[10px] text-rose-500">{errors.cityState.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Email Address *</label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.email && <p className="text-[10px] text-rose-500">{errors.email.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Phone Number *</label>
                <input
                  type="text"
                  {...register('phone')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.phone && <p className="text-[10px] text-rose-500">{errors.phone.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Assigned Sourcing Manager *</label>
                <input
                  type="text"
                  {...register('assignedManager')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.assignedManager && <p className="text-[10px] text-rose-500">{errors.assignedManager.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Verification Status</label>
                <select
                  {...register('status')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="Pending">Pending Audit</option>
                  <option value="Approved">Approved</option>
                  <option value="Verified">Verified Supplier</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          )}

          {/* Capabilities Tab */}
          {activeTab === 'capabilities' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Main Products Catalog *</label>
                <input
                  type="text"
                  {...register('mainProducts')}
                  placeholder="E.g., High-tensile fasteners, Carbon plates, Thread rods"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.mainProducts && <p className="text-[10px] text-rose-500">{errors.mainProducts.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Factory Minimum Order (MOQ) *</label>
                  <input
                    type="number"
                    {...register('moq')}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                  {errors.moq && <p className="text-[10px] text-rose-500">{errors.moq.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Monthly Production Capacity</label>
                  <input
                    type="text"
                    {...register('productionCapacity')}
                    placeholder="E.g., 150,000 units/month"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Sample Policy &amp; Lead Times</label>
                  <input
                    type="text"
                    {...register('samplePolicy')}
                    placeholder="E.g., Free sample available, freight collect"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Standard Price Range (USD)</label>
                  <input
                    type="text"
                    {...register('priceRange')}
                    placeholder="E.g., $1.50 - $4.00 per unit"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>
              </div>

              {/* Product Categories Tags */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block">Faceted Categories tags</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    placeholder="E.g., Fasteners, Solar Panels, Castings"
                    className="flex-1 bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {productCategories.map(cat => (
                    <span key={cat} className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 border border-blue-500/25 py-1 px-2 rounded-lg text-[10px] font-bold">
                      <span>{cat}</span>
                      <button type="button" onClick={() => handleRemoveCategory(cat)} className="hover:text-rose-400 transition-colors">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Compliance Tab */}
          {activeTab === 'compliance' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">On-Time Delivery Performance %</label>
                  <input
                    type="number"
                    {...register('onTimeDeliveryPct')}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Quality Score Rating %</label>
                  <input
                    type="number"
                    {...register('qualityScore')}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>
              </div>

              {/* Certifications Tags */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block">Factory Certifications (e.g. ISO 9001, CE)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCert}
                    onChange={e => setNewCert(e.target.value)}
                    placeholder="E.g., ISO 9001, BSCI, CE, RoHS"
                    className="flex-1 bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCert}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                  >
                    Register
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {certifications.map(cert => (
                    <span key={cert} className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/25 py-1 px-2.5 rounded-lg text-[10px] font-bold">
                      <Award size={10} />
                      <span>{cert}</span>
                      <button type="button" onClick={() => handleRemoveCert(cert)} className="hover:text-rose-400 transition-colors">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Trade Tab */}
          {activeTab === 'trade' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Nearest Loading Port</label>
                  <input
                    type="text"
                    {...register('nearestPort')}
                    placeholder="E.g., Shanghai Port, Ningbo Port"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Corporate Website</label>
                  <input
                    type="text"
                    {...register('website')}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                </div>
              </div>

              {/* Trade Languages */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block">Export Communication Languages</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newLanguage}
                    onChange={e => setNewLanguage(e.target.value)}
                    placeholder="E.g., English, Mandarin, Spanish"
                    className="flex-1 bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddLanguage}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {languagesSpoken.map(lang => (
                    <span key={lang} className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-300 border border-slate-700 py-1 px-2.5 rounded-lg text-[10px] font-bold">
                      <span>{lang}</span>
                      <button type="button" onClick={() => handleRemoveLanguage(lang)} className="hover:text-rose-400 transition-colors">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 md:col-span-2 pt-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Office Headquarters / Warehouse Address</label>
                <textarea
                  {...register('officeAddress')}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
            </div>
          )}

        </form>

        {/* Footer actions */}
        <div className="p-5 border-t border-slate-800 flex justify-between items-center bg-slate-950/40">
          <div>
            {error && <span className="text-[11px] font-mono text-rose-400">{error}</span>}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Confirm Supplier'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierModal;

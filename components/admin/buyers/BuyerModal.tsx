import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Upload, Plus, Trash2, Calendar, FileText, User } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import FileUploader from '../FileUploader';

const buyerSchema = z.object({
  companyName: z.string().min(2, 'Company Name must be at least 2 characters'),
  legalName: z.string().optional(),
  registrationNumber: z.string().optional(),
  yearEstablished: z.coerce.number().min(1800).max(new Date().getFullYear()).optional(),
  website: z.string().url('Invalid URL').or(z.string().length(0)).optional(),
  industry: z.string().min(1, 'Industry is required'),
  employeeCount: z.coerce.number().optional(),
  annualRevenue: z.string().optional(),
  status: z.enum(['Active', 'Inactive', 'New', 'VIP', 'Blacklisted']),
  
  contactPerson: z.string().min(2, 'Contact Person must be at least 2 characters'),
  jobTitle: z.string().optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number is required'),
  whatsApp: z.string().optional(),
  weChat: z.string().optional(),
  linkedIn: z.string().optional(),
  officeAddress: z.string().optional(),
  billingAddress: z.string().optional(),
  
  buyingFrequency: z.string().optional(),
});

type BuyerFormData = z.infer<typeof buyerSchema>;

interface BuyerModalProps {
  isOpen: boolean;
  onClose: () => void;
  buyer?: any; // If provided, we are in Edit Mode
  onSaveSuccess: () => void;
}

export const BuyerModal: React.FC<BuyerModalProps> = ({
  isOpen,
  onClose,
  buyer,
  onSaveSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'contact' | 'interests' | 'documents' | 'notes'>('general');
  const [productsInterested, setProductsInterested] = useState<string[]>([]);
  const [newProduct, setNewProduct] = useState('');
  const [documents, setDocuments] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(buyerSchema) as any,
    defaultValues: {
      companyName: '',
      legalName: '',
      registrationNumber: '',
      yearEstablished: 2020,
      website: '',
      industry: 'Manufacturing',
      employeeCount: 50,
      annualRevenue: '$1M - $5M',
      status: 'New',
      contactPerson: '',
      jobTitle: '',
      email: '',
      phone: '',
      whatsApp: '',
      weChat: '',
      linkedIn: '',
      officeAddress: '',
      billingAddress: '',
      buyingFrequency: 'Quarterly',
    }
  });

  // Prepopulate on edit mode
  useEffect(() => {
    if (buyer) {
      reset({
        companyName: buyer.companyName || buyer.company || '',
        legalName: buyer.legalName || '',
        registrationNumber: buyer.registrationNumber || '',
        yearEstablished: buyer.yearEstablished || 2020,
        website: buyer.website || '',
        industry: buyer.industry || 'Manufacturing',
        employeeCount: buyer.employeeCount || 50,
        annualRevenue: buyer.annualRevenue || '$1M - $5M',
        status: buyer.status || 'New',
        contactPerson: buyer.contactPerson || buyer.name || '',
        jobTitle: buyer.jobTitle || '',
        email: buyer.email || '',
        phone: buyer.phone || '',
        whatsApp: buyer.whatsApp || '',
        weChat: buyer.weChat || '',
        linkedIn: buyer.linkedIn || '',
        officeAddress: buyer.officeAddress || '',
        billingAddress: buyer.billingAddress || '',
        buyingFrequency: buyer.buyingFrequency || 'Quarterly',
      });
      setProductsInterested(buyer.productsInterested || buyer.products || []);
      setDocuments(buyer.documents || []);
      setNotes(buyer.notes || []);
    } else {
      reset();
      setProductsInterested([]);
      setDocuments([]);
      setNotes([]);
    }
  }, [buyer, reset, isOpen]);

  if (!isOpen) return null;

  const handleAddProduct = () => {
    if (newProduct.trim() && !productsInterested.includes(newProduct.trim())) {
      setProductsInterested([...productsInterested, newProduct.trim()]);
      setNewProduct('');
    }
  };

  const handleRemoveProduct = (prod: string) => {
    setProductsInterested(productsInterested.filter(p => p !== prod));
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const noteItem = {
        id: 'n-' + Math.random().toString(36).substr(2, 9),
        content: newNote.trim(),
        author: 'Admin Coordinator',
        createdAt: new Date().toISOString()
      };
      setNotes([noteItem, ...notes]);
      setNewNote('');
    }
  };

  const handleRemoveNote = (noteId: string) => {
    setNotes(notes.filter(n => n.id !== noteId));
  };

  const handleDocumentUploaded = (file: any) => {
    const docItem = {
      id: 'd-' + Math.random().toString(36).substr(2, 9),
      name: file.name,
      url: file.url,
      size: file.size,
      type: file.type,
      category: 'Contract',
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Admin Coordinator'
    };
    setDocuments([...documents, docItem]);
  };

  const handleRemoveDocument = (docId: string) => {
    setDocuments(documents.filter(d => d.id !== docId));
  };

  const onSubmit = async (data: any) => {
    setIsSaving(true);
    setError(null);

    const buyerData = {
      ...data,
      productsInterested,
      documents,
      notes,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (buyer && buyer.id && !buyer.id.startsWith('b')) {
        // Real firestore update
        await updateDoc(doc(db, 'buyers', buyer.id), buyerData);
      } else {
        // Real firestore create or custom list update
        await addDoc(collection(db, 'buyers'), {
          ...buyerData,
          createdAt: new Date().toISOString(),
          rating: 4
        });
      }
      setIsSaving(false);
      onSaveSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Failed to persist buyer record to database.');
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
            <h3 className="text-sm font-extrabold text-white">
              {buyer ? `Modify Profile: ${buyer.company || buyer.companyName}` : 'Add New Sourcing Buyer'}
            </h3>
            <p className="text-[10px] text-slate-400">Fill in corporate profile details, target categories, and compliance documents.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-800/80 px-4 bg-slate-950/20">
          {(['general', 'contact', 'interests', 'documents', 'notes'] as const).map(tab => (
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
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Legal Name</label>
                <input
                  type="text"
                  {...register('legalName')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Registration Number</label>
                <input
                  type="text"
                  {...register('registrationNumber')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Year Established</label>
                <input
                  type="number"
                  {...register('yearEstablished')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Website URL</label>
                <input
                  type="text"
                  {...register('website')}
                  placeholder="https://example.com"
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.website && <p className="text-[10px] text-rose-500">{errors.website.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Industry Sector *</label>
                <input
                  type="text"
                  {...register('industry')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Employee Count</label>
                <input
                  type="number"
                  {...register('employeeCount')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Annual Revenue Range</label>
                <select
                  {...register('annualRevenue')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="<$1M">&lt; $1M</option>
                  <option value="$1M - $5M">$1M - $5M</option>
                  <option value="$5M - $20M">$5M - $20M</option>
                  <option value="$20M+">$20M+</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Portal Status</label>
                <select
                  {...register('status')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                >
                  <option value="New">New</option>
                  <option value="Active">Active</option>
                  <option value="VIP">VIP</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Blacklisted">Blacklisted</option>
                </select>
              </div>
            </div>
          )}

          {/* Contact Tab */}
          {activeTab === 'contact' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Contact Person *</label>
                <input
                  type="text"
                  {...register('contactPerson')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                {errors.contactPerson && <p className="text-[10px] text-rose-500">{errors.contactPerson.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Job Title</label>
                <input
                  type="text"
                  {...register('jobTitle')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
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
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">WhatsApp Contact</label>
                <input
                  type="text"
                  {...register('whatsApp')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">WeChat ID</label>
                <input
                  type="text"
                  {...register('weChat')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">LinkedIn Profile</label>
                <input
                  type="text"
                  {...register('linkedIn')}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Office Headquarters Address</label>
                <textarea
                  {...register('officeAddress')}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Billing Address</label>
                <textarea
                  {...register('billingAddress')}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
              </div>
            </div>
          )}

          {/* Interests Tab */}
          {activeTab === 'interests' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block">Products Interested (Multi-select)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newProduct}
                    onChange={e => setNewProduct(e.target.value)}
                    placeholder="E.g., Sesame Seeds, Fasteners..."
                    className="flex-1 bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddProduct}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {productsInterested.length === 0 ? (
                    <span className="text-[10px] text-slate-500 font-mono">No products listed.</span>
                  ) : (
                    productsInterested.map(prod => (
                      <span key={prod} className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 border border-blue-500/25 py-1 px-2 rounded-lg text-[10px] font-bold">
                        <span>{prod}</span>
                        <button type="button" onClick={() => handleRemoveProduct(prod)} className="hover:text-rose-400 transition-colors">
                          <X size={10} />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">Buying Frequency</label>
                  <select
                    {...register('buyingFrequency')}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                  >
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Annually">Annually</option>
                    <option value="One-Off">One-Off Sourcing</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block mb-2">Upload Files (Contracts, NDAs, POs)</label>
                <FileUploader onUploadComplete={handleDocumentUploaded} />
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Uploaded Documents ({documents.length})</h4>
                <div className="divide-y divide-slate-800 bg-slate-950/40 border border-slate-800 rounded-xl overflow-hidden">
                  {documents.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 text-[11px] font-mono">No files uploaded.</div>
                  ) : (
                    documents.map(docFile => (
                      <div key={docFile.id} className="p-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <FileText size={16} className="text-blue-400" />
                          <div>
                            <p className="font-bold text-slate-200">{docFile.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{docFile.size} • {docFile.category}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDocument(docFile.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block">Add Coordination Note</label>
                <textarea
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Record call summary, pricing notes, special requests..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-white outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all float-right cursor-pointer"
                >
                  Append Note
                </button>
              </div>

              <div className="space-y-3 pt-6 clear-both">
                <h4 className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Internal Notes Timeline</h4>
                <div className="space-y-2.5">
                  {notes.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 text-[11px] font-mono bg-slate-950/40 border border-slate-800 rounded-xl">No logs recorded.</div>
                  ) : (
                    notes.map(noteItem => (
                      <div key={noteItem.id} className="p-3.5 bg-slate-950/30 border border-slate-850 rounded-xl space-y-1.5 relative">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span className="font-bold text-slate-400">{noteItem.author}</span>
                          <span>{new Date(noteItem.createdAt).toLocaleDateString()} {new Date(noteItem.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{noteItem.content}</p>
                        <button
                          type="button"
                          onClick={() => handleRemoveNote(noteItem.id)}
                          className="absolute top-3 right-3 text-slate-600 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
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
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerModal;

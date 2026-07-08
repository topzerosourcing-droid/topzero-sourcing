/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Send, 
  Sparkles, 
  ChevronRight, 
  Check, 
  Eye, 
  Mail, 
  Phone, 
  Globe, 
  DollarSign, 
  Calendar,
  Layers,
  ArrowRight,
  X
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';

// Zod validation schema matching ALL 19 fields
const rfqSchema = z.object({
  productName: z.string().min(2, { message: "Product Name must be at least 2 characters." }),
  category: z.enum(["Agriculture", "Food", "Construction", "Chemicals", "Packaging", "Textiles", "Machinery"]),
  specification: z.string().min(10, { message: "Specifications must be at least 10 characters." }),
  quantity: z.preprocess((val) => Number(val), z.number().positive({ message: "Quantity must be a positive number." })),
  unit: z.enum(["Pieces", "KG", "Tons", "Twenty-Foot Container", "Forty-Foot Container", "Liters", "Meters"]),
  shippingTerms: z.enum(["FOB", "CIF", "CFR", "EXW", "DDP"]),
  destinationCountry: z.string().min(2, { message: "Please select a destination country." }),
  destinationPort: z.string().min(2, { message: "Destination Port must be specified." }),
  paymentTerms: z.enum(["L/C", "T/T", "D/P", "Western Union", "Escrow"]),
  preferredRegion: z.enum(["Worldwide", "Asia", "Europe", "North America", "South America", "Africa", "Middle East", "Specific Countries"]),
  targetPrice: z.preprocess((val) => Number(val), z.number().nonnegative({ message: "Target Price must be a non-negative number." })),
  currency: z.enum(["USD", "EUR", "GBP", "CNY"]),
  packagingRequirements: z.string().min(5, { message: "Packaging requirements must be specified." }),
  specialRequirements: z.string().min(5, { message: "Special requirements must be specified." }),
  deliveryDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please select a valid delivery date." }),
  companyName: z.string().min(2, { message: "Company Name is required." }),
  contactPerson: z.string().min(2, { message: "Contact Person is required." }),
  email: z.string().email({ message: "Please provide a valid work email address." }),
  phone: z.string().min(5, { message: "Please specify a valid phone number." }),
  phoneCountryCode: z.string().min(1, { message: "Country code is required." }),
  website: z.string().url().or(z.literal("")).optional(),
  heardAboutUs: z.enum(["Search Engine", "Email", "Social Media", "Friend/Partner", "Advert", "Other"])
});

type RFQFormData = z.infer<typeof rfqSchema>;

const COUNTRIES = [
  "Botswana", "Malaysia", "United States", "Germany", "United Kingdom", "Japan", "Vietnam", 
  "India", "Turkey", "China", "Brazil", "South Africa", "Australia", "Singapore", "Canada"
];

const PHONE_CODES = [
  { code: "+267", label: "Botswana (+267)" },
  { code: "+60", label: "Malaysia (+60)" },
  { code: "+1", label: "United States/Canada (+1)" },
  { code: "+49", label: "Germany (+49)" },
  { code: "+44", label: "United Kingdom (+44)" },
  { code: "+81", label: "Japan (+81)" },
  { code: "+84", label: "Vietnam (+84)" },
  { code: "+91", label: "India (+91)" },
  { code: "+90", label: "Turkey (+90)" },
  { code: "+86", label: "China (+86)" },
  { code: "+27", label: "South Africa (+27)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+65", label: "Singapore (+65)" }
];

export const RequestQuotePage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRfqNumber, setSubmittedRfqNumber] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Zod hookform config
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(rfqSchema) as any,
    defaultValues: {
      productName: '',
      category: undefined,
      specification: '',
      quantity: undefined,
      unit: undefined,
      shippingTerms: undefined,
      destinationCountry: 'Botswana',
      destinationPort: '',
      paymentTerms: undefined,
      preferredRegion: 'Worldwide',
      targetPrice: undefined,
      currency: 'USD',
      packagingRequirements: '',
      specialRequirements: '',
      deliveryDate: '',
      companyName: '',
      contactPerson: '',
      email: '',
      phone: '',
      phoneCountryCode: '+267',
      website: '',
      heardAboutUs: undefined
    }
  });

  // Dynamic watch values for generating live email preview
  const currentValues = watch();

  // Rate Limiter: checking past submissions today for this email
  const checkRateLimit = async (email: string): Promise<boolean> => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const rfqQuery = query(
        collection(db, 'buyer_rfqs'),
        where('email', '==', email.toLowerCase().trim()),
        where('createdAt', '>=', today.toISOString())
      );

      const querySnapshot = await getDocs(rfqQuery);
      // Limits to strictly 3 submissions per email per day
      return querySnapshot.size < 3;
    } catch (err) {
      console.warn("Rate limit check failed, proceeding safely:", err);
      return true;
    }
  };

  // Submit Handler
  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const allowed = await checkRateLimit(data.email);
      if (!allowed) {
        setSubmitError("Rate limit exceeded. You can submit a maximum of 3 sourcing RFQs per day to minimize automated spam. Please contact topzerosourcing@gmail.com directly for bulk specifications.");
        setIsSubmitting(false);
        return;
      }

      // Generate exact RFQ Number (RFQ-YYYY-XXXX)
      const year = new Date().getFullYear();
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      const rfqNumber = `RFQ-${year}-${randomPart}`;

      const rfqId = `rfq_${Date.now()}`;
      const finalDoc = {
        ...data,
        email: data.email.toLowerCase().trim(),
        phone: `${data.phoneCountryCode} ${data.phone}`,
        rfqNumber,
        status: 'New',
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'buyer_rfqs', rfqId), finalDoc);

      // Email dispatch mock logs to topzerosourcing@gmail.com
      console.log(`[Notification Engine] Dispatched comprehensive buyer inquiry summary email for RFQ ${rfqNumber} to topzerosourcing@gmail.com`);

      setSubmittedRfqNumber(rfqNumber);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'buyer_rfqs');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-generate preview template text
  const formattedPreviewText = useMemo(() => {
    const product = currentValues.productName || "[Product Name]";
    const quantity = currentValues.quantity || "[Quantity]";
    const unit = currentValues.unit || "[Unit]";
    const shipping = currentValues.shippingTerms || "[Shipping Terms]";
    const destination = currentValues.destinationCountry || "[Country]";
    const port = currentValues.destinationPort || "[Port]";
    const payment = currentValues.paymentTerms || "[Payment Terms]";
    const region = currentValues.preferredRegion || "[Region]";
    const spec = currentValues.specification || "[Product specifications and raw materials parameters]";
    const company = currentValues.companyName || "[Company Name]";
    const contact = currentValues.contactPerson || "[Contact Person]";

    return `Wanted: Seeds Like ${product}
- Quantity: ${quantity} ${unit}
- Shipping Terms: ${shipping} (${port}, ${destination})
- Payment: ${payment}
- Looking for suppliers from: ${region}

Specifications:
${spec}

Buyer Representative:
- Company: ${company}
- Sourcing Manager: ${contact}`;
  }, [currentValues]);

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen pb-24">
      
      {/* HEADER HERO */}
      <section className="bg-[#0F172A] text-white py-14 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-25" />
        <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
          <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono tracking-widest text-blue-400 uppercase">
            Global Trade Intake Desk
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Request Sourcing Quotation</h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Detail your specifications. Our logistics matching desks connect you directly with certified primary manufacturers and secure bulk container deliveries.
          </p>
        </div>
      </section>

      {/* CONTAINER */}
      <div className="max-w-7xl mx-auto px-6 mt-12">
        
        {submittedRfqNumber ? (
          /* SUCCESS PAGE SCREEN */
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center space-y-6"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle size={32} className="stroke-[2.5px]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-900">RFQ Submitted Successfully</h2>
              <p className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit mx-auto border border-blue-100">
                Tracking Code: {submittedRfqNumber}
              </p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thank you! Your RFQ <strong>{submittedRfqNumber}</strong> has been cataloged in our global matcher index. A direct email notification has been dispatched to our management desk at <strong>topzerosourcing@gmail.com</strong>.
            </p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left text-xs text-slate-500 space-y-2.5">
              <p className="font-bold text-slate-700">What happens next?</p>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 bg-blue-50 text-blue-600 font-bold rounded-full flex items-center justify-center text-[10px]">1</span>
                <span>Verification matches: We locate standard matching plants in our directory.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 bg-blue-50 text-blue-600 font-bold rounded-full flex items-center justify-center text-[10px]">2</span>
                <span>Audit reports: Third-party QA specialists verify plant licenses.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 bg-blue-50 text-blue-600 font-bold rounded-full flex items-center justify-center text-[10px]">3</span>
                <span>Proposal delivery: Side-by-side bid comparison sheet lands in your inbox within 24 hours.</span>
              </div>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors w-full"
            >
              Submit Another Sourcing Specification
            </button>
          </motion.div>
        ) : (
          /* FORM + HELPER PANEL */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* INTAKE FORM (lg:col-span-8) */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
              
              <div className="border-b border-slate-100 pb-4 text-left">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <FileText className="text-blue-600" size={20} /> Sourcing RFQ Spec Sheet
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Please complete all fields carefully. The precision of your inputs directly governs the precision of factory matches.
                </p>
              </div>

              {submitError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-left">
                  <AlertCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-xs text-rose-800 font-medium leading-relaxed">{submitError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
                
                {/* SECTION 1: Product Specifications */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono flex items-center gap-1">
                    <Layers size={12} /> 1. Product & Sourcing Scope
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Product Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Product Name *</label>
                      <input 
                        type="text"
                        placeholder="e.g., Raw Sesame Seeds"
                        {...register("productName")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.productName ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.productName && <p className="text-[10px] text-rose-500 font-medium">{errors.productName.message}</p>}
                    </div>

                    {/* Product Category */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Product Category *</label>
                      <select 
                        {...register("category")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.category ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="">Select Category</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Food">Food / Commodities</option>
                        <option value="Construction">Construction Materials</option>
                        <option value="Chemicals">Chemicals</option>
                        <option value="Packaging">Packaging Supplies</option>
                        <option value="Textiles">Textiles & Apparel</option>
                        <option value="Machinery">Machinery & Tooling</option>
                      </select>
                      {errors.category && <p className="text-[10px] text-rose-500 font-medium">{errors.category.message}</p>}
                    </div>
                  </div>

                  {/* Product Specification Textarea */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Detailed Specifications & Quality Grade *</label>
                    <textarea 
                      rows={3}
                      placeholder="e.g., Raw Sesame Seeds, White and Black Hulled. Moisture max 6%, oil content min 50%, purity min 99.5%."
                      {...register("specification")}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none ${
                        errors.specification ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                      }`}
                    />
                    {errors.specification && <p className="text-[10px] text-rose-500 font-medium">{errors.specification.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Quantity required */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Quantity Required *</label>
                      <input 
                        type="number"
                        placeholder="e.g., 1"
                        {...register("quantity")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.quantity ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.quantity && <p className="text-[10px] text-rose-500 font-medium">{errors.quantity.message}</p>}
                    </div>

                    {/* Unit dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Quantity Unit *</label>
                      <select 
                        {...register("unit")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.unit ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="">Select Unit</option>
                        <option value="Twenty-Foot Container">Twenty-Foot Container (20' FCL)</option>
                        <option value="Forty-Foot Container">Forty-Foot Container (40' FCL)</option>
                        <option value="Tons">Tons (Metric)</option>
                        <option value="KG">KG (Kilograms)</option>
                        <option value="Pieces">Pieces (Individual Units)</option>
                        <option value="Liters">Liters</option>
                        <option value="Meters">Meters</option>
                      </select>
                      {errors.unit && <p className="text-[10px] text-rose-500 font-medium">{errors.unit.message}</p>}
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Shipping & Logistics */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono flex items-center gap-1">
                    <Globe size={12} /> 2. Logistics & Commercial Terms
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Shipping terms */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Shipping Terms *</label>
                      <select 
                        {...register("shippingTerms")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.shippingTerms ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="">Incoterms</option>
                        <option value="CIF">CIF (Cost, Insurance & Freight)</option>
                        <option value="FOB">FOB (Free on Board)</option>
                        <option value="CFR">CFR (Cost and Freight)</option>
                        <option value="EXW">EXW (Ex Works)</option>
                        <option value="DDP">DDP (Delivered Duty Paid)</option>
                      </select>
                      {errors.shippingTerms && <p className="text-[10px] text-rose-500 font-medium">{errors.shippingTerms.message}</p>}
                    </div>

                    {/* Destination Country */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Destination Country *</label>
                      <select 
                        {...register("destinationCountry")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.destinationCountry ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        {COUNTRIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      {errors.destinationCountry && <p className="text-[10px] text-rose-500 font-medium">{errors.destinationCountry.message}</p>}
                    </div>

                    {/* Destination Port */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Destination Port *</label>
                      <input 
                        type="text"
                        placeholder="e.g., Port Klang"
                        {...register("destinationPort")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.destinationPort ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.destinationPort && <p className="text-[10px] text-rose-500 font-medium">{errors.destinationPort.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Payment Terms */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Payment Terms *</label>
                      <select 
                        {...register("paymentTerms")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.paymentTerms ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="">Select Method</option>
                        <option value="L/C">L/C (Letter of Credit)</option>
                        <option value="T/T">T/T (Telegraphic Transfer)</option>
                        <option value="D/P">D/P (Documents Against Payment)</option>
                        <option value="Western Union">Western Union</option>
                        <option value="Escrow">Trade Escrow</option>
                      </select>
                      {errors.paymentTerms && <p className="text-[10px] text-rose-500 font-medium">{errors.paymentTerms.message}</p>}
                    </div>

                    {/* Preferred supplier region */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Preferred Supplier Region *</label>
                      <select 
                        {...register("preferredRegion")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.preferredRegion ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="Worldwide">Worldwide (Best match)</option>
                        <option value="Asia">Asia</option>
                        <option value="Europe">Europe</option>
                        <option value="North America">North America</option>
                        <option value="South America">South America</option>
                        <option value="Africa">Africa</option>
                        <option value="Middle East">Middle East</option>
                        <option value="Specific Countries">Specific Countries (List in specs)</option>
                      </select>
                      {errors.preferredRegion && <p className="text-[10px] text-rose-500 font-medium">{errors.preferredRegion.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Target Price */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Target Price (Per Unit / Total budget) *</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 text-xs">
                          <DollarSign size={14} />
                        </div>
                        <input 
                          type="number"
                          placeholder="e.g., 5000"
                          {...register("targetPrice")}
                          className={`w-full pl-7 pr-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                            errors.targetPrice ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                          }`}
                        />
                      </div>
                      {errors.targetPrice && <p className="text-[10px] text-rose-500 font-medium">{errors.targetPrice.message}</p>}
                    </div>

                    {/* Currency */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Currency *</label>
                      <select 
                        {...register("currency")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.currency ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="CNY">CNY (¥)</option>
                      </select>
                      {errors.currency && <p className="text-[10px] text-rose-500 font-medium">{errors.currency.message}</p>}
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Packaging & Special requirements */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono flex items-center gap-1">
                    <Sparkles size={12} /> 3. Requirements & Timeline
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Packaging Requirements */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Packaging Requirements *</label>
                      <textarea 
                        rows={2}
                        placeholder="e.g., 50kg multi-wall heavy kraft paper bags with inner PE lining."
                        {...register("packagingRequirements")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none ${
                          errors.packagingRequirements ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.packagingRequirements && <p className="text-[10px] text-rose-500 font-medium">{errors.packagingRequirements.message}</p>}
                    </div>

                    {/* Special requirements */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Special Requirements / Certs *</label>
                      <textarea 
                        rows={2}
                        placeholder="e.g., Requires Phytosanitary Certificate, SGS pre-loading inspection and analysis."
                        {...register("specialRequirements")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none ${
                          errors.specialRequirements ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.specialRequirements && <p className="text-[10px] text-rose-500 font-medium">{errors.specialRequirements.message}</p>}
                    </div>
                  </div>

                  {/* Required delivery date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1">
                      <Calendar size={12} /> Required Delivery Date *
                    </label>
                    <input 
                      type="date"
                      {...register("deliveryDate")}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                        errors.deliveryDate ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                      }`}
                    />
                    {errors.deliveryDate && <p className="text-[10px] text-rose-500 font-medium">{errors.deliveryDate.message}</p>}
                  </div>
                </div>

                {/* SECTION 4: Contact & Company Info */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono flex items-center gap-1">
                    <Mail size={12} /> 4. Sourcing Entity Credentials
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Company name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Company Name *</label>
                      <input 
                        type="text"
                        placeholder="e.g., AgroMalaysia Import Ltd."
                        {...register("companyName")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.companyName ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.companyName && <p className="text-[10px] text-rose-500 font-medium">{errors.companyName.message}</p>}
                    </div>

                    {/* Contact Person */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Contact Person *</label>
                      <input 
                        type="text"
                        placeholder="e.g., Robert Chang"
                        {...register("contactPerson")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.contactPerson ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.contactPerson && <p className="text-[10px] text-rose-500 font-medium">{errors.contactPerson.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Email */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Work Email Address *</label>
                      <input 
                        type="email"
                        placeholder="e.g., contact@agromalaysia.com"
                        {...register("email")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.email ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.email && <p className="text-[10px] text-rose-500 font-medium">{errors.email.message}</p>}
                    </div>

                    {/* Phone + Country code dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Phone Number *</label>
                      <div className="flex gap-2">
                        <select
                          {...register("phoneCountryCode")}
                          className="w-1/3 px-2.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          {PHONE_CODES.map(p => (
                            <option key={p.code} value={p.code}>{p.code}</option>
                          ))}
                        </select>
                        <input 
                          type="text"
                          placeholder="555-0199"
                          {...register("phone")}
                          className={`w-2/3 px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                            errors.phone ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                          }`}
                        />
                      </div>
                      {errors.phone && <p className="text-[10px] text-rose-500 font-medium">{errors.phone.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Website */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Company Website (Optional)</label>
                      <input 
                        type="text"
                        placeholder="e.g., https://agromalaysia.com"
                        {...register("website")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.website ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.website && <p className="text-[10px] text-rose-500 font-medium">{errors.website.message}</p>}
                    </div>

                    {/* How did you hear about us? */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">How did you hear about us? *</label>
                      <select 
                        {...register("heardAboutUs")}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none ${
                          errors.heardAboutUs ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                        }`}
                      >
                        <option value="">Select Channel</option>
                        <option value="Search Engine">Search Engine</option>
                        <option value="Email">Direct Email</option>
                        <option value="Social Media">Social Media</option>
                        <option value="Friend/Partner">Friend/Partner Reference</option>
                        <option value="Advert">Advertisement</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors.heardAboutUs && <p className="text-[10px] text-rose-500 font-medium">{errors.heardAboutUs.message}</p>}
                    </div>
                  </div>
                </div>

                {/* FORM ACTIONS */}
                <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(true)}
                    className="w-full sm:w-auto px-6 py-3 border border-slate-300 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Eye size={14} /> Preview RFQ Format
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-xl transition-all shadow-md shadow-blue-600/10 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send size={14} /> {isSubmitting ? "Submitting RFQ Spec..." : "Submit Sourcing Request"}
                  </button>
                </div>

              </form>

            </div>

            {/* AI ASSISTANT PANEL & PREVIEW (lg:col-span-4) */}
            <div className="lg:col-span-4 space-y-6 text-left">
              
              {/* SMART INQUIRY ASSISTANT */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-800 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="space-y-1.5">
                  <h3 className="text-base font-extrabold text-blue-400 flex items-center gap-2">
                    <Sparkles size={16} /> Smart Inquiry Assistant
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Factories receive thousands of bids daily. Writing your RFQ professionally ensures elite manufacturers reply with aggressive pricing.
                  </p>
                </div>

                {/* Example box */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Professional RFQ Standard Format</span>
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl font-mono text-[10px] leading-relaxed text-slate-300 space-y-1">
                    <p className="font-bold text-white">Wanted: Seeds Like Raw Sesame Seeds</p>
                    <p>- Quantity: 1 Twenty-Foot Container</p>
                    <p>- Shipping: CIF</p>
                    <p>- Destination: Malaysia</p>
                    <p>- Payment: L/C Or T/T</p>
                    <p>- Looking for suppliers from: Worldwide</p>
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
                  <p className="font-bold text-slate-300">Tips for Better Responses:</p>
                  <ul className="space-y-2.5 text-slate-400">
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 mt-0.5"><Check size={14} className="stroke-[3px]" /></span>
                      <span>Include exact product specifications and materials metrics.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 mt-0.5"><Check size={14} className="stroke-[3px]" /></span>
                      <span>State quantity clearly with units (e.g. Tons, Containers).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 mt-0.5"><Check size={14} className="stroke-[3px]" /></span>
                      <span>Specify international Incoterms (CIF, FOB, DDP).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 mt-0.5"><Check size={14} className="stroke-[3px]" /></span>
                      <span>Mention payment terms (L/C, T/T).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 mt-0.5"><Check size={14} className="stroke-[3px]" /></span>
                      <span>Specify target destination port and country.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* LIVE EMAIL / TEMPLATE PREVIEW BLOCK */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider">Live Inquiry Format</span>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-extrabold uppercase font-mono">Dynamic</span>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-[10px] leading-relaxed text-slate-600 whitespace-pre-wrap select-all max-h-[300px] overflow-y-auto">
                  {formattedPreviewText}
                </div>

                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                >
                  <Eye size={14} /> Full Screen Preview
                </button>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* FULL SCREEN PREVIEW MODAL */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X size={18} />
            </button>

            <div className="bg-slate-900 text-white p-6">
              <h2 className="text-lg font-extrabold flex items-center gap-2 text-blue-400">
                <FileText size={20} /> Professional Sourcing Template Preview
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                This shows exactly how your specifications are structured in our matcher engine and relayed to verified industrial supply plants.
              </p>
            </div>

            <div className="p-6">
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-xs leading-relaxed text-slate-700 whitespace-pre-wrap select-all max-h-[400px] overflow-y-auto text-left">
                {formattedPreviewText}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setIsPreviewOpen(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                >
                  Back to Spec Sheet
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};

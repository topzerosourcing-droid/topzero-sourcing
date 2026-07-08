/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  MapPin, 
  Globe2, 
  FileCheck2, 
  UserSquare2, 
  UploadCloud, 
  CheckCircle, 
  AlertTriangle, 
  Calendar, 
  Hash, 
  Sparkles, 
  Mail, 
  Phone, 
  ArrowRight, 
  Layers, 
  Anchor, 
  ShieldAlert,
  Loader2,
  Copy,
  Check
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, addDoc, limit, orderBy } from 'firebase/firestore';

// Zod schema for 34 fields
const supplierSchema = z.object({
  // Basic Info
  companyName: z.string().min(2, { message: "Company Name must be at least 2 characters." }),
  companyLegalName: z.string().min(2, { message: "Company Legal Name must be at least 2 characters." }),
  countryOfRegistration: z.string().min(2, { message: "Please select your country of registration." }),
  cityState: z.string().min(2, { message: "City/State is required." }),
  yearEstablished: z.preprocess((val) => Number(val), z.number()
    .min(1900, { message: "Year established must be 1900 or later." })
    .max(new Date().getFullYear(), { message: "Year established cannot be in the future." })),
  companyType: z.enum(["Manufacturer", "Trading Company", "Wholesaler", "Distributor", "Agent"]),
  website: z.string().url({ message: "Please enter a valid website URL." }).or(z.literal("")).optional(),
  businessRegNumber: z.string().min(3, { message: "Business Registration Number is required." }),
  taxIdVatNumber: z.string().min(3, { message: "Tax ID / VAT Number is required." }),

  // Products & Capabilities
  productCategories: z.array(z.string()).min(1, { message: "Select at least one product category." }),
  mainProducts: z.string().min(10, { message: "Main products description must be at least 10 characters." }),
  moqValue: z.preprocess((val) => Number(val), z.number().positive({ message: "MOQ value must be positive." })),
  moqUnit: z.string().min(1, { message: "Please select an MOQ unit." }),
  productionCapacity: z.string().min(5, { message: "Please describe your production capacity." }),
  minPrice: z.preprocess((val) => Number(val), z.number().nonnegative({ message: "Minimum price must be non-negative." })),
  maxPrice: z.preprocess((val) => Number(val), z.number().nonnegative({ message: "Maximum price must be non-negative." })),
  currency: z.enum(["USD", "EUR", "GBP", "CNY"]),
  priceUnit: z.string().min(1, { message: "Please enter a unit (e.g. piece, kg, ton)." }),
  samplePolicy: z.enum(["Free", "Paid", "Not Available"]),
  sampleLeadTime: z.string().min(2, { message: "Sample Lead Time is required." }),

  // Trade & Shipping
  acceptedPaymentTerms: z.array(z.string()).min(1, { message: "Select at least one payment term." }),
  shippingTermsOffered: z.array(z.string()).min(1, { message: "Select at least one shipping term." }),
  nearestPort: z.string().min(2, { message: "Nearest export port is required." }),
  mainExportMarkets: z.array(z.string()).min(1, { message: "Select at least one export market." }),
  languagesSpoken: z.array(z.string()).min(1, { message: "Select at least one spoken language." }),

  // Certifications
  certifications: z.array(z.string()).min(1, { message: "Select at least one certification or 'Other'." }),

  // Contact Person
  contactPersonName: z.string().min(2, { message: "Contact Person Name is required." }),
  jobTitle: z.string().min(2, { message: "Job Title is required." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phoneCountryCode: z.string().min(1, { message: "Required." }),
  phone: z.string().min(5, { message: "Please enter a valid phone number." }),
  whatsAppCountryCode: z.string().optional(),
  whatsApp: z.string().optional(),
  weChatId: z.string().optional(),
  linkedInProfile: z.string().url({ message: "Please enter a valid LinkedIn URL." }).or(z.literal("")).optional(),

  // Profiles
  companyDescription: z.string().min(100, { message: "Description must be at least 100 characters to give buyers detail." }),
  whyPartner: z.string().min(10, { message: "Please write a brief competitive advantage." })
});

type SupplierFormData = z.infer<typeof supplierSchema>;

const COMMON_COUNTRIES = [
  "India", "Botswana", "China", "United States", "Germany", "United Kingdom", 
  "South Africa", "Vietnam", "Turkey", "Brazil", "Japan", "Thailand", 
  "Indonesia", "Bangladesh", "Pakistan", "Malaysia", "Mexico", "Italy", "Spain", "France"
];

const CATEGORIES = ["Agriculture", "Food", "Construction", "Chemicals", "Packaging", "Textiles", "Machinery"];
const PAYMENT_TERMS = ["L/C", "T/T", "D/P", "Western Union", "Escrow", "PayPal"];
const SHIPPING_TERMS = ["FOB", "CIF", "CFR", "EXW", "DDP"];
const LANGUAGES = ["English", "Mandarin", "Spanish", "Hindi", "French", "Arabic", "Portuguese", "German", "Japanese", "Russian"];
const CERTIFICATIONS = ["ISO 9001", "ISO 14001", "HACCP", "GMP", "FDA", "CE", "REACH", "FSSC 22000", "Organic", "Fair Trade", "Other"];

export const BecomeSupplierPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [copiedResponse, setCopiedResponse] = useState(false);

  // File mocks
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [factoryPhotos, setFactoryPhotos] = useState<FileList | null>(null);
  const [certDocs, setCertDocs] = useState<FileList | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(supplierSchema) as any,
    defaultValues: {
      companyName: '',
      companyLegalName: '',
      countryOfRegistration: '',
      cityState: '',
      yearEstablished: undefined,
      companyType: undefined,
      website: '',
      businessRegNumber: '',
      taxIdVatNumber: '',
      productCategories: [],
      mainProducts: '',
      moqValue: undefined,
      moqUnit: 'Tons',
      productionCapacity: '',
      minPrice: undefined,
      maxPrice: undefined,
      currency: 'USD',
      priceUnit: 'Ton',
      samplePolicy: undefined,
      sampleLeadTime: '',
      acceptedPaymentTerms: [],
      shippingTermsOffered: [],
      nearestPort: '',
      mainExportMarkets: [],
      languagesSpoken: [],
      certifications: [],
      contactPersonName: '',
      jobTitle: '',
      email: '',
      phoneCountryCode: '+91',
      phone: '',
      whatsAppCountryCode: '+91',
      whatsApp: '',
      weChatId: '',
      linkedInProfile: '',
      companyDescription: '',
      whyPartner: ''
    }
  });

  // Watch values for real-time preview card
  const watched = watch();

  // Helper to handle multiselect checkboxes
  const handleCheckboxGroup = (field: keyof SupplierFormData, value: string, checked: boolean) => {
    const currentArray = (watched[field] as string[]) || [];
    if (checked) {
      setValue(field, [...currentArray, value] as any, { shouldValidate: true });
    } else {
      setValue(field, currentArray.filter(item => item !== value) as any, { shouldValidate: true });
    }
  };

  // Generate Email Response text based on watched values
  const inquiryResponseText = React.useMemo(() => {
    const product = watched.mainProducts ? watched.mainProducts.split(',')[0].trim() : '[Main Product]';
    const moq = watched.moqValue ? `${watched.moqValue} ${watched.moqUnit}` : '[MOQ]';
    const price = watched.minPrice && watched.maxPrice 
      ? `${watched.currency} ${watched.minPrice}-${watched.maxPrice} per ${watched.priceUnit || 'unit'}`
      : '[Price Range]';
    const shipping = watched.shippingTermsOffered && watched.shippingTermsOffered.length > 0 
      ? watched.shippingTermsOffered.join('/') 
      : '[Shipping Terms]';
    const leadTime = watched.sampleLeadTime || '[X]';
    const payments = watched.acceptedPaymentTerms && watched.acceptedPaymentTerms.length > 0
      ? watched.acceptedPaymentTerms.join(', ')
      : '[Payment Terms]';
    const certs = watched.certifications && watched.certifications.length > 0
      ? watched.certifications.join(', ')
      : '[Certifications]';
    const contact = watched.contactPersonName || '[Contact Person]';
    const company = watched.companyName || '[Company Name]';

    return `Dear Buyer,

Thank you for your interest in our ${product}. We would be glad to support your sourcing requirements.

Our Minimum Order Quantity (MOQ) is ${moq} starting at ${price} ${shipping}.
Sample lead time is ${leadTime} days. We accept payment via ${payments}.

Key Compliance Certifications: ${certs}.

We operate with strict quality controls and would love to jump on a quick call to discuss your specifications.

Best regards,
${contact}
Sourcing Desk | ${company}`;
  }, [watched]);

  const copyResponseToClipboard = () => {
    navigator.clipboard.writeText(inquiryResponseText);
    setCopiedResponse(true);
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  // Submit Handler
  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Rate Limit Check: 1 application per email per 7 days
      const limitQuery = query(
        collection(db, 'supplier_applications'),
        where('email', '==', data.email),
        orderBy('submittedAt', 'desc'),
        limit(1)
      );
      const querySnap = await getDocs(limitQuery);
      
      if (!querySnap.empty) {
        const lastApp = querySnap.docs[0].data();
        const lastSubmittedDate = new Date(lastApp.submittedAt);
        const timeDiff = new Date().getTime() - lastSubmittedDate.getTime();
        const daysDiff = timeDiff / (1000 * 3600 * 24);
        
        if (daysDiff < 7) {
          throw new Error(`Rate Limit Exceeded: You have already submitted a supplier application within the last 7 days (on ${lastSubmittedDate.toLocaleDateString()}). To update or check the status, please contact topzerosourcing@gmail.com.`);
        }
      }

      // 2. Mock Firebase Storage uploads since actual Storage is not configured for web iframe,
      // but write file-path references for the DB
      const licenseUrl = licenseFile 
        ? `/supplier_applications/${Date.now()}/${licenseFile.name}` 
        : '/mock_uploads/business_license_placeholder.pdf';
      
      const photoUrls: string[] = [];
      if (factoryPhotos) {
        for (let i = 0; i < Math.min(factoryPhotos.length, 5); i++) {
          photoUrls.push(`/supplier_applications/${Date.now()}/photos_${factoryPhotos[i].name}`);
        }
      } else {
        photoUrls.push('/mock_uploads/factory_photo_placeholder.jpg');
      }

      const certUrls: string[] = [];
      if (certDocs) {
        for (let i = 0; i < Math.min(certDocs.length, 5); i++) {
          certUrls.push(`/supplier_applications/${Date.now()}/certs_${certDocs[i].name}`);
        }
      } else {
        certUrls.push('/mock_uploads/certification_placeholder.pdf');
      }

      // 3. Generate Supplier Application ID: SUP-YYYY-XXXX
      const currentYear = new Date().getFullYear();
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      const generatedAppId = `SUP-${currentYear}-${randomPart}`;

      // 4. Save application to Firestore
      const applicationPayload = {
        applicationId: generatedAppId,
        companyName: data.companyName,
        companyLegalName: data.companyLegalName,
        countryOfRegistration: data.countryOfRegistration,
        cityState: data.cityState,
        yearEstablished: data.yearEstablished,
        companyType: data.companyType,
        website: data.website || '',
        businessRegNumber: data.businessRegNumber,
        taxIdVatNumber: data.taxIdVatNumber,
        productCategories: data.productCategories,
        mainProducts: data.mainProducts,
        moqValue: data.moqValue,
        moqUnit: data.moqUnit,
        productionCapacity: data.productionCapacity,
        minPrice: data.minPrice,
        maxPrice: data.maxPrice,
        currency: data.currency,
        priceUnit: data.priceUnit,
        samplePolicy: data.samplePolicy,
        sampleLeadTime: data.sampleLeadTime,
        acceptedPaymentTerms: data.acceptedPaymentTerms,
        shippingTermsOffered: data.shippingTermsOffered,
        nearestPort: data.nearestPort,
        mainExportMarkets: data.mainExportMarkets,
        languagesSpoken: data.languagesSpoken,
        certifications: data.certifications,
        businessLicenseUrl: licenseUrl,
        factoryPhotos: photoUrls,
        certificationDocuments: certUrls,
        contactPersonName: data.contactPersonName,
        jobTitle: data.jobTitle,
        email: data.email,
        phoneCountryCode: data.phoneCountryCode,
        phone: data.phone,
        whatsApp: data.whatsApp || '',
        whatsAppCountryCode: data.whatsAppCountryCode || '',
        weChatId: data.weChatId || '',
        linkedInProfile: data.linkedInProfile || '',
        companyDescription: data.companyDescription,
        whyPartner: data.whyPartner,
        status: 'Pending Review',
        submittedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'supplier_applications'), applicationPayload);
      setSuccessId(generatedAppId);
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err: any) {
      console.error("Submission failed:", err);
      setSubmitError(err.message || "An unexpected error occurred during onboarding. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-xl space-y-6"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle size={40} className="stroke-[2.5]" />
          </div>
          
          <div className="space-y-3">
            <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-700 uppercase">
              Application ID: {successId}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Application Submitted Successfully!
            </h2>
            <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
              Thank you for applying to join the TopZero Sourcing partner index. Our compliance desk in Botswana will inspect your company license and audit reports within 3 business days.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl text-left text-xs text-slate-600 space-y-3 leading-relaxed max-w-md mx-auto">
            <div className="font-bold text-slate-950 uppercase tracking-wider font-mono text-[10px]">What happens next?</div>
            <ul className="list-decimal list-inside space-y-2">
              <li>Our auditors will verify your tax ID and registration docs.</li>
              <li>You will receive an onboarding confirmation email.</li>
              <li>Vetted buyer RFQs matching your categories will unlock in your Supplier Dashboard.</li>
            </ul>
          </div>

          <div className="pt-4">
            <button 
              onClick={() => window.location.reload()} 
              className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-500/20 hover:bg-blue-500 transition-colors"
            >
              Done & Return Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 font-sans grid grid-cols-1 lg:grid-cols-12 gap-12 text-left">
      
      {/* LEFT COLUMN: THE COMPREHENSIVE REGISTRATION FORM */}
      <div className="lg:col-span-7 space-y-8">
        
        {/* Title Header */}
        <div className="space-y-3">
          <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-mono font-bold text-blue-600 uppercase">
            Global Trade Partner Index
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
            Apply as a Verified Manufacturer
          </h1>
          <p className="text-slate-500 text-sm leading-relaxed max-w-xl">
            We onboard top-tier factories, distributors, and agents into our high-performance sourcing network. Fill out the industrial dossier below to begin.
          </p>
        </div>

        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex gap-3 text-xs leading-relaxed">
            <ShieldAlert size={18} className="text-red-500 shrink-0" />
            <div>
              <span className="font-bold block">Submission Error</span>
              {submitError}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* SECTION 1: BUSINESS REGISTRATION */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <Building2 size={16} className="text-blue-600" /> 1. Business Registration & Structure
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Company Brand Name</label>
                <input 
                  type="text" 
                  {...register('companyName')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Apex Seeds Corp"
                />
                {errors.companyName && <p className="text-[11px] font-bold text-red-600">{errors.companyName.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Company Legal Name</label>
                <input 
                  type="text" 
                  {...register('companyLegalName')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Apex Seeds Private Limited"
                />
                {errors.companyLegalName && <p className="text-[11px] font-bold text-red-600">{errors.companyLegalName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Country of Registration</label>
                <select 
                  {...register('countryOfRegistration')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value="">Select Country</option>
                  {COMMON_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.countryOfRegistration && <p className="text-[11px] font-bold text-red-600">{errors.countryOfRegistration.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">City / State</label>
                <input 
                  type="text" 
                  {...register('cityState')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Gujarat"
                />
                {errors.cityState && <p className="text-[11px] font-bold text-red-600">{errors.cityState.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Year Established</label>
                <input 
                  type="number" 
                  {...register('yearEstablished')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. 2012"
                />
                {errors.yearEstablished && <p className="text-[11px] font-bold text-red-600">{errors.yearEstablished.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Company Type</label>
                <select 
                  {...register('companyType')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value="">Select Type</option>
                  <option value="Manufacturer">Manufacturer</option>
                  <option value="Trading Company">Trading Company</option>
                  <option value="Wholesaler">Wholesaler</option>
                  <option value="Distributor">Distributor</option>
                  <option value="Agent">Agent</option>
                </select>
                {errors.companyType && <p className="text-[11px] font-bold text-red-600">{errors.companyType.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Website <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input 
                  type="text" 
                  {...register('website')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="https://example.com"
                />
                {errors.website && <p className="text-[11px] font-bold text-red-600">{errors.website.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Business Registration Number</label>
                <input 
                  type="text" 
                  {...register('businessRegNumber')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="Reg No. / UIN"
                />
                {errors.businessRegNumber && <p className="text-[11px] font-bold text-red-600">{errors.businessRegNumber.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Tax ID / VAT Number</label>
                <input 
                  type="text" 
                  {...register('taxIdVatNumber')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="VAT / GSTIN / EIN"
                />
                {errors.taxIdVatNumber && <p className="text-[11px] font-bold text-red-600">{errors.taxIdVatNumber.message}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 2: PRODUCTS & CAPABILITIES */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <Layers size={16} className="text-blue-600" /> 2. Products & Factory Capabilities
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Product Categories We Supply</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map(cat => (
                  <label key={cat} className="flex items-center gap-2 border border-slate-100 p-2.5 rounded-xl text-xs hover:bg-slate-50 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={watched.productCategories?.includes(cat) || false}
                      onChange={(e) => handleCheckboxGroup('productCategories', cat, e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600/20"
                    />
                    {cat}
                  </label>
                ))}
              </div>
              {errors.productCategories && <p className="text-[11px] font-bold text-red-600">{errors.productCategories.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Specific Main Products We Manufacture/Source</label>
              <textarea 
                rows={3}
                {...register('mainProducts')}
                className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 leading-relaxed"
                placeholder="e.g. Raw Sesame Seeds (White & Black Hulled), Natural Sesame Oil"
              />
              <span className="text-[10px] text-slate-400 block font-mono">List specific items separated by commas.</span>
              {errors.mainProducts && <p className="text-[11px] font-bold text-red-600">{errors.mainProducts.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Minimum Order Quantity (MOQ)</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    {...register('moqValue')} 
                    className="flex-1 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    placeholder="e.g. 10"
                  />
                  <select 
                    {...register('moqUnit')}
                    className="w-1/3 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="Pieces">Pieces</option>
                    <option value="KG">KG</option>
                    <option value="Tons">Tons</option>
                    <option value="Liters">Liters</option>
                    <option value="Meters">Meters</option>
                  </select>
                </div>
                {errors.moqValue && <p className="text-[11px] font-bold text-red-600">{errors.moqValue.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Production Capacity</label>
                <input 
                  type="text" 
                  {...register('productionCapacity')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. 100 Tons per month"
                />
                {errors.productionCapacity && <p className="text-[11px] font-bold text-red-600">{errors.productionCapacity.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Price Range FOB <span className="text-slate-400 font-normal">(Min - Max)</span></label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    {...register('minPrice')} 
                    className="w-1/2 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    placeholder="Min Price"
                  />
                  <input 
                    type="number" 
                    {...register('maxPrice')} 
                    className="w-1/2 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    placeholder="Max Price"
                  />
                </div>
                {(errors.minPrice || errors.maxPrice) && <p className="text-[11px] font-bold text-red-600">Please enter a valid price range.</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Currency & Unit</label>
                <div className="flex gap-2">
                  <select 
                    {...register('currency')}
                    className="w-1/3 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CNY">CNY</option>
                  </select>
                  <input 
                    type="text" 
                    {...register('priceUnit')}
                    className="flex-1 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    placeholder="e.g. Ton, Piece"
                  />
                </div>
                {errors.priceUnit && <p className="text-[11px] font-bold text-red-600">{errors.priceUnit.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Sample Policy</label>
                <select 
                  {...register('samplePolicy')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50"
                >
                  <option value="">Select Sample Option</option>
                  <option value="Free">Free (Buyer covers shipping)</option>
                  <option value="Paid">Paid Sample Fee</option>
                  <option value="Not Available">Not Available</option>
                </select>
                {errors.samplePolicy && <p className="text-[11px] font-bold text-red-600">{errors.samplePolicy.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Sample Lead Time</label>
                <input 
                  type="text" 
                  {...register('sampleLeadTime')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. 7 days"
                />
                {errors.sampleLeadTime && <p className="text-[11px] font-bold text-red-600">{errors.sampleLeadTime.message}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 3: TRADE & SHIPPING */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <Anchor size={16} className="text-blue-600" /> 3. Trade & Shipping Operations
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Accepted Payment Terms</label>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_TERMS.map(term => (
                  <label key={term} className={`flex items-center gap-1.5 border px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${watched.acceptedPaymentTerms?.includes(term) ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                    <input 
                      type="checkbox" 
                      checked={watched.acceptedPaymentTerms?.includes(term) || false}
                      onChange={(e) => handleCheckboxGroup('acceptedPaymentTerms', term, e.target.checked)}
                      className="sr-only"
                    />
                    {term}
                  </label>
                ))}
              </div>
              {errors.acceptedPaymentTerms && <p className="text-[11px] font-bold text-red-600">{errors.acceptedPaymentTerms.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Incoterms Offered</label>
              <div className="flex flex-wrap gap-2">
                {SHIPPING_TERMS.map(term => (
                  <label key={term} className={`flex items-center gap-1.5 border px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${watched.shippingTermsOffered?.includes(term) ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                    <input 
                      type="checkbox" 
                      checked={watched.shippingTermsOffered?.includes(term) || false}
                      onChange={(e) => handleCheckboxGroup('shippingTermsOffered', term, e.target.checked)}
                      className="sr-only"
                    />
                    {term}
                  </label>
                ))}
              </div>
              {errors.shippingTermsOffered && <p className="text-[11px] font-bold text-red-600">{errors.shippingTermsOffered.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Nearest Export Port</label>
                <input 
                  type="text" 
                  {...register('nearestPort')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Port of Mumbai"
                />
                {errors.nearestPort && <p className="text-[11px] font-bold text-red-600">{errors.nearestPort.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Main Export Markets</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {["North America", "Europe", "Southeast Asia", "Middle East", "Africa", "South America"].map(market => (
                    <label key={market} className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={watched.mainExportMarkets?.includes(market) || false}
                        onChange={(e) => handleCheckboxGroup('mainExportMarkets', market, e.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-600/20"
                      />
                      {market}
                    </label>
                  ))}
                </div>
                {errors.mainExportMarkets && <p className="text-[11px] font-bold text-red-600">{errors.mainExportMarkets.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Languages Spoken</label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map(lang => (
                  <label key={lang} className={`flex items-center gap-1.5 border px-2.5 py-1.5 rounded-xl text-xs cursor-pointer transition-colors ${watched.languagesSpoken?.includes(lang) ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                    <input 
                      type="checkbox" 
                      checked={watched.languagesSpoken?.includes(lang) || false}
                      onChange={(e) => handleCheckboxGroup('languagesSpoken', lang, e.target.checked)}
                      className="sr-only"
                    />
                    {lang}
                  </label>
                ))}
              </div>
              {errors.languagesSpoken && <p className="text-[11px] font-bold text-red-600">{errors.languagesSpoken.message}</p>}
            </div>
          </div>

          {/* SECTION 4: CERTIFICATIONS & AUDITS */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <FileCheck2 size={16} className="text-blue-600" /> 4. Compliance & Factory Audits
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Certifications Held</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CERTIFICATIONS.map(cert => (
                  <label key={cert} className="flex items-center gap-2 border border-slate-100 p-2.5 rounded-xl text-xs hover:bg-slate-50 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={watched.certifications?.includes(cert) || false}
                      onChange={(e) => handleCheckboxGroup('certifications', cert, e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600/20"
                    />
                    {cert}
                  </label>
                ))}
              </div>
              {errors.certifications && <p className="text-[11px] font-bold text-red-600">{errors.certifications.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Business License <span className="text-red-500">*</span></label>
                <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-50">
                  <input 
                    type="file" 
                    accept=".pdf,.png,.jpg,.jpeg" 
                    onChange={(e) => setLicenseFile(e.target.files ? e.target.files[0] : null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  />
                  <UploadCloud size={20} className="mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-600 block leading-tight truncate">
                    {licenseFile ? licenseFile.name : "Select PDF/JPG (Max 5MB)"}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Factory Photos <span className="text-slate-400 font-normal">(Max 5)</span></label>
                <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-50">
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    onChange={(e) => setFactoryPhotos(e.target.files)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  />
                  <UploadCloud size={20} className="mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-600 block leading-tight">
                    {factoryPhotos ? `${factoryPhotos.length} Images Selected` : "Upload photos (Max 2MB)"}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Certification Docs <span className="text-slate-400 font-normal">(Audits)</span></label>
                <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-50">
                  <input 
                    type="file" 
                    multiple 
                    accept=".pdf" 
                    onChange={(e) => setCertDocs(e.target.files)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  />
                  <UploadCloud size={20} className="mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-600 block leading-tight">
                    {certDocs ? `${certDocs.length} PDFs Selected` : "Select ISO/HACCP PDFs"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: CONTACT PERSON */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <UserSquare2 size={16} className="text-blue-600" /> 5. Contact Person Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Contact Name</label>
                <input 
                  type="text" 
                  {...register('contactPersonName')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Rajesh Kumar"
                />
                {errors.contactPersonName && <p className="text-[11px] font-bold text-red-600">{errors.contactPersonName.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Job Title</label>
                <input 
                  type="text" 
                  {...register('jobTitle')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="e.g. Sourcing Manager"
                />
                {errors.jobTitle && <p className="text-[11px] font-bold text-red-600">{errors.jobTitle.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1 space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Work Email</label>
                <input 
                  type="email" 
                  {...register('email')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="name@company.com"
                />
                {errors.email && <p className="text-[11px] font-bold text-red-600">{errors.email.message}</p>}
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Phone Number</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    {...register('phoneCountryCode')} 
                    className="w-1/4 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 text-center"
                    placeholder="+91"
                  />
                  <input 
                    type="text" 
                    {...register('phone')} 
                    className="flex-1 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    placeholder="12345 67890"
                  />
                </div>
                {errors.phone && <p className="text-[11px] font-bold text-red-600">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">WhatsApp <span className="text-slate-400 font-normal">(Optional)</span></label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    {...register('whatsAppCountryCode')} 
                    className="w-1/3 text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 text-center text-xs"
                    placeholder="+91"
                  />
                  <input 
                    type="text" 
                    {...register('whatsApp')} 
                    className="flex-1 text-xs border border-slate-200 p-3 rounded-xl bg-slate-50"
                    placeholder="WhatsApp No."
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">WeChat ID <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input 
                  type="text" 
                  {...register('weChatId')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50"
                  placeholder="WeChat ID"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">LinkedIn Profile <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input 
                  type="text" 
                  {...register('linkedInProfile')} 
                  className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50"
                  placeholder="https://linkedin.com/in/username"
                />
                {errors.linkedInProfile && <p className="text-[11px] font-bold text-red-600">{errors.linkedInProfile.message}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 6: PROFILE DETAILS */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-blue-600" /> 6. Company Profile & Dossier
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Company Description <span className="text-slate-400 font-normal">(Min 100 characters)</span></label>
              <textarea 
                rows={4}
                {...register('companyDescription')}
                className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 leading-relaxed"
                placeholder="Describe your plant capacity, production lines, quality check process, machine brands, and historic supply experience..."
              />
              <span className="text-[10px] text-slate-400 font-mono block">
                {watched.companyDescription?.length || 0}/100 chars minimum.
              </span>
              {errors.companyDescription && <p className="text-[11px] font-bold text-red-600">{errors.companyDescription.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Competitive Sourcing Advantage <span className="text-slate-400 font-normal">(Why should buyers partner with you?)</span></label>
              <textarea 
                rows={3}
                {...register('whyPartner')}
                className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 leading-relaxed"
                placeholder="e.g. We have proprietary automated sorting machinery, our pricing is directly linked to raw material indices with no broker markup."
              />
              {errors.whyPartner && <p className="text-[11px] font-bold text-red-600">{errors.whyPartner.message}</p>}
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider rounded-2xl shadow-lg shadow-blue-500/20 cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Submitting Application Dossier...
                </>
              ) : (
                <>
                  Submit Onboarding Application <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

        </form>
      </div>

      {/* RIGHT COLUMN: SMART PROFILE PREVIEW (STICKY) */}
      <div className="lg:col-span-5 space-y-8">
        <div className="sticky top-24 space-y-6">
          
          {/* Card Header Info */}
          <div className="space-y-2">
            <h3 className="text-sm font-black uppercase text-slate-900 tracking-wider font-mono flex items-center gap-1.5">
              <Sparkles size={16} className="text-blue-600" /> Smart Profile Preview
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              This is how your directory card will display to verified international corporate buyers seeking supply partners.
            </p>
          </div>

          {/* CARD 1: DIRECTORY CARD PREVIEW */}
          <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden space-y-6">
            {/* Top glass reflection */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-widest font-bold font-mono px-2 py-0.5 rounded-full bg-blue-600 text-white">
                  {watched.companyType || "Company Type"}
                </span>
                <h4 className="text-xl font-extrabold tracking-tight truncate max-w-[240px]">
                  {watched.companyName || "Apex Sourcing Ltd"}
                </h4>
                <div className="flex items-center gap-1 text-slate-400 text-xs font-mono">
                  <MapPin size={12} className="text-blue-400 shrink-0" />
                  <span>{watched.cityState ? `${watched.cityState}, ` : ''}{watched.countryOfRegistration || "Registration Country"}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Est. Year</span>
                <span className="text-sm font-bold font-mono text-blue-400">{watched.yearEstablished || "2026"}</span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Moq Capability</span>
                <span className="text-xs font-black text-slate-200">
                  {watched.moqValue ? `${watched.moqValue} ${watched.moqUnit}` : "10 Tons"}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">FOB Sourcing Price</span>
                <span className="text-xs font-black text-emerald-400">
                  {watched.minPrice && watched.maxPrice 
                    ? `${watched.currency} ${watched.minPrice}-${watched.maxPrice}/${watched.priceUnit}`
                    : "$1,200 FOB"
                  }
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Core Manufactured Items</span>
              <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-2">
                {watched.mainProducts || "Raw sesame seeds (white, hulled), organic sesame seed oil."}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Active Credentials</span>
              <div className="flex flex-wrap gap-1.5">
                {watched.certifications && watched.certifications.length > 0 ? (
                  watched.certifications.map(c => (
                    <span key={c} className="text-[9px] font-mono font-bold bg-slate-800 border border-slate-700 text-blue-300 px-2 py-0.5 rounded">
                      {c}
                    </span>
                  ))
                ) : (
                  <>
                    <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded">ISO 9001</span>
                    <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded">HACCP</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* CARD 2: DYNAMIC EMAIL INQUIRY RESPONDER */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="space-y-0.5">
                <h4 className="text-xs font-black uppercase text-slate-900 tracking-wider font-mono flex items-center gap-1">
                  <Mail size={13} className="text-blue-600" /> Auto-Generated Pitch Template
                </h4>
                <p className="text-[10px] text-slate-400">Generates a polished buyer inquiry email response instantly.</p>
              </div>

              <button 
                onClick={copyResponseToClipboard}
                className="p-2 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1 text-[10px] font-bold text-slate-600"
              >
                {copiedResponse ? (
                  <>
                    <Check size={12} className="text-emerald-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy size={12} /> Copy
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-[11px] font-mono text-slate-600 leading-relaxed whitespace-pre-wrap h-64 overflow-y-auto">
              {inquiryResponseText}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

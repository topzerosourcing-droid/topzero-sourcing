/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'motion/react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  MessageSquare, 
  Send, 
  CheckCircle, 
  Loader2, 
  HelpCircle,
  MessageCircle,
  Building2,
  FileCheck2,
  Globe2
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

// Zod validation matching ContactSubmission
const contactSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid work email." }),
  company: z.string().optional(),
  phone: z.string().min(5, { message: "Please specify a valid phone number." }),
  country: z.string().min(2, { message: "Please specify your country." }),
  inquiryType: z.enum(["General", "Buyer RFQ", "Supplier Application", "Partnership", "Complaint"]),
  subject: z.string().min(5, { message: "Subject must be at least 5 characters." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." })
});

type ContactFormData = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(contactSchema) as any,
    defaultValues: {
      name: '',
      email: '',
      company: '',
      phone: '',
      country: 'United States',
      inquiryType: 'General',
      subject: '',
      message: ''
    }
  });

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        name: data.name,
        email: data.email,
        company: data.company || '',
        phone: data.phone,
        country: data.country,
        inquiryType: data.inquiryType,
        subject: data.subject,
        message: data.message,
        submittedAt: new Date().toISOString()
      };

      // Add to firestore contacts collection
      await addDoc(collection(db, 'contacts'), payload);
      
      setIsSuccess(true);
      reset();
    } catch (err: any) {
      console.error("Contact save error:", err);
      setSubmitError("Failed to dispatch your inquiry. Please try again or reach out directly via email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen pb-24">
      
      {/* 1. HERO HERO SECTION */}
      <section className="bg-[#0F172A] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-25" />
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
          <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono tracking-widest text-blue-400 uppercase">
            Global Desk Routing • TopZero
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Connect With Our Sourcing Desks
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Have custom material specifications, compliance queries, or partnership proposals? Drop our international trade coordinators a direct dispatch.
          </p>
        </div>
      </section>

      {/* 2. THREE-BENTO COLUMN LAYOUT (Info + Map + Form) */}
      <section className="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
        
        {/* LEFT COMPONENT: DIRECT CHANNELS & BUSINESS HOURS */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Direct Channels Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3">
              Direct Sourcing Channels
            </h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                  <Mail size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px] block">Corporate Mail</span>
                  <a href="mailto:topzerosourcing@gmail.com" className="text-slate-900 font-bold hover:text-blue-600 transition-colors">
                    topzerosourcing@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <MessageCircle size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px] block">WhatsApp Sourcing</span>
                  <a href="https://wa.me/26771234567" target="_blank" rel="noreferrer" className="text-slate-900 font-bold hover:text-emerald-600 transition-colors">
                    +267 71 234 567 (Desk)
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                  <MessageSquare size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px] block">WeChat Desk ID</span>
                  <span className="text-slate-900 font-bold">
                    TopZeroSourcing
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                  <Phone size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px] block">International Phone</span>
                  <a href="tel:+18005550190" className="text-slate-900 font-bold">
                    +1 (800) 555-ZERO
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Business Hours Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase text-slate-900 tracking-wider font-mono border-b border-slate-100 pb-3 flex items-center gap-2">
              <Clock size={16} className="text-blue-600" /> Operating Desk Hours
            </h3>
            
            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                <span className="font-bold text-slate-700">Monday - Friday</span>
                <span className="font-mono text-slate-500">08:00 - 18:00 (GMT+2)</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                <span className="font-bold text-slate-700">Saturday</span>
                <span className="font-mono text-slate-500">09:00 - 13:00 (GMT+2)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700">Sunday / Holidays</span>
                <span className="font-bold font-mono text-red-500 uppercase">Closed</span>
              </div>
            </div>
          </div>

          {/* Sourcing Hub Locations */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase text-blue-400 tracking-wider font-mono flex items-center gap-2">
              <MapPin size={16} /> Sourcing Desks
            </h3>
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <p>
                <strong className="text-white block font-sans">Africa HQ (Botswana Desk)</strong>
                Plot 143, Sourcing Tower, Gaborone Innovation Hub, Botswana
              </p>
              <p>
                <strong className="text-white block font-sans">Americas Desk</strong>
                Enterprise Blvd, Suite 400, Wilmington, DE 19801
              </p>
            </div>
          </div>

        </div>

        {/* MIDDLE COLUMN: GOOGLE MAPS EMBED & FORM */}
        <div className="lg:col-span-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Contact Form Component */}
            <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Submit Inquiry Dispatch
              </h3>

              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-4"
                >
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle size={24} className="stroke-[2.5]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 text-base">Inquiry Dispatched</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Your sourcing query has been logged and routed to <span className="font-mono text-slate-800">topzerosourcing@gmail.com</span>. Our coordinators will respond within 1 business day.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsSuccess(false)} 
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    Send another inquiry
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  
                  {submitError && (
                    <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">{submitError}</p>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Full Name</label>
                    <input 
                      type="text" 
                      {...register('name')}
                      placeholder="e.g. Liam Sterling"
                      className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    {errors.name && <p className="text-[11px] font-bold text-red-600">{errors.name.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Work Email</label>
                      <input 
                        type="email" 
                        {...register('email')}
                        placeholder="sterling@company.com"
                        className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                      />
                      {errors.email && <p className="text-[11px] font-bold text-red-600">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Phone Number</label>
                      <input 
                        type="text" 
                        {...register('phone')}
                        placeholder="+1 (555) 012-3456"
                        className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                      />
                      {errors.phone && <p className="text-[11px] font-bold text-red-600">{errors.phone.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Company Name</label>
                      <input 
                        type="text" 
                        {...register('company')}
                        placeholder="Sterling Logistics"
                        className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700">Country</label>
                      <input 
                        type="text" 
                        {...register('country')}
                        placeholder="United States"
                        className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                      />
                      {errors.country && <p className="text-[11px] font-bold text-red-600">{errors.country.message}</p>}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Inquiry Type</label>
                    <select 
                      {...register('inquiryType')}
                      className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                    >
                      <option value="General">General Trade Inquiry</option>
                      <option value="Buyer RFQ">Buyer Request for Quote (RFQ)</option>
                      <option value="Supplier Application">Supplier Application / Audit</option>
                      <option value="Partnership">Strategic Partnership</option>
                      <option value="Complaint">Support / Dispute / Complaint</option>
                    </select>
                    {errors.inquiryType && <p className="text-[11px] font-bold text-red-600">{errors.inquiryType.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Subject</label>
                    <input 
                      type="text" 
                      {...register('subject')}
                      placeholder="e.g. Audit reports for sesame seed factory"
                      className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white"
                    />
                    {errors.subject && <p className="text-[11px] font-bold text-red-600">{errors.subject.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Message & Description</label>
                    <textarea 
                      rows={4}
                      {...register('message')}
                      placeholder="List details such as commodity specifications, quality testing rules, required cargo volume..."
                      className="w-full text-sm border border-slate-200 p-3 rounded-xl bg-slate-50 focus:bg-white leading-relaxed resize-none"
                    />
                    {errors.message && <p className="text-[11px] font-bold text-red-600">{errors.message.message}</p>}
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer shadow-md shadow-blue-500/10 hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:bg-slate-300"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" size={14} /> Registering Dispatch...
                      </>
                    ) : (
                      <>
                        <Send size={14} /> Submit Sourcing Query
                      </>
                    )}
                  </button>

                </form>
              )}

            </div>

            {/* Google Map Placeholder Block */}
            <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col h-full space-y-4">
              <div className="space-y-1 text-left px-2 pt-2">
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-blue-600">Map Locator</span>
                <h4 className="text-xs font-extrabold text-slate-900 uppercase">Innovation Hub HQ</h4>
              </div>
              
              <div className="flex-1 min-h-[300px] w-full bg-slate-100 rounded-2xl overflow-hidden relative border border-slate-200">
                <iframe 
                  title="TopZero Sourcing HQ Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14515.656515867375!2d25.88902513955078!3d-24.626244699999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ebb43f7be169e6b%3A0xe2bc94cc07659d64!2sGaborone%2C%20Botswana!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus" 
                  className="w-full h-full border-none opacity-90 absolute inset-0"
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl flex gap-2.5 items-start text-xs text-slate-600 leading-relaxed">
                <HelpCircle size={16} className="text-blue-500 shrink-0 mt-0.5" />
                <p>
                  Our Gaborone desk is placed inside the technology corridor to route trade pipelines through secure Southern African channels easily.
                </p>
              </div>
            </div>

          </div>

        </div>

      </section>

    </div>
  );
};

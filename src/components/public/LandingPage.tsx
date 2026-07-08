/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  TrendingUp,
  Globe,
  Search,
  Award,
  Zap,
  Sparkles,
  DollarSign,
  FileText,
  Check,
  Truck,
  Box,
  HelpCircle,
  Send,
  Star,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  Layers,
  Activity,
  UserCheck,
  Factory
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

interface LandingPageProps {
  onStartRFQ: () => void;
  onLogin: () => void;
  onNavigateToProducts?: () => void;
  onNavigateToAbout?: () => void;
  onNavigateToRequestQuote?: () => void;
  onNavigateToHome?: () => void;
  onNavigateToBecomeSupplier?: () => void;
  onNavigateToContact?: () => void;
  onNavigateToAdmin?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onStartRFQ, 
  onLogin,
  onNavigateToProducts,
  onNavigateToAbout,
  onNavigateToRequestQuote,
  onNavigateToHome,
  onNavigateToBecomeSupplier,
  onNavigateToContact,
  onNavigateToAdmin
}) => {
  // Navigation states
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Carousel & UI states
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    country: 'United States',
    subject: 'RFQ Inquiry',
    message: ''
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Typewriter effect for Hero Title
  const fullHeadline = "Your Trusted Global Sourcing Partner";
  const [typedHeadline, setTypedHeadline] = useState("");
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedHeadline(fullHeadline.slice(0, index + 1));
      index++;
      if (index >= fullHeadline.length) {
        clearInterval(interval);
      }
    }, 75);
    return () => clearInterval(interval);
  }, []);

  // Monitor scroll for glassmorphism and progress bar
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);

      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(window.scrollY / totalScroll);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-play Testimonials Carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Smooth scroll helper
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      setIsMobileMenuOpen(false);
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle Newsletter Submission
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;

    setNewsletterSubmitting(true);
    try {
      const subscriberId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const subscriberDoc = {
        email: newsletterEmail,
        subscribedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'newsletter_subscribers', subscriberId), subscriberDoc);
      setNewsletterSuccess(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSuccess(false), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'newsletter_subscribers');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  // Handle Contact Form Submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;

    setContactSubmitting(true);
    try {
      const contactId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const contactDoc = {
        ...contactForm,
        submittedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'contacts', contactId), contactDoc);
      
      // Simulated cloud function email trigger notification to topzerosourcing@gmail.com
      console.log(`[Notification Engine] Dispatched email notification to topzerosourcing@gmail.com for inquiry: ${contactForm.subject}`);
      
      setContactSuccess(true);
      setContactForm({
        name: '',
        email: '',
        company: '',
        phone: '',
        country: 'United States',
        subject: 'RFQ Inquiry',
        message: ''
      });
      setTimeout(() => setContactSuccess(false), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'contacts');
    } finally {
      setContactSubmitting(false);
    }
  };

  // Data declarations
  const services = [
    {
      title: "Product Sourcing",
      description: "Direct manufacturing spec matching and custom factory identification globally.",
      icon: <Search className="w-6 h-6 text-blue-500" />
    },
    {
      title: "Supplier Verification",
      description: "On-site plant audits, credential inspections, and rigorous background checks.",
      icon: <ShieldCheck className="w-6 h-6 text-emerald-500" />
    },
    {
      title: "Quality Control",
      description: "Strict ISO standard compliance audits, pre-shipment inspections, and reporting.",
      icon: <Award className="w-6 h-6 text-amber-500" />
    },
    {
      title: "Logistics Optimization",
      description: "Complete ocean/air freight booking, custom clearance matching, and tracking.",
      icon: <Truck className="w-6 h-6 text-indigo-500" />
    },
    {
      title: "Custom Packaging",
      description: "Industrial grade raw material wrapping and dynamic consumer packaging design.",
      icon: <Box className="w-6 h-6 text-purple-500" />
    },
    {
      title: "Market Research",
      description: "Comprehensive localized manufacturing index analyses and cost trend mapping.",
      icon: <Activity className="w-6 h-6 text-rose-500" />
    }
  ];

  const valueProps = [
    {
      title: "Verified Suppliers Only",
      description: "Every factory passes standard compliance filters, verifying quality control certifications and plant capabilities directly.",
      icon: <UserCheck className="w-8 h-8 text-blue-500" />,
      alignLeft: true
    },
    {
      title: "Highly Competitive Pricing",
      description: "Maximize sourcing margins by dealing directly with direct manufacturers, bypassing broker marks and distribution premiums.",
      icon: <DollarSign className="w-8 h-8 text-emerald-500" />,
      alignLeft: false
    },
    {
      title: "End-to-End Managed Service",
      description: "We orchestrate the entire procurement funnel—from raw requirements specification validation to local port landing.",
      icon: <Layers className="w-8 h-8 text-purple-500" />,
      alignLeft: true
    },
    {
      title: "Seamless Global Reach",
      description: "Vast networks spanning Europe, Asia, Latin America, and North America, ensuring highly secure industrial pipelines.",
      icon: <Globe className="w-8 h-8 text-amber-500" />,
      alignLeft: false
    }
  ];

  const categories = [
    { name: "Agriculture", icon: "🌾", count: "48 verified factories" },
    { name: "Food & Beverage", icon: "🍎", count: "62 verified factories" },
    { name: "Construction Materials", icon: "🧱", count: "39 verified factories" },
    { name: "Chemicals", icon: "🧪", count: "27 verified factories" },
    { name: "Packaging Supplies", icon: "📦", count: "54 verified factories" },
    { name: "Textiles & Apparel", icon: "🧵", count: "81 verified factories" },
    { name: "Machinery & Tooling", icon: "⚙️", count: "43 verified factories" }
  ];

  const industries = [
    "Industrial Manufacturing", "FMCG Sourcing", "E-Commerce Logistics", "Building Materials", 
    "Agricultural Supplies", "Automotive Assembly", "Eco-friendly Packaging", "High-tech Hardware",
    "Commercial Textiles", "Specialty Chemicals"
  ];

  const timelineSteps = [
    {
      step: "01",
      title: "Submit Sourcing Spec",
      description: "Input specifications, materials, regulatory parameters, and quantity parameters in our digital RFQ form.",
      icon: <FileText className="w-5 h-5 text-white" />
    },
    {
      step: "02",
      title: "We Match & Source",
      description: "We screen top tier-1 manufacturers in our global verified database to source ideal capabilities.",
      icon: <Search className="w-5 h-5 text-white" />
    },
    {
      step: "03",
      title: "Compare Bids & Analyze",
      description: "Use our comparative AI workspace to analyze raw compliance, logistics buffers, and unit costs.",
      icon: <TrendingUp className="w-5 h-5 text-white" />
    },
    {
      step: "04",
      title: "Secure Port Delivery",
      description: "Award bids, contract direct factory tooling, and track active container shipping to your warehouse.",
      icon: <CheckCircle className="w-5 h-5 text-white" />
    }
  ];

  const testimonials = [
    {
      text: "TopZero transformed our manufacturing supply chain. We migrated our specialty textiles spec from legacy agents and consolidated factory pricing inside 48 hours. Zero defects across our first 10,000 units.",
      author: "Sarah Jenkins",
      company: "Moderna Textiles Group",
      rating: 5
    },
    {
      text: "The compliance mapping and AI analysis tools saved us countless hours during our packaging audit. Discovering certified sustainable plants directly gave us a tremendous edge in the European market.",
      author: "Marcello Russo",
      company: "BioPack Solutions Inc.",
      rating: 5
    },
    {
      text: "Excellent service. We manage heavy machinery assembly components across three global hubs. TopZero's verification and on-site factory audits secure the precise quality margins we expect.",
      author: "Kenji Tanaka",
      company: "AeroMechanics S.A.",
      rating: 5
    }
  ];

  const faqs = [
    {
      q: "How does TopZero screen global manufacturers?",
      a: "Our compliance teams perform direct, on-site plant inspections. We check active ISO compliance certificates, verify operational machinery capacity, review material trace reports, and run rigorous legal audits before granting Verified status."
    },
    {
      q: "What are your standard Minimum Order Quantities (MOQs)?",
      a: "Because we connect you directly with primary, tier-1 industrial manufacturers rather than trading brokers, MOQs scale depending on the category. However, we negotiate flexible, modular trial limits for initial compliance runs."
    },
    {
      q: "What payment terms do you accommodate?",
      a: "Standard transactions utilize standard international letters of credit, escrow locks, or flexible 30% deposit / 70% post-QA shipping terms. All terms are fully compared and cataloged side-by-side in our client dashboard."
    },
    {
      q: "How are custom packaging and raw specifications handled?",
      a: "During the RFQ wizard, you can upload absolute precision engineering blueprints, materials spec sheets, and exact custom packaging requirements. Our engineering team assists factories in matching tooling criteria."
    },
    {
      q: "What logistics support do you guarantee?",
      a: "We work directly with prominent freight forwarders to facilitate complete ocean, air, and dry-cargo logistics, covering all export paperwork, custom duty matching, and dynamic container tracking to your port."
    },
    {
      q: "How is strict quality control (QC) validated?",
      a: "We deploy neutral, certified third-party inspection firms (such as SGS or TÜV) to audit and document random batch samples before container loading. Inspection reports are synchronized in real-time."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-500 selection:text-white">
      
      {/* Scroll Progress Bar */}
      <div 
        className="fixed top-0 left-0 right-0 h-1 bg-blue-600 z-50 origin-left"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* HEADER NAVBAR */}
      <header className={`fixed top-0 left-0 right-0 h-16 z-40 transition-all duration-300 ${
        isScrolled ? 'bg-slate-900/90 backdrop-blur-md shadow-lg border-b border-slate-800 text-white' : 'bg-transparent text-white'
      }`}>
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { if (onNavigateToHome) onNavigateToHome(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white text-base tracking-tight shadow-md shadow-blue-500/20">
              TZ
            </div>
            <span className="font-extrabold text-lg tracking-tight uppercase">
              TopZero <span className="font-light opacity-85 text-xs tracking-wider lowercase">sourcing</span>
            </span>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold">
            <button onClick={() => { if (onNavigateToHome) onNavigateToHome(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">Home</button>
            <button onClick={() => { if (onNavigateToProducts) onNavigateToProducts(); else scrollToSection('categories'); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">Products</button>
            <button onClick={() => { if (onNavigateToRequestQuote) onNavigateToRequestQuote(); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">Request a Quote</button>
            <button onClick={() => { if (onNavigateToBecomeSupplier) onNavigateToBecomeSupplier(); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">Become a Supplier</button>
            <button onClick={() => { if (onNavigateToAbout) onNavigateToAbout(); else scrollToSection('why-choose-us'); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">About Us</button>
            <button onClick={() => { if (onNavigateToContact) onNavigateToContact(); else scrollToSection('contact'); }} className="hover:text-blue-500 transition-colors cursor-pointer text-slate-300">Contact</button>
          </nav>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <button 
              onClick={onLogin} 
              className="text-sm font-semibold hover:text-blue-400 transition-colors cursor-pointer px-3 py-1.5"
            >
              Supplier Portal
            </button>
            <button 
              onClick={onNavigateToRequestQuote || onStartRFQ} 
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/10 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Zap size={14} className="fill-white" /> Request a Quote
            </button>
          </div>

          {/* Mobile hamburger button */}
          <button 
            className="lg:hidden p-2 rounded-lg hover:bg-slate-800 transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-0 right-0 bg-slate-900 border-b border-slate-800 text-white p-6 lg:hidden flex flex-col gap-5 shadow-2xl"
            >
              <button onClick={() => { if (onNavigateToHome) onNavigateToHome(); else window.scrollTo({ top: 0, behavior: 'smooth' }); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">Home</button>
              <button onClick={() => { if (onNavigateToProducts) onNavigateToProducts(); else scrollToSection('categories'); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">Products</button>
              <button onClick={() => { if (onNavigateToRequestQuote) onNavigateToRequestQuote(); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">Request a Quote</button>
              <button onClick={() => { if (onNavigateToBecomeSupplier) onNavigateToBecomeSupplier(); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">Become a Supplier</button>
              <button onClick={() => { if (onNavigateToAbout) onNavigateToAbout(); else scrollToSection('why-choose-us'); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">About Us</button>
              <button onClick={() => { if (onNavigateToContact) onNavigateToContact(); else scrollToSection('contact'); setIsMobileMenuOpen(false); }} className="text-left font-bold text-lg border-b border-slate-800 pb-2">Contact</button>
              <div className="flex flex-col gap-3 pt-4">
                <button onClick={() => { onLogin(); setIsMobileMenuOpen(false); }} className="w-full text-center py-2.5 border border-slate-700 rounded-xl font-bold hover:bg-slate-800">Supplier Portal</button>
                <button onClick={() => { if (onNavigateToRequestQuote) onNavigateToRequestQuote(); else onStartRFQ(); setIsMobileMenuOpen(false); }} className="w-full bg-blue-600 text-center py-2.5 rounded-xl font-bold hover:bg-blue-500 flex items-center justify-center gap-2"><Zap size={15} /> Request a Quote</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. HERO BANNER */}
      <section className="relative min-h-[92vh] md:min-h-screen bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-slate-900 text-white flex items-center justify-center px-6 overflow-hidden pt-16">
        
        {/* Floating abstract decorative shapes */}
        <motion.div 
          animate={{ rotate: 360, y: [0, 40, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none"
        />
        <motion.div 
          animate={{ rotate: -360, y: [0, -30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-36 -right-24 w-120 h-120 rounded-full bg-purple-600/10 blur-3xl pointer-events-none"
        />

        {/* Diagonal Tech-Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35" />

        <div className="relative max-w-5xl mx-auto text-center space-y-8 z-10">
          
          {/* Tagline Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-blue-400 font-mono tracking-widest uppercase mx-auto"
          >
            <ShieldCheck size={14} /> Zero-Risk Global Sourcing Network
          </motion.div>

          {/* Main Headline with Typewriter Anim */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight min-h-[120px] sm:min-h-[160px] flex items-center justify-center">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-blue-400">
              {typedHeadline}
              <span className="text-blue-500 animate-pulse ml-1 border-r-4 border-blue-500">&nbsp;</span>
            </span>
          </h1>

          {/* Subheading */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            We connect enterprise international buyers with verified manufacturers worldwide. Streamline specifications compliance, analyze risk indexes, and optimize freight.
          </motion.p>

          {/* Call To Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-4"
          >
            <button
              onClick={onStartRFQ}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap size={16} /> Request a Quote
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="w-full sm:w-auto border border-slate-700 text-slate-200 hover:bg-slate-800 font-extrabold text-sm uppercase tracking-wider px-8 py-3.5 rounded-xl transition-all cursor-pointer"
            >
              Contact Us
            </button>
          </motion.div>

          {/* Trust Anchors Stats */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 max-w-4xl mx-auto border-t border-slate-800 mt-16"
          >
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white">12,400+</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Vetted Plants</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-400">140+</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Countries</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white">12 Hrs</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Match Time</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400">$1.6B+</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sourced Value</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SERVICES SECTION */}
      <section id="services" className="py-24 px-6 bg-white dark:bg-slate-950 scroll-mt-16">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Our Services</h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              End-to-End International Sourcing Core
            </p>
            <p className="text-slate-500">
              We manage every dimension of supply chain logistics, ensuring specifications match and compliance checklists clear.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8, scale: 1.01 }}
                className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4 hover:shadow-md transition-all duration-300"
              >
                <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center shadow-sm">
                  {svc.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{svc.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{svc.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US SECTION */}
      <section id="why-choose-us" className="py-24 px-6 bg-slate-50 border-y border-slate-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Competitive Edge</h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Sourcing Orchestrated for Modern Enterprise
            </p>
            <p className="text-slate-500">
              Ditch fragile broker relationships. TopZero locks down transparency, compliance, and guaranteed direct pricing.
            </p>
          </div>

          <div className="space-y-16">
            {valueProps.map((prop, idx) => (
              <div 
                key={idx}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                  prop.alignLeft ? '' : 'lg:flex-row-reverse'
                }`}
              >
                <div className={`lg:col-span-6 space-y-6 ${prop.alignLeft ? 'lg:order-1' : 'lg:order-2'}`}>
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                    {prop.icon}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{prop.title}</h3>
                  <p className="text-slate-500 leading-relaxed text-base">{prop.description}</p>
                  <ul className="space-y-2 text-sm text-slate-600 font-medium">
                    <li className="flex items-center gap-2"><Check size={16} className="text-blue-500" /> Complete compliance certifications validation</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-blue-500" /> Direct-from-plant pricing agreements</li>
                  </ul>
                </div>
                <div className={`lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex items-center justify-center min-h-[260px] ${
                  prop.alignLeft ? 'lg:order-2' : 'lg:order-1'
                }`}>
                  <div className="w-full max-w-md bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <span className="text-xs font-bold font-mono text-slate-500 uppercase">Verification Log</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">PASSED</span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-slate-200 rounded w-3/4" />
                      <div className="h-2 bg-slate-200 rounded w-1/2" />
                      <div className="h-2 bg-slate-200 rounded w-5/6" />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px]">⚙️</div>
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">🛡️</div>
                      <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-[10px]">📦</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRODUCTS WE SOURCE */}
      <section id="categories" className="py-24 px-6 bg-white scroll-mt-16">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Product Categories</h2>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Primary Industrial Materials We Handle
              </p>
            </div>
            <button 
              onClick={onStartRFQ} 
              className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-500 cursor-pointer"
            >
              Start specific requirement spec <ArrowRight size={16} />
            </button>
          </div>

          {/* Horizontal Scrolling category cards */}
          <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
            {categories.map((cat, idx) => (
              <div 
                key={idx}
                className="flex-shrink-0 w-64 bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:border-blue-300 hover:shadow-md transition-all duration-300 select-none cursor-pointer"
              >
                <div className="text-4xl">{cat.icon}</div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">{cat.name}</h3>
                  <p className="text-xs font-mono text-slate-500 mt-1">{cat.count}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 mt-2">
                  <span>Inquire catalog</span> <ArrowRight size={12} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INDUSTRIES */}
      <section className="py-16 px-6 bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <h3 className="text-xs font-bold uppercase tracking-widest text-blue-400 font-mono">Target Industries</h3>
          <p className="text-2xl font-bold tracking-tight">Sourcing Pipelines Built for Specialized Sectors</p>
          <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
            {industries.map((ind, idx) => (
              <motion.span
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm font-semibold cursor-default transition-colors text-slate-300 hover:text-white"
              >
                {ind}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS timeline */}
      <section className="py-24 px-6 bg-white scroll-mt-16">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Operations Pipeline</h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Four Steps to Guaranteed Delivery
            </p>
          </div>

          <div className="relative border-l-2 border-slate-100 pl-8 ml-4 sm:ml-6 space-y-12">
            {timelineSteps.map((step, idx) => (
              <div key={idx} className="relative">
                {/* timeline dot indicator */}
                <span className="absolute -left-14 top-1 w-10 h-10 rounded-full bg-blue-600 border-4 border-white flex items-center justify-center font-bold text-white text-xs shadow-md shadow-blue-600/20">
                  {step.icon}
                </span>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-600 font-mono uppercase tracking-widest">Step {step.step}</span>
                    <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
                  </div>
                  <p className="text-slate-500 max-w-2xl leading-relaxed text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS CAROUSEL */}
      <section className="py-24 px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto space-y-12 text-center">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Client Endorsements</h2>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900">Tested and Vouched For</p>

          <div className="relative min-h-[220px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {testimonials.map((t, idx) => {
                if (idx !== activeTestimonial) return null;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-center gap-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-lg sm:text-xl font-medium text-slate-800 leading-relaxed max-w-3xl mx-auto italic">
                      "{t.text}"
                    </p>
                    <div>
                      <p className="font-extrabold text-slate-900">{t.author}</p>
                      <p className="text-xs text-slate-500 font-mono uppercase mt-0.5">{t.company}</p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`w-3 h-3 rounded-full cursor-pointer transition-all ${
                  i === activeTestimonial ? 'bg-blue-600 w-6' : 'bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section id="faq" className="py-24 px-6 bg-white border-t border-slate-200 scroll-mt-16">
        <div className="max-w-3xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Inquiry Center</h2>
            <p className="text-3xl font-extrabold tracking-tight text-slate-900">Frequently Asked Questions</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 bg-slate-50 flex items-center justify-between font-bold text-slate-900 text-left cursor-pointer hover:bg-slate-100/50"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden bg-white border-t border-slate-100"
                      >
                        <p className="p-6 text-sm text-slate-500 leading-relaxed">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. CONTACT FORM SECTION */}
      <section id="contact" className="py-24 px-6 bg-slate-50 border-t border-slate-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600 font-mono">Inquire Direct</h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Submit Sourcing Specification Requirements
            </p>
            <p className="text-slate-500">
              Let our logistics team matching desk evaluate your material profiles and factories options.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Contact Form card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
              <h3 className="text-xl font-extrabold text-slate-900">RFQ Inquiry Desk</h3>
              
              {contactSuccess ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h4 className="font-bold text-emerald-800 text-lg">Inquiry Successfully Dispatched</h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    Sourcing specification registered. Notification routed to topzerosourcing@gmail.com. We are matching standard plants.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Your Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Work Email *</label>
                      <input 
                        type="email" 
                        required 
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="john@company.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Company Name</label>
                      <input 
                        type="text" 
                        value={contactForm.company}
                        onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                        placeholder="Enterprise Holdings"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Phone Number</label>
                      <input 
                        type="text" 
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Country</label>
                      <select 
                        value={contactForm.country}
                        onChange={(e) => setContactForm({ ...contactForm, country: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      >
                        <option value="United States">United States</option>
                        <option value="Germany">Germany</option>
                        <option value="Japan">Japan</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Inquiry Subject *</label>
                      <input 
                        type="text" 
                        required 
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        placeholder="Material specimen check"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Detailed Requirements Spec *</label>
                    <textarea 
                      required 
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Please specify materials type, expected quantities volume, target pricing limits, and testing audit standard requirements."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={contactSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-extrabold text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {contactSubmitting ? 'Verifying Spec...' : (
                      <>
                        <Send size={15} /> Submit RFQ Inquiry
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Sidebar info */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Info Card */}
              <div className="bg-slate-900 text-white rounded-2xl p-8 space-y-6 border border-slate-800 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/10 rounded-full blur-xl" />
                
                <h3 className="text-lg font-bold">TopZero Global Sourcing</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Connecting enterprise buyers with direct manufacturing loops. We manage specifications mapping, regulatory quality compliance, and sea freight booking.
                </p>

                <div className="space-y-4 pt-4 border-t border-slate-800 text-xs text-slate-300">
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-blue-400 flex-shrink-0" />
                    <span>topzerosourcing@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={16} className="text-blue-400 flex-shrink-0" />
                    <span>+1 (800) 555-ZERO</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={16} className="text-blue-400 flex-shrink-0" />
                    <span>Enterprise Blvd, Ste 400, Wilmington, DE</span>
                  </div>
                </div>
              </div>

              {/* Verified Node Stat */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 text-left">
                <div className="flex items-center gap-2 text-emerald-600">
                  <ShieldCheck size={18} />
                  <span className="font-extrabold text-xs uppercase tracking-wider font-mono">Audit Standard Integrity</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  All submissions are mapped and screened through our compliance check registry automatically. 
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 10. CTA BANNER */}
      <section className="py-20 px-6 bg-[#0F172A] text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-purple-900/20 opacity-40 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto space-y-6 z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Zero-Out Sourcing Risk?
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Verify raw materials specifications, cross-check compliance certifications, and catalog bids side-by-side.
          </p>
          <div className="pt-4">
            <button
              onClick={onStartRFQ}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Zap size={16} /> Request Sourcing Spec Quote
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 text-xs py-16 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Logo & Info column */}
          <div className="md:col-span-4 space-y-4 text-left">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-black text-white text-xs">
                TZ
              </div>
              <span className="font-extrabold text-white uppercase tracking-wider">TopZero</span>
            </div>
            <p className="text-slate-500 leading-relaxed max-w-xs">
              Premier international sourcing workspace connecting enterprise buyers directly to verified plants and raw material mills.
            </p>
            <div className="flex gap-4 pt-2">
              <button className="hover:text-white"><Globe size={16} /></button>
              <button className="hover:text-white"><Mail size={16} /></button>
              <button className="hover:text-white"><Phone size={16} /></button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-4 text-left">
            <h4 className="font-bold text-white uppercase tracking-wider text-[10px]">Solutions</h4>
            <div className="flex flex-col gap-2.5 text-slate-500">
              <button onClick={() => scrollToSection('services')} className="text-left hover:text-white cursor-pointer">Product Sourcing</button>
              <button onClick={() => scrollToSection('why-choose-us')} className="text-left hover:text-white cursor-pointer">Supplier Audit</button>
              <button onClick={() => scrollToSection('categories')} className="text-left hover:text-white cursor-pointer">Sourcing Catalog</button>
              <button onClick={() => scrollToSection('faq')} className="text-left hover:text-white cursor-pointer">Operations FAQ</button>
            </div>
          </div>

          <div className="md:col-span-2 space-y-4 text-left">
            <h4 className="font-bold text-white uppercase tracking-wider text-[10px]">Contact Email</h4>
            <p className="text-slate-500 select-all font-mono">
              topzerosourcing@gmail.com
            </p>
          </div>

          {/* Newsletter signup form */}
          <div className="md:col-span-4 space-y-4 text-left">
            <h4 className="font-bold text-white uppercase tracking-wider text-[10px]">Newsletter Subscription</h4>
            <p className="text-slate-500 leading-relaxed">
              Recieve quarterly pricing index forecasts and compliance audit news.
            </p>
            
            {newsletterSuccess ? (
              <div className="px-3 py-2 bg-emerald-950/40 border border-emerald-800 text-emerald-400 rounded-lg text-[11px] font-semibold">
                Success! Subscribed to pricing updates.
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input 
                  type="email" 
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-xs flex-grow focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                />
                <button 
                  type="submit"
                  disabled={newsletterSubmitting}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold text-xs uppercase cursor-pointer"
                >
                  {newsletterSubmitting ? '...' : 'Sign Up'}
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-600 text-[10px]">
          <span>© 2026 TopZero Sourcing Technologies. All rights reserved.</span>
          <div className="flex gap-4">
            <span>Enterprise Terms</span>
            <span>Privacy Standard</span>
            {onNavigateToAdmin && (
              <button 
                onClick={onNavigateToAdmin} 
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300 transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                Admin Portal
              </button>
            )}
          </div>
        </div>
      </footer>

    </div>
  );
};

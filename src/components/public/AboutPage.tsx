/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Award, 
  Compass, 
  Users, 
  ChevronRight, 
  CheckCircle, 
  ShieldCheck, 
  Clock, 
  Globe, 
  TrendingUp, 
  MapPin, 
  Building,
  Target,
  FileCheck
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen pb-24">
      
      {/* 1. HERO HERO SECTION */}
      <section className="bg-[#0F172A] text-white py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-25" />
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono tracking-widest text-blue-400 uppercase">
            Est. 2026 • TopZero Sourcing
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Connecting Global Demand with Verified Supply
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            We are buy-side sourcing agents committed to bringing transparency, rigor, and compliance to international supply chains. Based in Gaborone, Botswana with a worldwide network.
          </p>
        </div>
      </section>

      {/* 2. STATS SECTION (BENTO GRID STYLE) */}
      <section className="max-w-7xl mx-auto px-6 -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md text-left space-y-2"
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 font-mono">2026</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Year Established</div>
            <p className="text-xs text-slate-500">Built to handle next-generation trade protocols.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md text-left space-y-2"
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono">12,000+</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Audited Factories</div>
            <p className="text-xs text-slate-500">Vetted plants matching ISO, CE, and FDA rules.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md text-left space-y-2"
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-mono">45+</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Countries Covered</div>
            <p className="text-xs text-slate-500">Securing supply lanes across Americas, EU, Asia & Africa.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md text-left space-y-2"
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 font-mono">&lt; 24hr</div>
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Average Match Time</div>
            <p className="text-xs text-slate-500">Direct algorithmic matching for instant negotiation.</p>
          </motion.div>

        </div>
      </section>

      {/* 3. MISSION, VISION, VALUES */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">Our Philosophy</span>
            <h2 className="text-2xl sm:text-3.5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Zero-Complexity, Absolute Integrity
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              International procurement is frequently bottlenecked by non-compliant suppliers, hidden markups, and communication black holes. At TopZero Sourcing, our absolute focus is to create frictionless, clean paths. 
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              By acting as dedicated buy-side representatives, we do not markup factory rates. Instead, we represent your interest at the factory floor, ensuring you receive true manufacturer pricing alongside verified lab analysis certifications.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit">
                <Target size={20} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">Our Sourcing Mission</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                To zero-out the complexities of international trade and supply chain operations, delivering secure, transparent, and direct pathways from premium factories to global buyers.
              </p>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit">
                <Compass size={20} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">Our Strategic Vision</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                To stand as the absolute global standard of digital procurement and QA, championing reliable, compliant, and frictionless bento-structured trade operations.
              </p>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4 sm:col-span-2">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">Core Organizational Values</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">Absolute Transparency</p>
                  <p className="text-[11px] text-slate-500">Direct factory rates, audited contracts, zero markups.</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">QA Rigor & Compliance</p>
                  <p className="text-[11px] text-slate-500">Every plant audited; certifications verified in detail.</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">Collaborative Speed</p>
                  <p className="text-[11px] text-slate-500">Instant database lookups and swift negotiation cycles.</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. PROCESS TIMELINE */}
      <section className="bg-slate-900 text-white py-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center space-y-16 relative">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-15 pointer-events-none" />
          
          <div className="space-y-3 relative z-10">
            <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-bold">Operation Matrix</span>
            <h2 className="text-2xl sm:text-3.5xl font-extrabold tracking-tight">How Sourcing Works</h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto">
              Our 4-stage operational blueprint safeguards your funds, verifies product specifications, and ensures smooth customs container clearances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10 text-left">
            
            <div className="space-y-4 p-6 bg-slate-950/60 border border-slate-850 rounded-2xl relative">
              <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-mono font-bold text-xs text-white">
                01
              </div>
              <h3 className="font-extrabold text-base text-white pt-2">Spec Intake & Analysis</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Submit precise technical drawings, material grades, and container quantity thresholds. Our intake desk logs and prepares your bidding specifications.
              </p>
            </div>

            <div className="space-y-4 p-6 bg-slate-950/60 border border-slate-850 rounded-2xl relative">
              <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-mono font-bold text-xs text-white">
                02
              </div>
              <h3 className="font-extrabold text-base text-white pt-2">Supplier Qualification</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                We match your RFQ requirements with certified manufacturers. Our regional auditors check business licenses, production capacity, and ISO certs.
              </p>
            </div>

            <div className="space-y-4 p-6 bg-slate-950/60 border border-slate-850 rounded-2xl relative">
              <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-mono font-bold text-xs text-white">
                03
              </div>
              <h3 className="font-extrabold text-base text-white pt-2">Bid Negotiation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive side-by-side comparative quotes detailing exact unit prices, shipping logistics costs, lead times, and compliant payment models.
              </p>
            </div>

            <div className="space-y-4 p-6 bg-slate-950/60 border border-slate-850 rounded-2xl relative">
              <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-mono font-bold text-xs text-white">
                04
              </div>
              <h3 className="font-extrabold text-base text-white pt-2">Inspection & Load</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Third-party QA inspects products before container loading. We verify packing specifications, secure Bills of Lading, and monitor shipping routes.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. TEAM MEMBERS */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-left space-y-12">
        <div className="space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">Our Advisors</span>
          <h2 className="text-2xl sm:text-3.5xl font-extrabold text-slate-900 tracking-tight">Dedicated Sourcing Desks</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Meet the global supply chain specialists coordinating audits, price negotiations, and container clearances for our international buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="h-48 bg-slate-100 rounded-xl flex items-center justify-center text-4xl select-none">
              🤠
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900">Tshepo "TJ" Mogotsi</h3>
              <p className="text-xs text-blue-600 font-bold font-mono uppercase tracking-wider">Founding Partner / Sourcing Director</p>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin size={12} /> Botswana Sourcing Desk
              </p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Specialized in Southern African dry ports, regional industrial procurement, and coordinate complex trade corridors for agricultural commodities.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="h-48 bg-slate-100 rounded-xl flex items-center justify-center text-4xl select-none">
              👩‍💼
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900">Mei-Ling Chen</h3>
              <p className="text-xs text-blue-600 font-bold font-mono uppercase tracking-wider">Compliance Principal</p>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin size={12} /> Asia-Pacific Desk
              </p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Vast experience in machinery, tooling quality-assurance audits. Vets factory lines for safety conformity standards (CE, UL, RoHS).
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="h-48 bg-slate-100 rounded-xl flex items-center justify-center text-4xl select-none">
              👨‍💼
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900">Alexander Becker</h3>
              <p className="text-xs text-blue-600 font-bold font-mono uppercase tracking-wider">Logistics & Freight Lead</p>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin size={12} /> European Desk
              </p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Coordinates maritime and rail routes, bulk grain handling logistics, customs tariff structures, and CIF container allocations.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};

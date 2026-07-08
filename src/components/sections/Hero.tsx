/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Globe, ShieldCheck, Factory, Zap } from 'lucide-react';
import { Button } from '../ui/Button';

interface HeroProps {
  onStartRFQ: () => void;
  onExploreCategories: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartRFQ, onExploreCategories }) => {
  return (
    <div className="relative overflow-hidden bg-slate-950 text-white py-20 px-6 border-b border-slate-900">
      {/* Grid Overlay background */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />
      
      <div className="relative max-w-5xl mx-auto text-center space-y-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950 border border-blue-800 text-xs text-blue-400 font-mono uppercase tracking-widest mx-auto">
          <ShieldCheck size={14} /> Verified global B2B networks
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-sans font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
          Sourcing Made <span className="text-blue-500">Zero-Risk</span>, From Spec to Shipment.
        </h1>

        {/* Subtitle */}
        <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          The premier B2B platform connecting global buyers with certified tier-1 manufacturers. Track requests, analyze regulatory risks, and auto-evaluate supplier bids instantly.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-4">
          <Button
            variant="primary"
            size="lg"
            className="w-full sm:w-auto"
            onClick={onStartRFQ}
            leftIcon={<Zap size={16} />}
          >
            Submit RFQ Now
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full sm:w-auto border-slate-800 text-slate-300 hover:bg-slate-900"
            onClick={onExploreCategories}
          >
            Explore Supplier Directory
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 max-w-4xl mx-auto border-t border-slate-900 mt-16">
          <div className="space-y-1">
            <p className="text-2xl md:text-3xl font-bold text-white">12,400+</p>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Vetted Suppliers</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl md:text-3xl font-bold text-blue-400">140+</p>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Countries Covered</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl md:text-3xl font-bold text-white">12 Hrs</p>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Average Match Time</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl md:text-3xl font-bold text-emerald-400">$1.6B+</p>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Sourced Capital</p>
          </div>
        </div>
      </div>
    </div>
  );
};

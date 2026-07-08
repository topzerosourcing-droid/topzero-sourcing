/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  AlertTriangle,
  UserCheck,
  Calendar,
  Layers,
  ChevronRight,
  TrendingDown,
  Clock,
  Sparkles,
  RefreshCw,
  Award,
  PlusCircle,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { RFQ, Quote, Supplier } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Spinner } from '../ui/Spinner';

interface RFQDashboardProps {
  rfqs: RFQ[];
  quotes: Quote[];
  onSelectRFQ: (rfq: RFQ) => void;
  onRunAiAnalysis: (rfqId: string) => Promise<void>;
  onCompareBids: (rfq: RFQ, selectedQuotes: Quote[]) => void;
  onStartRFQ?: () => void;
}

export const RFQDashboard: React.FC<RFQDashboardProps> = ({
  rfqs,
  quotes,
  onSelectRFQ,
  onRunAiAnalysis,
  onCompareBids,
  onStartRFQ
}) => {
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(rfqs[0]?.id || null);
  const [analyzingRfqId, setAnalyzingRfqId] = useState<string | null>(null);

  const selectedRfq = rfqs.find(r => r.id === selectedRfqId);
  const activeQuotes = quotes.filter(q => q.rfqId === selectedRfqId);

  const handleTriggerAnalysis = async (rfqId: string) => {
    setAnalyzingRfqId(rfqId);
    try {
      await onRunAiAnalysis(rfqId);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingRfqId(null);
    }
  };

  // Prepare chart data comparing bid prices vs target price
  const chartData = activeQuotes.map(q => ({
    name: q.supplierName.split(' ')[0], // short name
    Price: q.pricePerUnit,
    'Target Price': selectedRfq?.targetPrice || 0,
    'Lead Time (Days)': q.leadTimeDays,
  }));

  return (
    <div className="space-y-8 text-left">
      {/* Bento Grid Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Spend */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-900 p-5 shadow-sm flex flex-col justify-between min-h-[140px] hover:border-slate-300 dark:hover:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 text-blue-500 dark:text-blue-400">
            <TrendingUp size={16} />
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Total Spend Volume</span>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold tracking-tight font-sans text-slate-900 dark:text-slate-50">$1.24M</div>
            <div className="text-[11px] text-emerald-500 font-semibold font-mono flex items-center gap-1 mt-1">
              <span>↑ +12.4% vs last month</span>
            </div>
          </div>
        </div>

        {/* Card 2: Active RFQs */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-900 p-5 shadow-sm flex flex-col justify-between min-h-[140px] hover:border-slate-300 dark:hover:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 text-amber-500 dark:text-amber-400">
            <FileText size={16} />
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Active Requirements</span>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold tracking-tight font-sans text-slate-900 dark:text-slate-50">{rfqs.length}</div>
            <div className="text-[11px] text-slate-500 font-semibold font-mono mt-1">
              {quotes.length} total bids received
            </div>
          </div>
        </div>

        {/* Card 3: Supplier Health */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-900 p-5 shadow-sm flex flex-col justify-between min-h-[140px] hover:border-slate-300 dark:hover:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 text-emerald-500 dark:text-emerald-400">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Supplier Health</span>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold tracking-tight font-sans text-slate-900 dark:text-slate-50">98.4%</div>
            <div className="text-[11px] text-slate-500 font-semibold font-mono mt-1">
              214 on-time factory deliveries
            </div>
          </div>
        </div>

        {/* Card 4: Interactive Create / Info */}
        {onStartRFQ ? (
          <div
            onClick={onStartRFQ}
            className="bg-blue-600 dark:bg-blue-600 hover:bg-blue-500 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-center items-center gap-2 cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] select-none text-center min-h-[140px]"
          >
            <PlusCircle size={24} className="animate-pulse" />
            <span className="font-extrabold text-sm tracking-tight">Create New RFQ</span>
            <span className="text-[9px] uppercase tracking-widest opacity-80 font-mono">Draft Sourcing Spec</span>
          </div>
        ) : (
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center gap-2 text-blue-400">
              <Sparkles size={16} />
              <span className="text-[10px] font-bold uppercase tracking-wider font-mono">System Integrity</span>
            </div>
            <div className="mt-3">
              <div className="text-xs text-slate-300 font-medium leading-relaxed">
                Enterprise Sourcing Node: API Stable and Firebase Synchronized
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: List of RFQs */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-sans font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-xs">
              Sourcing Folders
            </h3>
            <span className="text-xs font-mono text-slate-400">Select to monitor</span>
          </div>

          <div className="space-y-3">
            {rfqs.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-xs font-mono text-slate-400">No active RFQs. Post a requirement to start.</p>
              </div>
            ) : (
              rfqs.map(rfq => {
                const isSelected = selectedRfqId === rfq.id;
                const rfqQuotesCount = quotes.filter(q => q.rfqId === rfq.id).length;
                return (
                  <button
                    key={rfq.id}
                    onClick={() => setSelectedRfqId(rfq.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col space-y-3 ${
                      isSelected
                        ? 'bg-slate-50 dark:bg-slate-900 border-slate-900 dark:border-slate-700 shadow-sm'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 hover:border-slate-300 dark:hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-50 line-clamp-1">{rfq.title}</p>
                      <Badge variant={rfq.status === 'active' ? 'success' : 'secondary'}>{rfq.status}</Badge>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Layers size={12} /> {rfq.quantity.toLocaleString()} {rfq.unit}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {rfqQuotesCount} Bids
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Columns: Active RFQ details and Recharts analysis */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRfq ? (
            <div className="space-y-6">
              {/* Selected RFQ Header */}
              <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850 p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">{selectedRfq.title}</h2>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">Category: {selectedRfq.category} • Target unit price: ${selectedRfq.targetPrice.toFixed(2)}</p>
                  </div>
                  
                  {/* Run AI Risk Check */}
                  {!selectedRfq.aiAnalysis ? (
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={analyzingRfqId === selectedRfq.id}
                      onClick={() => handleTriggerAnalysis(selectedRfq.id)}
                      leftIcon={<Sparkles size={14} />}
                      className="bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 dark:text-white"
                    >
                      Assess Compliance with AI
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedRfq.aiAnalysis.riskScore === 'low' ? 'success' : selectedRfq.aiAnalysis.riskScore === 'medium' ? 'warning' : 'danger'}>
                        AI RISK: {selectedRfq.aiAnalysis.riskScore.toUpperCase()}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTriggerAnalysis(selectedRfq.id)}
                        leftIcon={<RefreshCw size={12} />}
                        className="text-slate-400 hover:text-slate-600 p-1.5"
                      />
                    </div>
                  )}
                </div>

                {/* AI Analysis Result Board */}
                {selectedRfq.aiAnalysis && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50/40 dark:bg-slate-900/40 rounded-xl p-4 border border-blue-100/40 dark:border-slate-800">
                    <div className="space-y-3 text-sm">
                      <p className="font-bold text-blue-950 dark:text-blue-300 text-xs uppercase tracking-wider font-sans flex items-center gap-1.5">
                        <Sparkles size={14} className="text-blue-500" /> Procurement Risk Audit
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {selectedRfq.aiAnalysis.riskExplanation}
                      </p>
                      <div className="space-y-1 pt-2">
                        <p className="font-bold text-[11px] uppercase tracking-wider text-slate-500 font-sans">Negotiation Advice</p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {selectedRfq.aiAnalysis.sourcingTips.slice(0, 2).map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="font-bold text-blue-950 dark:text-blue-300 text-xs uppercase tracking-wider font-sans flex items-center gap-1.5">
                        <Award size={14} className="text-blue-500" /> Required Inspections
                      </p>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {selectedRfq.aiAnalysis.complianceChecklist.map((chk, i) => (
                          <div key={i} className="bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-900 text-[11px] flex items-start gap-2">
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                              chk.passed ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            }`}>
                              {chk.passed ? 'PASS' : 'AUDIT'}
                            </span>
                            <div className="space-y-0.5 text-left">
                              <p className="font-bold text-slate-800 dark:text-slate-200">{chk.requirement}</p>
                              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{chk.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Scope of Work */}
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-400 uppercase tracking-wider">Specifications Scope</p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed italic">{selectedRfq.description}</p>
                </div>
              </div>

              {/* Bids Evaluation & Chart */}
              {activeQuotes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Recharts Column */}
                  <div className="md:col-span-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850 p-5 shadow-sm">
                    <p className="font-bold text-xs uppercase text-slate-400 tracking-wider mb-4">Supplier Quote Price Matrix</p>
                    <div className="h-60">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="name" fontSize={11} stroke="#94A3B8" />
                          <YAxis fontSize={11} stroke="#94A3B8" />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          <Bar dataKey="Price" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={35} />
                          <Bar dataKey="Target Price" fill="#10B981" radius={[4, 4, 0, 0]} barSize={35} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="bg-slate-950 text-white rounded-xl p-5 border border-slate-900 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Sourcing Verdicts</p>
                      <h4 className="font-extrabold text-sm leading-snug text-slate-100">Award contract using AI recommendation</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Compare lead times, specifications conformity, and shipping terms instantly using LLM side-by-side analysis.
                      </p>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full mt-4 bg-white text-slate-950 hover:bg-slate-150 dark:bg-white dark:text-slate-950 font-bold"
                      onClick={() => onCompareBids(selectedRfq, activeQuotes)}
                      rightIcon={<ChevronRight size={14} />}
                    >
                      Compare {activeQuotes.length} Quotes
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-8 border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Waiting for manufacturer responses...</p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Supplier matching requires some hours to collect verified responses. Standard quotes will populate automatically.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              <p className="text-sm font-mono text-slate-400">Select or post an RFQ to view parameters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

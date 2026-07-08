/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

// Form validation schema
const rfqSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long').max(100),
  category: z.string().min(2, 'Please select a valid sourcing category'),
  quantity: z.number().positive().min(1, 'Quantity must be at least 1'),
  unit: z.string().min(1, 'Please specify unit of measure'),
  targetPrice: z.number().positive().min(0.01, 'Target price must be at least 0.01'),
  deliveryDate: z.string().min(1, 'Delivery timeline is required'),
  description: z.string().min(15, 'Please provide more details (at least 15 characters) to help manufacturers price accurately').max(2000),
  complianceRequirements: z.array(z.string()).min(1, 'Select at least one compliance standard'),
});

type RFQFormData = z.infer<typeof rfqSchema>;

interface RFQWizardProps {
  onSubmitRFQ: (data: RFQFormData) => Promise<void>;
  onCancel: () => void;
}

const CATEGORIES = [
  'Consumer Electronics',
  'Industrial Parts & Machinery',
  'Apparel & Textiles',
  'Medical Devices & PPE',
  'Food & Beverages',
  'Packaging & Box Molds',
  'Raw Chemicals'
];

const UNITS = ['Pieces (pcs)', 'Kilograms (kg)', 'Metric Tons (MT)', 'Liters (L)', 'Sets'];

const COMPLIANCE_OPTIONS = [
  'ISO 9001 (Quality Management)',
  'CE Certification (Europe)',
  'FDA Approved (US Medical/Food)',
  'FCC Compliance (Electronics)',
  'RoHS Lead-Free Certified',
  'REACH Chemical Conformity',
  'OEKO-TEX Standard (Textiles)'
];

export const RFQWizard: React.FC<RFQWizardProps> = ({ onSubmitRFQ, onCancel }) => {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RFQFormData>({
    resolver: zodResolver(rfqSchema),
    defaultValues: {
      title: '',
      category: CATEGORIES[0],
      quantity: 1000,
      unit: UNITS[0],
      targetPrice: 5.50,
      deliveryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 60 days default
      description: '',
      complianceRequirements: [],
    }
  });

  const watchAll = watch();

  const handleNextStep = () => {
    // Basic step validation before moving forward
    if (step === 1) {
      if (!watchAll.title || watchAll.title.length < 5) return;
      if (!watchAll.quantity || watchAll.quantity <= 0) return;
      if (!watchAll.targetPrice || watchAll.targetPrice <= 0) return;
    }
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleToggleCompliance = (option: string) => {
    const current = watchAll.complianceRequirements || [];
    if (current.includes(option)) {
      setValue('complianceRequirements', current.filter(x => x !== option));
    } else {
      setValue('complianceRequirements', [...current, option]);
    }
  };

  const handleFormSubmit = async (data: RFQFormData) => {
    setSubmitting(true);
    try {
      await onSubmitRFQ(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md p-6 max-w-2xl mx-auto">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-900 pb-4">
        <div className="flex items-center gap-2">
          <Badge variant={step === 1 ? 'default' : 'secondary'}>1</Badge>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Basic Specs</span>
        </div>
        <div className="w-10 h-[1px] bg-slate-200 dark:bg-slate-800" />
        <div className="flex items-center gap-2">
          <Badge variant={step === 2 ? 'default' : 'secondary'}>2</Badge>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Compliance & Details</span>
        </div>
        <div className="w-10 h-[1px] bg-slate-200 dark:bg-slate-800" />
        <div className="flex items-center gap-2">
          <Badge variant={step === 3 ? 'default' : 'secondary'}>3</Badge>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Review & Submit</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* STEP 1: Specs */}
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Sourcing Specifications</h3>
            <p className="text-xs text-slate-500">Provide the basic metrics for your batch requirements.</p>

            <Input
              label="Request Title"
              placeholder="e.g. Bulk Polycarbonate Headphone Enclosures"
              error={errors.title?.message}
              {...register('title')}
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Category</label>
                <select
                  className="w-full h-10 px-3 py-1.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
                  {...register('category')}
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Unit of Measure</label>
                <select
                  className="w-full h-10 px-3 py-1.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
                  {...register('unit')}
                >
                  {UNITS.map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Required Quantity"
                type="number"
                error={errors.quantity?.message}
                {...register('quantity', { valueAsNumber: true })}
              />

              <Input
                label="Target Unit Price ($)"
                type="number"
                step="0.01"
                error={errors.targetPrice?.message}
                {...register('targetPrice', { valueAsNumber: true })}
              />
            </div>
          </div>
        )}

        {/* STEP 2: Compliance & Description */}
        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Compliance & Details</h3>
            
            <Input
              label="Detailed Specifications"
              isTextArea
              rows={4}
              placeholder="Detail specific physical properties, sizing tolerances, assembly needs, color requirements (e.g., Pantone), and delivery requirements..."
              error={errors.description?.message}
              {...register('description')}
            />

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Quality & Compliance Certificates Required
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COMPLIANCE_OPTIONS.map(opt => {
                  const isSelected = watchAll.complianceRequirements?.includes(opt);
                  return (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => handleToggleCompliance(opt)}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50 border-blue-500 text-blue-900 dark:bg-blue-950/40 dark:border-blue-600 dark:text-blue-300'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <CheckCircle2
                        size={14}
                        className={isSelected ? 'text-blue-500' : 'text-slate-300'}
                      />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {errors.complianceRequirements && (
                <p className="text-xs text-red-500 font-medium">{errors.complianceRequirements.message}</p>
              )}
            </div>

            <Input
              label="Required Ship-By Date"
              type="date"
              error={errors.deliveryDate?.message}
              {...register('deliveryDate')}
            />
          </div>
        )}

        {/* STEP 3: Review */}
        {step === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Review Your Sourcing Request</h3>
            
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-5 border border-slate-100 dark:border-slate-850 space-y-4 text-sm text-left">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Title</p>
                <p className="font-bold text-slate-900 dark:text-slate-100">{watchAll.title}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Category</p>
                  <p className="text-slate-800 dark:text-slate-200">{watchAll.category}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Volume Required</p>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold">{watchAll.quantity} {watchAll.unit}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Unit Price</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">${watchAll.targetPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ship-By Target</p>
                  <p className="text-slate-800 dark:text-slate-200 font-mono">{watchAll.deliveryDate}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Mandated Certifications</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(watchAll.complianceRequirements || []).map(c => (
                    <Badge key={c} variant="info">{c}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Scope of Work</p>
                <p className="text-slate-650 dark:text-slate-350 line-clamp-3 text-xs leading-relaxed italic">{watchAll.description}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 rounded-xl p-4 text-left">
              <ShieldCheck className="text-blue-500 mt-0.5 flex-shrink-0" size={18} />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-blue-950 dark:text-blue-300">Zero-Trust Supplier Verification</p>
                <p className="text-[11px] text-blue-800 dark:text-blue-400/80 leading-relaxed">
                  Upon submission, our automated risk audit and matchmaking systems analyze your compliance directives, auto-grading safety risks before suppliers see details.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-900 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={step === 1 ? onCancel : handlePrevStep}
            leftIcon={<ArrowLeft size={14} />}
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </Button>

          {step < 3 ? (
            <Button
              type="button"
              variant="primary"
              onClick={handleNextStep}
              rightIcon={<ArrowRight size={14} />}
            >
              Continue
            </Button>
          ) : (
            <Button
              type="submit"
              variant="success"
              isLoading={submitting}
              rightIcon={<CheckCircle2 size={14} />}
            >
              Post Request
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

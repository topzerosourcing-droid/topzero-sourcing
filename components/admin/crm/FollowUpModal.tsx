import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Bell, FileText, CheckCircle2 } from 'lucide-react';
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '@/src/lib/firebase';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: string;
  entityType: 'buyer' | 'supplier';
  entityName: string;
  onSaveSuccess?: () => void;
}

export default function FollowUpModal({
  isOpen,
  onClose,
  entityId,
  entityType,
  entityName,
  onSaveSuccess
}: FollowUpModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reminderType, setReminderType] = useState<'email' | 'in_app' | 'whatsapp' | 'both' | 'all'>('in_app');
  const [note, setNote] = useState('');
  const [linkedType, setLinkedType] = useState<'none' | 'quote' | 'deal'>('none');
  const [linkedId, setLinkedId] = useState('');
  const [availableQuotes, setAvailableQuotes] = useState<any[]>([]);
  const [availableDeals, setAvailableDeals] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Set defaults to today or tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDate(tomorrow.toISOString().split('T')[0]);
      setTime('09:00');
      setError(null);
      setNote('');
      setLinkedType('none');
      setLinkedId('');

      // Fetch quotes & deals for selection if linked
      fetchLinks();
    }
  }, [isOpen, entityId, entityType]);

  const fetchLinks = async () => {
    try {
      // Fetch available quotes/deals from Firestore to make selection easy
      const quotesSnap = await getDocs(collection(db, 'quotes'));
      const qList: any[] = [];
      quotesSnap.forEach(d => {
        const data = d.data();
        if (data.buyerId === entityId || data.companyId === entityId) {
          qList.push({ id: d.id, ...data });
        }
      });
      setAvailableQuotes(qList);

      const dealsSnap = await getDocs(collection(db, 'deals'));
      const dList: any[] = [];
      dealsSnap.forEach(d => {
        const data = d.data();
        if (data.buyerId === entityId || data.companyId === entityId) {
          dList.push({ id: d.id, ...data });
        }
      });
      setAvailableDeals(dList);
    } catch (err) {
      console.error('Error fetching links:', err);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !note.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const scheduledDateTime = new Date(`${date}T${time}`);
      const adminUser = auth.currentUser;

      const followUpData = {
        entityId,
        entityType,
        entityName,
        scheduledDate: scheduledDateTime.toISOString(),
        reminderType,
        note: note.trim(),
        status: scheduledDateTime.getTime() < Date.now() ? 'overdue' : 'pending',
        createdBy: adminUser?.email || 'admin@topzero.com',
        createdByName: adminUser?.displayName || 'TopZero Sourcing',
        linkedType: linkedType !== 'none' ? linkedType : null,
        linkedId: linkedType !== 'none' ? linkedId : null,
        createdAt: new Date().toISOString()
      };

      // Add to Firestore collection
      await addDoc(collection(db, 'follow_ups'), followUpData);

      // Log in crm_entries
      await addDoc(collection(db, 'crm_entries'), {
        entityId,
        entityType,
        entryType: 'follow_up',
        content: `Scheduled follow-up on ${date} at ${time}. Type: ${reminderType.toUpperCase()}. Note: ${note.trim()}`,
        authorId: adminUser?.uid || 'admin',
        authorName: adminUser?.displayName || 'TopZero Sourcing',
        timestamp: new Date().toISOString(),
        linkedQuoteId: linkedType === 'quote' ? linkedId : null,
        linkedDealId: linkedType === 'deal' ? linkedId : null
      });

      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving follow-up:', err);
      setError(err.message || 'Failed to save follow-up');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">Schedule Follow-Up</h3>
              <p className="text-[10px] font-mono text-slate-500">For: {entityName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs font-bold text-rose-400">
              {error}
            </div>
          )}

          {/* Date & Time Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar size={12} className="text-blue-500" /> Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock size={12} className="text-blue-500" /> Time *
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100"
              />
            </div>
          </div>

          {/* Reminder Type Select */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Bell size={12} className="text-blue-500" /> Reminder Channel
            </label>
            <select
              value={reminderType}
              onChange={(e: any) => setReminderType(e.target.value)}
              className="w-full text-xs font-bold bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100"
            >
              <option value="in_app">In-App Notification Only</option>
              <option value="email">Email Notification</option>
              <option value="whatsapp">WhatsApp Reminder</option>
              <option value="both">Both (Email & In-App)</option>
              <option value="all">All Channels (Email, In-App, WhatsApp)</option>
            </select>
          </div>

          {/* Note / Description */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText size={12} className="text-blue-500" /> Note / Goal of Follow-Up *
            </label>
            <textarea
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Call to finalize order terms, send updated pricing on stainless steel sheets..."
              rows={3}
              className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 p-3 rounded-xl outline-none text-slate-100 placeholder:text-slate-600"
            />
          </div>

          {/* Linking Options */}
          <div className="space-y-3 p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Link to Quote or Deal (Optional)</span>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="linkedType"
                  checked={linkedType === 'none'}
                  onChange={() => { setLinkedType('none'); setLinkedId(''); }}
                  className="accent-blue-500"
                />
                <span className="text-xs text-slate-300">None</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="linkedType"
                  checked={linkedType === 'quote'}
                  onChange={() => { setLinkedType('quote'); setLinkedId(''); }}
                  className="accent-blue-500"
                />
                <span className="text-xs text-slate-300">Quote</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="linkedType"
                  checked={linkedType === 'deal'}
                  onChange={() => { setLinkedType('deal'); setLinkedId(''); }}
                  className="accent-blue-500"
                />
                <span className="text-xs text-slate-300">Deal</span>
              </label>
            </div>

            {linkedType === 'quote' && (
              <select
                value={linkedId}
                onChange={(e) => setLinkedId(e.target.value)}
                className="w-full text-xs font-medium bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-200 mt-2"
              >
                <option value="">-- Select a Quote --</option>
                {availableQuotes.map(q => (
                  <option key={q.id} value={q.id}>Quote #{q.id.substring(0, 8)} - {q.rfqTitle || q.product || 'Details'}</option>
                ))}
              </select>
            )}

            {linkedType === 'deal' && (
              <select
                value={linkedId}
                onChange={(e) => setLinkedId(e.target.value)}
                className="w-full text-xs font-medium bg-slate-950 border border-slate-850 p-2.5 rounded-xl outline-none text-slate-200 mt-2"
              >
                <option value="">-- Select a Deal --</option>
                {availableDeals.map(d => (
                  <option key={d.id} value={d.id}>Deal: {d.title} (${d.value?.toLocaleString()})</option>
                ))}
              </select>
            )}
          </div>
          
          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-850 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-500/20 rounded-xl transition-all disabled:opacity-50"
            >
              <CheckCircle2 size={14} />
              <span>{isSaving ? 'Scheduling...' : 'Schedule Follow-Up'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

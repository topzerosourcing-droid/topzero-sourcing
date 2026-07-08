import React, { useState, useEffect } from 'react';
import { X, MessageSquare, Send, Copy, Check } from 'lucide-react';

interface WhatsAppChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityName: string;
  phone?: string;
  productName?: string;
  quoteNumber?: string;
  date?: string;
}

export default function WhatsAppChatModal({
  isOpen,
  onClose,
  entityName,
  phone = '+26774061099',
  productName = '[Product]',
  quoteNumber = '[Number]',
  date = '[Date]'
}: WhatsAppChatModalProps) {
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const templates = [
    {
      id: 'inquiry',
      label: 'Inquiry Response',
      text: `Thank you for your inquiry about ${productName}. We will get back to you shortly.`
    },
    {
      id: 'quote',
      label: 'Quote Ready',
      text: `Your quote #${quoteNumber} is ready. Please review and confirm.`
    },
    {
      id: 'rfq_followup',
      label: 'RFQ Follow-up',
      text: `Following up on your RFQ for ${productName}. Do you have any updates?`
    },
    {
      id: 'production',
      label: 'Production Status',
      text: `Your order is now in production. Estimated completion: ${date}.`
    }
  ];

  useEffect(() => {
    if (isOpen) {
      // Set default message
      setMessage(`Hello ${entityName}, `);
    }
  }, [isOpen, entityName]);

  if (!isOpen) return null;

  const handleSend = () => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
    onClose();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectTemplate = (templateText: string) => {
    setMessage(`Hello ${entityName},\n\n${templateText}\n\nBest regards,\nTopZero Sourcing Team\nWhatsApp: +267 74 061 099`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center text-[#25D366]">
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">WhatsApp Assistant</h3>
              <p className="text-[10px] font-mono text-slate-500">Recipient: {entityName} ({phone})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          
          {/* Quick templates */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Quick-Reply Templates</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => selectTemplate(tpl.text)}
                  className="p-3 text-left bg-slate-950/40 border border-slate-800/80 hover:border-blue-500/50 hover:bg-slate-850 rounded-xl transition-all group"
                >
                  <p className="text-xs font-bold text-slate-200 group-hover:text-blue-400 mb-1">{tpl.label}</p>
                  <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{tpl.text}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Message Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Message Content</label>
              <button
                onClick={handleCopy}
                className="text-[10px] font-mono text-slate-500 hover:text-white flex items-center gap-1 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-green-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your WhatsApp message..."
              rows={6}
              className="w-full text-xs font-medium bg-slate-950 border border-slate-800 focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366] p-4 rounded-xl outline-none transition-all placeholder:text-slate-600 text-slate-100"
            />
          </div>

          {/* Preview Box */}
          <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/60 space-y-1.5">
            <p className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-[#25D366]">Message Preview</p>
            <div className="bg-[#0b141a] text-white p-3 rounded-xl border border-emerald-950/40 max-w-[90%] font-sans text-xs leading-relaxed whitespace-pre-wrap">
              {message || <span className="text-slate-600 italic">No message drafted. Click a template or write above.</span>}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/20 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-850 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#25D366] hover:bg-[#20ba5a] active:scale-95 shadow-lg shadow-[#25D366]/20 rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            <Send size={14} />
            <span>Send via WhatsApp</span>
          </button>
        </div>

      </div>
    </div>
  );
}

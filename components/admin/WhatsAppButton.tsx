import React from 'react';
import { MessageSquare } from 'lucide-react';

interface WhatsAppButtonProps {
  phone?: string;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export default function WhatsAppButton({
  phone = '+26774061099',
  message = '',
  size = 'md',
  label,
  className = ''
}: WhatsAppButtonProps) {
  // Clean phone number (remove spaces, +, etc for URL but keep it clean)
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const encodedText = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${cleanPhone}${encodedText ? `?text=${encodedText}` : ''}`;

  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-[10px] gap-1.5 rounded-lg',
    md: 'px-3.5 py-2 text-xs gap-2 rounded-xl',
    lg: 'px-5 py-3 text-sm gap-2.5 rounded-2xl'
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16
  };

  return (
    <a
      id="whatsapp-button"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center font-bold text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-[#25D366]/20 bg-[#25D366] hover:bg-[#20ba5a] ${sizeClasses[size]} ${className}`}
    >
      <MessageSquare size={iconSizes[size]} />
      {label || 'WhatsApp'}
    </a>
  );
}

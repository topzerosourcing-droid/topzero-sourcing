import React from 'react';

interface CountryFlagProps {
  country: string;
  id?: string;
}

const COUNTRY_FLAGS: Record<string, string> = {
  'sweden': '🇸🇪',
  'japan': '🇯🇵',
  'germany': '🇩🇪',
  'united states': '🇺🇸',
  'usa': '🇺🇸',
  'india': '🇮🇳',
  'china': '🇨🇳',
  'botswana': '🇧🇼',
  'vietnam': '🇻🇳',
  'thailand': '🇹🇭',
  'united kingdom': '🇬🇧',
  'uk': '🇬🇧',
  'canada': '🇨🇦',
  'australia': '🇦🇺',
  'brazil': '🇧🇷',
  'singapore': '🇸🇬',
  'south korea': '🇰🇷',
  'korea': '🇰🇷',
  'taiwan': '🇹🇼',
  'mexico': '🇲🇽',
};

export const CountryFlag: React.FC<CountryFlagProps> = ({ country, id }) => {
  const normalized = country?.trim().toLowerCase() || '';
  const flag = COUNTRY_FLAGS[normalized] || '🌐';

  return (
    <span id={id || `country-${normalized}`} className="inline-flex items-center gap-1.5 text-slate-300 font-sans">
      <span className="text-sm leading-none">{flag}</span>
      <span>{country}</span>
    </span>
  );
};

export default CountryFlag;

import React from 'react';
import { Download } from 'lucide-react';

interface CSVExporterProps {
  data: any[];
  filename?: string;
  headers: { label: string; key: string }[];
  id?: string;
}

export const CSVExporter: React.FC<CSVExporterProps> = ({
  data,
  filename = 'export.csv',
  headers,
  id = 'csv-exporter'
}) => {
  const exportToCSV = () => {
    if (!data || data.length === 0) return;

    // Build the CSV header row
    const headerRow = headers.map(h => `"${h.label.replace(/"/g, '""')}"`).join(',');

    // Build the data rows
    const rows = data.map(item => {
      return headers.map(h => {
        let value = item[h.key];
        if (value === undefined || value === null) {
          value = '';
        } else if (Array.isArray(value)) {
          value = value.join('; ');
        } else if (typeof value === 'object') {
          value = JSON.stringify(value);
        } else {
          value = String(value);
        }
        // Escape quotes
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headerRow, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      id={id}
      onClick={exportToCSV}
      disabled={!data || data.length === 0}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Download size={14} />
      <span>Export CSV</span>
    </button>
  );
};

export default CSVExporter;

import React, { useState, useMemo } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  ChevronsUpDown, 
  ChevronLeft, 
  ChevronRight, 
  Search,
  FilterX
} from 'lucide-react';

export interface Column<T> {
  header: string;
  key: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchFields?: (keyof T)[];
  loading?: boolean;
  selectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  getRowId?: (row: T) => string;
  emptyState?: React.ReactNode;
  id?: string;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  searchFields = [],
  loading = false,
  selectedIds,
  onSelectedIdsChange,
  getRowId,
  emptyState,
  id = 'data-table'
}: DataTableProps<T>) {
  // Search
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sorting
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({
    key: '',
    direction: null,
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Sorting Handler
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') direction = 'desc';
      else if (sortConfig.direction === 'desc') direction = null;
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  // Bulk Selection Handlers
  const rowIds = useMemo(() => {
    if (!getRowId) return [];
    return data.map(getRowId);
  }, [data, getRowId]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onSelectedIdsChange) return;
    if (e.target.checked) {
      onSelectedIdsChange(rowIds);
    } else {
      onSelectedIdsChange([]);
    }
  };

  const handleSelectRow = (rowId: string, checked: boolean) => {
    if (!onSelectedIdsChange || !selectedIds) return;
    if (checked) {
      onSelectedIdsChange([...selectedIds, rowId]);
    } else {
      onSelectedIdsChange(selectedIds.filter(id => id !== rowId));
    }
  };

  // Filter & Search & Sort
  const processedData = useMemo(() => {
    let result = [...data];

    // 1. Search
    if (searchTerm.trim() && searchFields.length > 0) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(item => {
        return searchFields.some(field => {
          const value = item[field];
          if (value === undefined || value === null) return false;
          return String(value).toLowerCase().includes(term);
        });
      });
    }

    // 2. Sort
    if (sortConfig.key && sortConfig.direction) {
      const { key, direction } = sortConfig;
      result.sort((a: any, b: any) => {
        let valA = a[key];
        let valB = b[key];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, searchFields, sortConfig]);

  // Paginated Data
  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return processedData.slice(startIdx, startIdx + pageSize);
  }, [processedData, currentPage, pageSize]);

  const totalPages = Math.ceil(processedData.length / pageSize) || 1;

  // Render Sorting Icon
  const renderSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;
    if (sortConfig.key !== column.key || !sortConfig.direction) {
      return <ChevronsUpDown size={14} className="text-slate-600 hover:text-slate-400 transition-colors ml-1" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={14} className="text-blue-400 ml-1" />
    ) : (
      <ChevronDown size={14} className="text-blue-400 ml-1" />
    );
  };

  return (
    <div id={id} className="space-y-4 text-left font-sans w-full">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between w-full">
        {searchFields.length > 0 && (
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-900 border border-slate-800 text-xs py-2.5 pl-10 pr-4 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500 transition-all"
            />
          </div>
        )}
      </div>

      {/* Table Area */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl w-full">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950/40 text-[10px] font-mono tracking-widest text-slate-500 uppercase border-b border-slate-800">
            <tr>
              {onSelectedIdsChange && selectedIds && (
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selectedIds.length === data.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th 
                  key={idx} 
                  className={`p-4 font-bold ${col.sortable ? 'cursor-pointer select-none hover:bg-slate-900/20' : ''} ${col.className || ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center">
                    <span>{col.header}</span>
                    {renderSortIcon(col)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              // Loading Skeleton
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {onSelectedIdsChange && <td className="p-4"><div className="h-4 w-4 bg-slate-800 rounded mx-auto" /></td>}
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="p-4">
                      <div className="h-4 bg-slate-800 rounded w-2/3" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length + (onSelectedIdsChange ? 1 : 0)} className="p-12 text-center text-slate-500">
                  {emptyState || (
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center text-slate-600">
                        <FilterX size={20} />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-300">No records found</h4>
                        <p className="text-[10px] text-slate-500">Try adjusting your filters or search term.</p>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              // Normal Rows
              paginatedData.map((row, rIdx) => {
                const rId = getRowId ? getRowId(row) : String(rIdx);
                const isSelected = selectedIds?.includes(rId) || false;
                return (
                  <tr 
                    key={rId} 
                    className={`hover:bg-slate-950/20 transition-colors ${isSelected ? 'bg-blue-500/5 hover:bg-blue-500/10' : ''}`}
                  >
                    {onSelectedIdsChange && selectedIds && (
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={e => handleSelectRow(rId, e.target.checked)}
                          className="rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col, cIdx) => (
                      <td key={cIdx} className={`p-4 text-slate-300 font-medium ${col.className || ''}`}>
                        {col.render ? col.render(row) : String((row as any)[col.key] || '')}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {processedData.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between text-[11px] text-slate-400 font-mono w-full">
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-800 py-1 px-2.5 rounded-lg text-white outline-none focus:border-blue-500 transition-all font-sans font-bold"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>records per page</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span>
              Showing <strong className="text-white">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
              <strong className="text-white">
                {Math.min(currentPage * pageSize, processedData.length)}
              </strong>{' '}
              of <strong className="text-white">{processedData.length}</strong> records
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="px-3">
                Page <strong className="text-white">{currentPage}</strong> of{' '}
                <strong className="text-white">{totalPages}</strong>
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;

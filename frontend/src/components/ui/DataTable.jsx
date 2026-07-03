import { useState } from 'react';
import {
  useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel,
  getPaginationRowModel, flexRender,
} from '@tanstack/react-table';
import { Search, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from 'lucide-react';
import EmptyState from './EmptyState';

export default function DataTable({ data, columns, searchPlaceholder = 'Cari...', actions, enableSearch = true }) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data: data || [],
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  return (
    <div className="bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
      {/* Toolbar */}
      {(enableSearch || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 lg:p-6">
          {enableSearch && (
            <div className="relative flex-1 max-w-xs">
              <Search size={15} strokeWidth={2} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text" placeholder={searchPlaceholder} value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="w-full px-4 py-2.5 text-sm text-[#1c1c1e] bg-black/5 border border-black/5 rounded-xl outline-none focus:bg-white focus:border-[#007aff] focus:ring-4 focus:ring-blue-500/10 transition-all tracking-tight pl-11"
              />
            </div>
          )}
          {actions && <div className="flex items-center gap-2.5 flex-shrink-0">{actions}</div>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-full table-auto whitespace-nowrap">
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id} className="border-y border-black/[0.04]">
                {hg.headers.map(header => (
                  <th key={header.id}
                    className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider cursor-pointer select-none hover:text-slate-700 transition-colors"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1.5">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc' && <ChevronUp size={12} />}
                      {header.column.getIsSorted() === 'desc' && <ChevronDown size={12} />}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr><td colSpan={columns.length}><EmptyState /></td></tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr key={row.id} className="border-b border-black/[0.03] hover:bg-black/[0.015] transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4.5 text-[13px] text-slate-700">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-between px-6 py-4.5 border-t border-black/[0.04]">
          <p className="text-[12px] text-slate-400">
            {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
            {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, data.length)} dari {data.length}
          </p>
          <div className="flex items-center gap-1">
            <PagBtn onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}><ChevronsLeft size={14} /></PagBtn>
            <PagBtn onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}><ChevronLeft size={14} /></PagBtn>
            <span className="px-3 py-1 text-[12px] font-medium text-slate-600">{table.getState().pagination.pageIndex + 1} / {table.getPageCount()}</span>
            <PagBtn onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}><ChevronRight size={14} /></PagBtn>
            <PagBtn onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}><ChevronsRight size={14} /></PagBtn>
          </div>
        </div>
      )}
    </div>
  );
}

function PagBtn({ children, ...props }) {
  return (
    <button {...props} className="p-1.5 rounded-lg text-slate-400 hover:bg-black/[0.04] hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
      {children}
    </button>
  );
}

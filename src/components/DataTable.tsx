import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronDown, ChevronUp, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import LoadingSkeletons from '@/components/LoadingSkeletons';

export interface Column<T> {
  key: string;
  header: string;
  accessor?: (row: T) => any;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  className?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  error?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  searchableFields?: string[];
  title?: string;
  actionBar?: React.ReactNode;
  emptyMessage?: string;
}

export const DataTable = React.forwardRef<HTMLDivElement, DataTableProps<any>>(
  (
    {
      columns,
      data,
      loading = false,
      error,
      pageSize = 10,
      onRowClick,
      searchableFields = [],
      title,
      actionBar,
      emptyMessage = 'No data available',
    },
    ref
  ) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [sortKey, setSortKey] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter data based on search
    const filteredData = useMemo(() => {
      if (!searchQuery || searchableFields.length === 0) return data;

      return data.filter(row =>
        searchableFields.some(field => {
          const value = (row as any)[field];
          return String(value).toLowerCase().includes(searchQuery.toLowerCase());
        })
      );
    }, [data, searchQuery, searchableFields]);

    // Sort data
    const sortedData = useMemo(() => {
      if (!sortKey) return filteredData;

      const sorted = [...filteredData].sort((a, b) => {
        const column = columns.find(col => col.key === sortKey);
        if (!column) return 0;

        const aVal = column.accessor ? column.accessor(a) : (a as any)[sortKey];
        const bVal = column.accessor ? column.accessor(b) : (b as any)[sortKey];

        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return sortOrder === 'asc' ? 1 : -1;
        if (bVal == null) return sortOrder === 'asc' ? -1 : 1;

        if (typeof aVal === 'string') {
          return sortOrder === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        if (typeof aVal === 'number') {
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        }

        return 0;
      });

      return sorted;
    }, [filteredData, sortKey, sortOrder, columns]);

    // Paginate data
    const paginatedData = useMemo(() => {
      const startIndex = (currentPage - 1) * pageSize;
      return sortedData.slice(startIndex, startIndex + pageSize);
    }, [sortedData, currentPage, pageSize]);

    const totalPages = Math.ceil(sortedData.length / pageSize);

    const handleSort = (key: string) => {
      const column = columns.find(col => col.key === key);
      if (column?.sortable === false) return;

      if (sortKey === key) {
        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
      } else {
        setSortKey(key);
        setSortOrder('asc');
      }
      setCurrentPage(1);
    };

    const handleSearch = (query: string) => {
      setSearchQuery(query);
      setCurrentPage(1);
    };

    const SortIcon = ({ columnKey }: { columnKey: string }) => {
      if (sortKey !== columnKey) return null;
      return sortOrder === 'asc' ? (
        <ChevronUp className="h-4 w-4 inline ml-1" />
      ) : (
        <ChevronDown className="h-4 w-4 inline ml-1" />
      );
    };

    if (loading) {
      return <LoadingSkeletons.TableRow />;
    }

    return (
      <div ref={ref} className="space-y-4">
        {(title || actionBar || searchableFields.length > 0) && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                {title && <CardTitle>{title}</CardTitle>}
                {searchableFields.length > 0 && (
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={e => handleSearch(e.target.value)}
                    className="max-w-xs"
                  />
                )}
                {actionBar}
              </div>
            </CardHeader>
          </Card>
        )}

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    {columns.map(column => (
                      <TableHead
                        key={column.key}
                        className={cn(
                          'font-semibold',
                          column.sortable !== false && 'cursor-pointer hover:bg-muted',
                          column.width,
                          column.className
                        )}
                        onClick={() => {
                          if (column.sortable !== false) {
                            handleSort(column.key);
                          }
                        }}
                      >
                        <div className="flex items-center gap-2">
                          {column.header}
                          {column.sortable !== false && <SortIcon columnKey={column.key} />}
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="text-center py-8">
                        <p className="text-muted-foreground">{emptyMessage}</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedData.map((row, rowIndex) => (
                      <TableRow
                        key={rowIndex}
                        onClick={() => onRowClick?.(row)}
                        className={onRowClick ? 'cursor-pointer hover:bg-muted/50' : ''}
                      >
                        {columns.map(column => (
                          <TableCell key={column.key} className={column.className}>
                            {column.cell
                              ? column.cell(row)
                              : column.accessor
                              ? String(column.accessor(row) ?? '-')
                              : String((row as any)[column.key] ?? '-')}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * pageSize + 1} to{' '}
                  {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <div className="flex items-center gap-2">
                    <span className="text-sm">Page</span>
                    <Select value={String(currentPage)} onValueChange={v => setCurrentPage(Number(v))}>
                      <SelectTrigger className="w-16">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <SelectItem key={page} value={String(page)}>
                            {page}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-sm">of {totalPages}</span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </Button>
                </div>

                <Select value={String(pageSize)} disabled>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
            {error}
          </div>
        )}
      </div>
    );
  }
);

DataTable.displayName = 'DataTable';

export default DataTable;

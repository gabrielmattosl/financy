import { Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Category } from '@/graphql/types';
import {
  FILTER_ALL_VALUE,
  FILTER_UNCATEGORIZED_VALUE,
  getCurrentPeriod,
  getYearOptions,
  MAX_SEARCH_LENGTH,
  MONTH_OPTIONS,
  type TransactionCategoryFilter,
  type TransactionFiltersState,
  type TransactionTypeFilter,
} from '@/lib/transaction-filters';

interface TransactionFiltersBarProps {
  filters: TransactionFiltersState;
  searchInput: string;
  categories: Pick<Category, 'id' | 'title'>[];
  hasActiveFilters: boolean;
  isLoading?: boolean;
  onSearchInputChange: (search: string) => void;
  onTypeChange: (type: TransactionTypeFilter) => void;
  onCategoryChange: (category: TransactionCategoryFilter) => void;
  onPeriodChange: (month: number | null, year: number | null) => void;
  onClearFilters: () => void;
}

export function TransactionFiltersBar({
  filters,
  searchInput,
  categories,
  hasActiveFilters,
  isLoading = false,
  onSearchInputChange,
  onTypeChange,
  onCategoryChange,
  onPeriodChange,
  onClearFilters,
}: TransactionFiltersBarProps) {
  const { month: currentMonth, year: currentYear } = getCurrentPeriod();
  const yearOptions = getYearOptions(currentYear);

  function handleMonthChange(value: string) {
    if (value === FILTER_ALL_VALUE) {
      onPeriodChange(null, null);
      return;
    }

    onPeriodChange(Number(value), filters.year ?? currentYear);
  }

  function handleYearChange(value: string) {
    onPeriodChange(filters.month ?? currentMonth, Number(value));
  }

  const monthSelectValue = filters.month !== null ? String(filters.month) : FILTER_ALL_VALUE;
  const yearSelectValue = filters.year !== null ? String(filters.year) : '';

  return (
    <Card className="border border-gray-200 p-5 ring-0">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-24 lg:items-end">
        <div className="space-y-1.5 lg:col-span-5">
          <Label htmlFor="transactions-search" className="text-sm font-medium text-gray-700">
            Buscar
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <Input
              id="transactions-search"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchInputChange(event.target.value)}
              placeholder="Buscar por descrição"
              maxLength={MAX_SEARCH_LENGTH}
              className="bg-white pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5 lg:col-span-3">
          <Label htmlFor="transactions-type" className="text-sm font-medium text-gray-700">
            Tipo
          </Label>
          <Select
            value={filters.type}
            onValueChange={(value) => onTypeChange(value as TransactionTypeFilter)}
          >
            <SelectTrigger id="transactions-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={FILTER_ALL_VALUE}>Todos</SelectItem>
              <SelectItem value="INCOME">Entrada</SelectItem>
              <SelectItem value="EXPENSE">Saída</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 lg:col-span-4">
          <Label htmlFor="transactions-category" className="text-sm font-medium text-gray-700">
            Categoria
          </Label>
          <Select value={filters.category} onValueChange={onCategoryChange}>
            <SelectTrigger id="transactions-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={FILTER_ALL_VALUE}>Todas</SelectItem>
              <SelectItem value={FILTER_UNCATEGORIZED_VALUE}>Sem categoria</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 lg:col-span-8">
          <Label htmlFor="transactions-month" className="text-sm font-medium text-gray-700">
            Período
          </Label>
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
            <Select value={monthSelectValue} onValueChange={handleMonthChange}>
              <SelectTrigger id="transactions-month" aria-label="Mês" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value={FILTER_ALL_VALUE}>Todos os períodos</SelectItem>
                {MONTH_OPTIONS.map((month) => (
                  <SelectItem key={month.value} value={String(month.value)}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={yearSelectValue} onValueChange={handleYearChange}>
              <SelectTrigger id="transactions-year" aria-label="Ano" className="w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent position="popper">
                {yearOptions.map((year) => (
                  <SelectItem key={year} value={String(year)}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="lg:col-span-4">
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full"
            disabled={!hasActiveFilters || isLoading}
            onClick={onClearFilters}
          >
            Limpar filtros
          </Button>
        </div>
      </div>
    </Card>
  );
}

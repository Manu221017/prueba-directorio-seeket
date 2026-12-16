import { ArrowUpDown } from 'lucide-react';
import { SORT_SELECT_OPTIONS, type SortOption } from '@/lib/filters-url';

interface SortSelectProps {
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export default function SortSelect({ sort, onSortChange }: SortSelectProps) {
  return (
    <div className="relative">
      <ArrowUpDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/[0.45]" />
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOption)}
        aria-label="Ordenar resultados"
        className="w-full appearance-none rounded-lg border border-white/[0.15] bg-white/[0.08] py-2 pl-9 pr-3 text-xs text-white transition-all focus:border-seeket-orange/45 focus:outline-none focus:ring-2 focus:ring-seeket-orange/25"
      >
        {SORT_SELECT_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id} className="bg-[#0b0a09] text-white">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
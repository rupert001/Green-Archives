'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, RotateCcw } from 'lucide-react';

interface ResultsHeaderProps {
  totalCount: number;
  startIndex: number;
  endIndex: number;
}

export default function ResultsHeader({
  totalCount,
  startIndex,
  endIndex,
}: ResultsHeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQ = searchParams.get('q') || '';
  const currentCollections = (searchParams.get('collection') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const currentDepts = (searchParams.get('dept') || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const currentLabs = (searchParams.get('lab') || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const currentDisciplines = Array.from(
    new Set(
      searchParams
        .getAll('discipline')
        .flatMap((d) => d.split(','))
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  const currentStartYear = searchParams.get('startYear') || '';
  const currentEndYear = searchParams.get('endYear') || '';
  const currentYear = searchParams.get('year') || '';

  const [inputVal, setInputVal] = useState(currentQ);

  const hasDateFilter = Boolean(currentStartYear || currentEndYear || currentYear);
  const dateLabel =
    currentStartYear && currentEndYear
      ? `${currentStartYear} - ${currentEndYear}`
      : currentStartYear
      ? `From ${currentStartYear}`
      : currentEndYear
      ? `Up to ${currentEndYear}`
      : currentYear;

  const hasActiveFilters = Boolean(
    currentQ ||
      currentCollections.length > 0 ||
      currentDepts.length > 0 ||
      currentLabs.length > 0 ||
      currentDisciplines.length > 0 ||
      hasDateFilter
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (inputVal.trim()) {
      params.set('q', inputVal.trim());
    } else {
      params.delete('q');
    }
    router.push(`/discovery/results?${params.toString()}`);
  };

  const removeQueryFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('q');
    setInputVal('');
    router.push(`/discovery/results?${params.toString()}`);
  };

  const removeSpecificMultiFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.get(key) || '';
    const list = existing.split(',').map((s) => s.trim()).filter(Boolean);
    const updated = list.filter((item) => item.toUpperCase() !== value.toUpperCase());
    if (updated.length > 0) {
      params.set(key, updated.join(','));
    } else {
      params.delete(key);
    }
    router.push(`/discovery/results?${params.toString()}`);
  };

  const removeSpecificDiscipline = (disc: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params
      .getAll('discipline')
      .flatMap((d) => d.split(','))
      .map((s) => s.trim())
      .filter(Boolean);
    params.delete('discipline');
    current
      .filter((d) => d.toLowerCase() !== disc.toLowerCase())
      .forEach((d) => params.append('discipline', d));
    router.push(`/discovery/results?${params.toString()}`);
  };

  const removeDateFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('startYear');
    params.delete('endYear');
    params.delete('year');
    router.push(`/discovery/results?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setInputVal('');
    router.push('/discovery/results');
  };

  const pageTitle = currentQ ? `Search Results` : `Publications`;

  return (
    <div className="space-y-4 pb-6 border-b border-slate-200">
      {/* Title & Counter Strip */}
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            {totalCount > 0
              ? `Now showing ${startIndex} - ${endIndex} of ${totalCount}`
              : `Now showing 0 results`}
          </p>
        </div>

        {/* Clear All Reset Action */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-dlsu-green font-medium transition self-start sm:self-auto rounded-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset all filters</span>
          </button>
        )}
      </div>

      {/* Refine Search Input Bar */}
      <form onSubmit={handleSearch} className="max-w-2xl">
        <div className="flex h-10 items-stretch border border-slate-300 bg-white focus-within:border-slate-900 transition rounded-none">
          <div className="flex items-center pl-3 pr-2 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Refine search by title, keyword, or author..."
            className="flex-1 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none px-2 rounded-none"
          />
          <button
            type="submit"
            className="bg-dlsu-green hover:bg-dlsu-dark text-white text-xs font-semibold px-4 flex items-center justify-center transition shrink-0 rounded-none"
          >
            Search
          </button>
        </div>
      </form>

      {/* Active Filter Dismiss Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400 font-medium">Filters:</span>

          {/* Keyword Query Pill */}
          {currentQ && (
            <span className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none">
              <span className="text-slate-500">Query:</span>
              <span className="font-semibold">&ldquo;{currentQ}&rdquo;</span>
              <button
                type="button"
                onClick={removeQueryFilter}
                className="hover:text-red-600 transition ml-1"
                aria-label="Remove query filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {/* Collection Multi-Pills */}
          {currentCollections.map((col) => {
            const labelMap: Record<string, string> = {
              etdb: "ETDB - Bachelor's Theses",
              etdm: "ETDM - Master's Theses",
              etdd: 'ETDD - PhD Dissertations',
              bachelors: "ETDB - Bachelor's Theses",
              masters: "ETDM - Master's Theses",
              dissertations: 'ETDD - PhD Dissertations',
            };
            return (
              <span
                key={col}
                className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none"
              >
                <span className="text-slate-500">Collection:</span>
                <span className="font-semibold">{labelMap[col] || col}</span>
                <button
                  type="button"
                  onClick={() => removeSpecificMultiFilter('collection', col)}
                  className="hover:text-red-600 transition ml-1"
                  aria-label={`Remove collection ${col} filter`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}

          {/* Department Multi-Pills */}
          {currentDepts.map((dept) => (
            <span
              key={dept}
              className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none"
            >
              <span className="text-slate-500">Department:</span>
              <span className="font-semibold">{dept}</span>
              <button
                type="button"
                onClick={() => removeSpecificMultiFilter('dept', dept)}
                className="hover:text-red-600 transition ml-1"
                aria-label={`Remove department ${dept} filter`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {/* Laboratory Multi-Pills */}
          {currentLabs.map((lab) => (
            <span
              key={lab}
              className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none"
            >
              <span className="text-slate-500">Laboratory:</span>
              <span className="font-semibold">{lab}</span>
              <button
                type="button"
                onClick={() => removeSpecificMultiFilter('lab', lab)}
                className="hover:text-red-600 transition ml-1"
                aria-label={`Remove laboratory ${lab} filter`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {/* Discipline Multi-Pills */}
          {currentDisciplines.map((disc) => (
            <span
              key={disc}
              className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none"
            >
              <span className="text-slate-500">Discipline:</span>
              <span className="font-semibold">{disc}</span>
              <button
                type="button"
                onClick={() => removeSpecificDiscipline(disc)}
                className="hover:text-red-600 transition ml-1"
                aria-label={`Remove discipline ${disc} filter`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {/* Date Range Pill */}
          {hasDateFilter && (
            <span className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs text-slate-800 rounded-none">
              <span className="text-slate-500">Date:</span>
              <span className="font-semibold font-mono">{dateLabel}</span>
              <button
                type="button"
                onClick={removeDateFilter}
                className="hover:text-red-600 transition ml-1"
                aria-label="Remove date filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

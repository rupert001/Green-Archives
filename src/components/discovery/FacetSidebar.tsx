'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, ChevronRight, Check, Calendar } from 'lucide-react';
import { PublicationItem } from '@/types/database';

interface FacetSidebarProps {
  allPublications?: PublicationItem[];
}

export default function FacetSidebar({ allPublications = [] }: FacetSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [collectionOpen, setCollectionOpen] = useState(true);
  const [deptOpen, setDeptOpen] = useState(true);
  const [labOpen, setLabOpen] = useState(true);
  const [disciplineOpen, setDisciplineOpen] = useState(true);
  const [dateOpen, setDateOpen] = useState(true);

  // Multi-select parse for collections, departments, labs, and disciplines
  const rawCollections = (searchParams.get('collection') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const selectedCollections = rawCollections.map((c) => {
    if (c === 'bachelors') return 'etdb';
    if (c === 'masters') return 'etdm';
    if (c === 'dissertations') return 'etdd';
    return c;
  });

  const selectedDepts = (searchParams.get('dept') || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const selectedLabs = (searchParams.get('lab') || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const selectedDisciplines = searchParams
    .getAll('discipline')
    .flatMap((d) => d.split(','))
    .map((s) => s.trim())
    .filter(Boolean);

  const currentStartYear = searchParams.get('startYear') || '';
  const currentEndYear = searchParams.get('endYear') || '';

  // Local state for Start and End inputs and slider
  const MIN_YEAR = 2000;
  const MAX_YEAR = 2026;

  const [startInput, setStartInput] = useState<string>(
    currentStartYear || String(MIN_YEAR)
  );
  const [endInput, setEndInput] = useState<string>(
    currentEndYear || String(MAX_YEAR)
  );

  // Sync inputs when URL parameters change
  useEffect(() => {
    setStartInput(currentStartYear || String(MIN_YEAR));
    setEndInput(currentEndYear || String(MAX_YEAR));
  }, [currentStartYear, currentEndYear]);

  // Multi-select toggle handler
  const handleToggleMultiFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const existingRaw = params.get(key) || '';
    const currentList = existingRaw.split(',').map((s) => s.trim()).filter(Boolean);

    let updatedList: string[];
    const isPresent = currentList.some((item) => item.toUpperCase() === value.toUpperCase());

    if (isPresent) {
      updatedList = currentList.filter(
        (item) => item.toUpperCase() !== value.toUpperCase()
      );
    } else {
      updatedList = [...currentList, value];
    }

    if (updatedList.length > 0) {
      params.set(key, updatedList.join(','));
    } else {
      params.delete(key);
    }

    router.push(`/discovery/results?${params.toString()}`);
  };

  const handleToggleDiscipline = (disc: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params
      .getAll('discipline')
      .flatMap((d) => d.split(','))
      .map((s) => s.trim())
      .filter(Boolean);
    const isPresent = current.some((d) => d.toLowerCase() === disc.toLowerCase());

    params.delete('discipline');
    if (isPresent) {
      current
        .filter((d) => d.toLowerCase() !== disc.toLowerCase())
        .forEach((d) => params.append('discipline', d));
    } else {
      [...current, disc].forEach((d) => params.append('discipline', d));
    }

    router.push(`/discovery/results?${params.toString()}`);
  };

  const handleApplyDateRange = (sYear?: string, eYear?: string) => {
    const s = sYear !== undefined ? sYear : startInput;
    const e = eYear !== undefined ? eYear : endInput;

    const sNum = Math.max(MIN_YEAR, Math.min(MAX_YEAR, parseInt(s, 10) || MIN_YEAR));
    const eNum = Math.max(MIN_YEAR, Math.min(MAX_YEAR, parseInt(e, 10) || MAX_YEAR));

    const finalStart = Math.min(sNum, eNum);
    const finalEnd = Math.max(sNum, eNum);

    const params = new URLSearchParams(searchParams.toString());
    params.delete('year'); // Clear legacy single year

    if (finalStart === MIN_YEAR && finalEnd === MAX_YEAR) {
      params.delete('startYear');
      params.delete('endYear');
    } else {
      params.set('startYear', String(finalStart));
      params.set('endYear', String(finalEnd));
    }

    setStartInput(String(finalStart));
    setEndInput(String(finalEnd));
    router.push(`/discovery/results?${params.toString()}`);
  };

  const handleSelectQuickRange = (rangeStart: number, rangeEnd: number) => {
    const isCurrentActive =
      currentStartYear === String(rangeStart) && currentEndYear === String(rangeEnd);

    const params = new URLSearchParams(searchParams.toString());
    params.delete('year');

    if (isCurrentActive) {
      params.delete('startYear');
      params.delete('endYear');
      setStartInput(String(MIN_YEAR));
      setEndInput(String(MAX_YEAR));
    } else {
      params.set('startYear', String(rangeStart));
      params.set('endYear', String(rangeEnd));
      setStartInput(String(rangeStart));
      setEndInput(String(rangeEnd));
    }

    router.push(`/discovery/results?${params.toString()}`);
  };

  // Facet options
  const collectionList = [
    { code: 'etdb', label: "ETDB - Bachelor's Theses" },
    { code: 'etdm', label: "ETDM - Master's Theses" },
    { code: 'etdd', label: 'ETDD - PhD Dissertations' },
  ];

  const deptList = [
    { code: 'CT', label: 'Computer Technology' },
    { code: 'IT', label: 'Information Technology' },
    { code: 'ST', label: 'Software Technology' },
  ];

  const labList = [
    { code: 'BIOL', label: 'BioL - Bioinformatics' },
    { code: 'CAR', label: 'CAR - Automation Research' },
    { code: 'CITE4D', label: 'CITE4D - ICT for Development' },
    { code: 'CeLT', label: 'CeLT - Language Technologies' },
    { code: 'CeHCI', label: 'CeHCI - Computer Innovations' },
    { code: 'CNIS', label: 'CNIS - Information Security' },
    { code: 'CIVI', label: 'CIVI - Visual Innovations' },
    { code: 'GAME', label: 'GAME - Graphics and Animation' },
    { code: 'HXIL', label: 'HXIL - Human X Interaction' },
    { code: 'TE3D', label: 'TE3D - Technology Design' },
  ];

  const disciplineList = [
    'Artificial Intelligence and Robotics',
    'Information and Network Security',
    'Databases and Information Systems',
    'Visual Graphics and User Interface',
    'Numerical Analysis and Computation',
    'Systems and Network Architecture',
    'Software Design and Code Compilers',
    'Theoretical Models and Algorithms',
  ];

  // Predefined recency ranges (with descriptive labels and numerical bounds)
  const dateRanges = [
    { start: 2025, end: 2026, text: 'Within last year', range: '2025 - 2026' },
    { start: 2023, end: 2026, text: 'Last 03 years', range: '2023 - 2026' },
    { start: 2021, end: 2026, text: 'Last 05 years', range: '2021 - 2026' },
    { start: 2016, end: 2026, text: 'Last 10 years', range: '2016 - 2026' },
    { start: 2000, end: 2026, text: 'Across all years', range: '2000 - 2026' },
  ];

  // Slider percentage calculations for track highlight
  const sliderStartNum = parseInt(startInput, 10) || MIN_YEAR;
  const sliderEndNum = parseInt(endInput, 10) || MAX_YEAR;
  const leftPercent = Math.max(0, Math.min(100, ((sliderStartNum - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100));
  const rightPercent = Math.max(0, Math.min(100, ((MAX_YEAR - sliderEndNum) / (MAX_YEAR - MIN_YEAR)) * 100));

  return (
    <aside className="w-full lg:w-72 space-y-4 shrink-0">
      <div className="border border-slate-200 bg-white p-4">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-200">
          Filter By Facet
        </h2>

        {/* 1. Collections (Multi-Select) */}
        <div className="py-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setCollectionOpen(!collectionOpen)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-dlsu-green transition text-left"
          >
            <span>Collections</span>
            {collectionOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {collectionOpen && (
            <div className="mt-2.5 space-y-1.5">
              {collectionList.map((col) => {
                const isSelected = selectedCollections.includes(col.code);
                return (
                  <button
                    key={col.code}
                    type="button"
                    onClick={() => handleToggleMultiFilter('collection', col.code)}
                    className={`w-full flex items-start text-[11.5px] py-1 px-1.5 transition text-left rounded-none group ${
                      isSelected
                        ? 'bg-dlsu-green/10 text-dlsu-green font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-start gap-2 min-w-0">
                      <span
                        className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 mt-0.5 rounded-none transition ${
                          isSelected
                            ? 'bg-dlsu-green border-dlsu-green text-white'
                            : 'border-slate-300 bg-white group-hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="leading-snug">{col.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Academic Department (Multi-Select) */}
        <div className="py-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setDeptOpen(!deptOpen)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-dlsu-green transition text-left"
          >
            <span>Department</span>
            {deptOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {deptOpen && (
            <div className="mt-2.5 space-y-1.5">
              {deptList.map((dept) => {
                const isSelected = selectedDepts.includes(dept.code);
                return (
                  <button
                    key={dept.code}
                    type="button"
                    onClick={() => handleToggleMultiFilter('dept', dept.code)}
                    className={`w-full flex items-start text-[11.5px] py-1 px-1.5 transition text-left rounded-none group ${
                      isSelected
                        ? 'bg-dlsu-green/10 text-dlsu-green font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-start gap-2 min-w-0">
                      <span
                        className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 mt-0.5 rounded-none transition ${
                          isSelected
                            ? 'bg-dlsu-green border-dlsu-green text-white'
                            : 'border-slate-300 bg-white group-hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="leading-snug">{dept.code} - {dept.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. AdRIC Laboratory (Multi-Select) */}
        <div className="py-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setLabOpen(!labOpen)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-dlsu-green transition text-left"
          >
            <span>AdRIC Laboratory</span>
            {labOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {labOpen && (
            <div className="mt-2 space-y-1">
              {labList.map((lab) => {
                const isSelected = selectedLabs.includes(lab.code);
                return (
                  <button
                    key={lab.code}
                    type="button"
                    onClick={() => handleToggleMultiFilter('lab', lab.code)}
                    className={`w-full flex items-start text-[11.5px] py-1 px-1.5 transition text-left rounded-none group ${
                      isSelected
                        ? 'bg-dlsu-green/10 text-dlsu-green font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-start gap-2 min-w-0">
                      <span
                        className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 mt-0.5 rounded-none transition ${
                          isSelected
                            ? 'bg-dlsu-green border-dlsu-green text-white'
                            : 'border-slate-300 bg-white group-hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="leading-snug">{lab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Research Discipline (Multi-Select) */}
        <div className="py-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setDisciplineOpen(!disciplineOpen)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-dlsu-green transition text-left"
          >
            <span>Research Discipline</span>
            {disciplineOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {disciplineOpen && (
            <div className="mt-2 space-y-1">
              {disciplineList.map((disc) => {
                const isSelected = selectedDisciplines.some(
                  (d) => d.toLowerCase() === disc.toLowerCase()
                );
                return (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => handleToggleDiscipline(disc)}
                    className={`w-full flex items-start text-[11.5px] py-1 px-1.5 transition text-left rounded-none group ${
                      isSelected
                        ? 'bg-dlsu-green/10 text-dlsu-green font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-start gap-2 min-w-0">
                      <span
                        className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 mt-0.5 rounded-none transition ${
                          isSelected
                            ? 'bg-dlsu-green border-dlsu-green text-white'
                            : 'border-slate-300 bg-white group-hover:border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="leading-snug">{disc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. Date Issued / Year (Minimal DSpace Slider & Ranges) */}
        <div className="pt-3">
          <button
            type="button"
            onClick={() => setDateOpen(!dateOpen)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-800 hover:text-dlsu-green transition text-left"
          >
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Date Issued</span>
            </span>
            {dateOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {dateOpen && (
            <div className="mt-3 space-y-3">
              {/* Start & End Square Inputs */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Start
                    </label>
                    <input
                      type="number"
                      min={MIN_YEAR}
                      max={MAX_YEAR}
                      value={startInput}
                      onChange={(e) => setStartInput(e.target.value)}
                      className="w-full h-8 px-2 border border-slate-300 bg-white text-xs font-mono text-slate-900 rounded-none focus:outline-none focus:border-slate-800 text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      End
                    </label>
                    <input
                      type="number"
                      min={MIN_YEAR}
                      max={MAX_YEAR}
                      value={endInput}
                      onChange={(e) => setEndInput(e.target.value)}
                      className="w-full h-8 px-2 border border-slate-300 bg-white text-xs font-mono text-slate-900 rounded-none focus:outline-none focus:border-slate-800 text-center"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyDateRange()}
                  className="w-full h-7 bg-dlsu-green hover:bg-dlsu-dark text-white text-[11px] font-semibold tracking-wider uppercase rounded-none transition flex items-center justify-center"
                >
                  Apply Date Range
                </button>
              </div>

              {/* Minimal Clean Range Slider Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="relative h-5 flex items-center">
                  {/* Subtle Background Track */}
                  <div className="absolute w-full h-1 bg-slate-200 rounded-none" />

                  {/* Active Highlight Track in DLSU Green */}
                  <div
                    className="absolute h-1 bg-dlsu-green"
                    style={{
                      left: `${leftPercent}%`,
                      right: `${rightPercent}%`,
                    }}
                  />

                  {/* Range Input for Start: Sleek Green Thumb */}
                  <input
                    type="range"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={sliderStartNum}
                    onChange={(e) => {
                      const val = Math.min(Number(e.target.value), sliderEndNum);
                      setStartInput(String(val));
                    }}
                    onMouseUp={() => handleApplyDateRange()}
                    onTouchEnd={() => handleApplyDateRange()}
                    className="absolute w-full h-1 appearance-none bg-transparent pointer-events-none z-20 cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:bg-dlsu-green [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:bg-dlsu-green [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-sm"
                  />

                  {/* Range Input for End: Sleek Green Thumb */}
                  <input
                    type="range"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={sliderEndNum}
                    onChange={(e) => {
                      const val = Math.max(Number(e.target.value), sliderStartNum);
                      setEndInput(String(val));
                    }}
                    onMouseUp={() => handleApplyDateRange()}
                    onTouchEnd={() => handleApplyDateRange()}
                    className="absolute w-full h-1 appearance-none bg-transparent pointer-events-none z-20 cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:bg-dlsu-green [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:bg-dlsu-green [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-sm"
                  />
                </div>

                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>{MIN_YEAR}</span>
                  <span>2010</span>
                  <span>2020</span>
                  <span>{MAX_YEAR}</span>
                </div>
              </div>

              {/* Predefined Date Ranges */}
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Date Ranges
                </span>
                {dateRanges.map((range) => {
                  const isSelected =
                    currentStartYear === String(range.start) &&
                    currentEndYear === String(range.end);

                  return (
                    <button
                      key={range.range}
                      type="button"
                      onClick={() => handleSelectQuickRange(range.start, range.end)}
                      className={`w-full flex items-center text-xs py-1 px-1.5 transition text-left rounded-none ${
                        isSelected
                          ? 'bg-dlsu-green/10 text-dlsu-green font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 shrink-0">
                        {isSelected && <Check className="w-3 h-3 shrink-0" />}
                        <span>{range.text}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 ml-2">
                        ({range.range})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

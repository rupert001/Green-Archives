'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowUpRight } from 'lucide-react';

export default function DashboardPage() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/discovery/results?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/discovery/results');
    }
  };

  const stats = [
    { label: 'Published Theses', value: '1,480+' },
    { label: 'Monthly Downloads', value: '14.2k' },
    { label: 'Monthly Visits', value: '48.6k' },
  ];

  const disciplines = [
    'Artificial Intelligence and Robotics',
    'Information and Network Security',
    'Databases and Information Systems',
    'Visual Graphics and User Interface',
    'Numerical Analysis and Computation',
    'Systems and Network Architecture',
    'Software Design and Code Compilers',
    'Theoretical Models and Algorithms',
  ];

  return (
    <div className="space-y-12 py-4 max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="space-y-6 pt-6">
        {/* Sentence Case Headline & 2-Line Description */}
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Departmental research made more accessible
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
            A centralized open repository for undergraduate theses, project documentation, and laboratory research at De La Salle University. Explore decades of verified student scholarship across every major field of computer studies.
          </p>
        </div>

        {/* Pixel-Perfect Flush Search Bar */}
        <form onSubmit={handleSearch} className="max-w-3xl">
          <div className="flex h-11 items-stretch border border-slate-300 bg-white focus-within:border-slate-900 transition rounded-none">
            <div className="flex items-center pl-3.5 pr-2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by keyword, author, or department..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none px-2 rounded-none"
            />
            <button
              type="submit"
              className="bg-dlsu-green hover:bg-dlsu-dark text-white text-xs font-semibold px-5 flex items-center justify-center transition shrink-0 rounded-none"
            >
              Search
            </button>
          </div>
        </form>

        {/* Compact Metrics Strip */}
        <div className="inline-flex flex-wrap items-center gap-6 pt-2 border-t border-slate-200 text-xs">
          {stats.map((stat, idx) => (
            <div key={stat.label} className="flex items-center gap-2 text-slate-600">
              <span className="font-mono font-bold text-slate-900 text-sm">{stat.value}</span>
              <span className="text-slate-400 text-xs">{stat.label}</span>
              {idx < stats.length - 1 && (
                <span className="text-slate-300 ml-4">/</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Research Disciplines Grid */}
      <section className="space-y-4 pt-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Research Disciplines
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a field to view verified academic manuscripts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {disciplines.map((discipline) => (
            <Link
              key={discipline}
              href={`/discovery/results?discipline=${encodeURIComponent(discipline)}`}
              className="p-4 border border-slate-200 bg-white hover:border-dlsu-green hover:bg-slate-50/50 transition group flex items-center justify-between rounded-none shadow-none"
            >
              <span className="text-xs sm:text-sm font-medium text-slate-800 group-hover:text-dlsu-green group-hover:underline group-hover:decoration-dlsu-green group-hover:underline-offset-4 transition">
                {discipline}
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-dlsu-green group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0 ml-3" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

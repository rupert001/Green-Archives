import Link from 'next/link';
import { PublicationItem } from '@/types/database';
import { FileText, ShieldCheck } from 'lucide-react';

interface PublicationCardProps {
  publication: PublicationItem;
}

export default function PublicationCard({ publication }: PublicationCardProps) {
  const deptLabels: Record<string, string> = {
    CT: 'Computer Technology',
    IT: 'Information Technology',
    ST: 'Software Technology',
  };

  return (
    <article className="border border-slate-200 bg-white p-5 hover:border-slate-400 transition rounded-none shadow-none space-y-3">
      {/* Title */}
      <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
        <Link
          href={`/discovery/profile?id=${publication.submission_id}`}
          className="hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 transition"
        >
          {publication.work_title}
        </Link>
      </h2>

      {/* Author and Citation Line */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">
          {publication.author_name}
        </span>
        <span className="text-slate-300">•</span>
        <span className="font-mono text-slate-500">{publication.year}</span>
        <span className="text-slate-300">•</span>
        <span>{deptLabels[publication.home_dept] || publication.home_dept}</span>
        <span className="text-slate-300">•</span>
        <span className="text-slate-500">{publication.degree_name}</span>
      </div>

      {/* Abstract Snippet */}
      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
        {publication.abstract_text}
      </p>

      {/* Classification Badges */}
      <div className="pt-2 flex flex-wrap items-center gap-2">
        {/* Lab Badge */}
        {publication.adric_lab && (
          <span className="inline-flex items-center gap-1 bg-dlsu-green/10 text-dlsu-green border border-dlsu-green/30 px-2 py-0.5 text-[11px] font-semibold rounded-none">
            <span>AdRIC:</span>
            <span>{publication.adric_lab}</span>
          </span>
        )}

        {/* Discipline Badge */}
        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 text-[11px] rounded-none">
          <FileText className="w-3 h-3 text-slate-400" />
          <span>{publication.discipline}</span>
        </span>

        {/* IP Protection Notice */}
        {publication.ip_covered && (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 text-[11px] font-medium rounded-none">
            <ShieldCheck className="w-3 h-3 text-amber-600" />
            <span>IP Policy Protected</span>
          </span>
        )}
      </div>
    </article>
  );
}

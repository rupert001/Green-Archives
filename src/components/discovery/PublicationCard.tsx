import Link from 'next/link';
import { PublicationItem } from '@/types/database';
import { FileText, ShieldCheck } from 'lucide-react';

interface PublicationCardProps {
  publication: PublicationItem;
}

// Map academic degree, department, and collection to standard CCS course acronyms
export function getCourseAcronym(
  degreeName?: string | null,
  homeDept?: string | null,
  collectionSeries?: string | null
): string {
  const d = (degreeName || '').trim().toLowerCase();
  const series = (collectionSeries || '').trim().toUpperCase();
  const dept = (homeDept || '').trim().toUpperCase();

  // 1. Dual Degree (Honors BS + MS)
  if ((d.includes('honors') && d.includes('master')) || d.includes('bsmscs')) {
    return 'BSMSCS';
  }

  // 2. Doctorates
  if (
    d.includes('doctor of philosophy') ||
    d.includes('phdcs') ||
    d.includes('ph.d') ||
    (series === 'ETDD' && dept === 'ST')
  ) {
    return 'PhDCS';
  }
  if (
    d.includes('doctor in information technology') ||
    d.includes('dit') ||
    (series === 'ETDD' && (dept === 'IT' || dept === 'CT'))
  ) {
    return 'DIT';
  }

  // 3. Bachelor's with Specific Major or Track
  if (d.includes('network and information security') || d.includes('nis')) {
    return 'BSCS-NIS';
  }
  if (d.includes('computer systems engineering') || d.includes('cse')) {
    return 'BS-CSE';
  }
  if (d.includes('game design') || d.includes('bsied-gd')) {
    return 'BSIED-GD';
  }
  if (
    d.includes('game development') ||
    d.includes('game audio') ||
    d.includes('game art') ||
    d.includes('bsied-gad') ||
    d.includes('gad')
  ) {
    return 'BSIED-GAD';
  }
  if (d.includes('information systems') || d.includes('bs-is') || d.includes('bsis')) {
    return 'BS-IS';
  }
  if (d.includes('software technology') && (d.includes('bachelor') || series === 'ETDB')) {
    return 'BSCS-ST';
  }
  if (d.includes('information technology') && (d.includes('bachelor') || series === 'ETDB')) {
    return 'BS-IT';
  }

  // 4. Master's Programs
  if (
    (d.includes('master') || series === 'ETDM') &&
    (d.includes('information security') || d.includes('minfsec'))
  ) {
    return 'MINFSEC';
  }
  if (
    (d.includes('master') || series === 'ETDM') &&
    (d.includes('data science') || d.includes('msds'))
  ) {
    return 'MSDS';
  }
  if (
    (d.includes('master') || series === 'ETDM') &&
    (d.includes('information technology') || d.includes('msit') || dept === 'IT')
  ) {
    return 'MSIT';
  }
  if (
    (d.includes('master') || series === 'ETDM') &&
    (d.includes('computer science') || d.includes('mscs') || dept === 'ST' || dept === 'CT')
  ) {
    return 'MSCS';
  }

  // 5. Fallback by Collection Series and Department
  if (series === 'ETDB') {
    if (dept === 'IT') return 'BS-IT';
    if (dept === 'CT') return 'BS-CSE';
    return 'BSCS-ST';
  }
  if (series === 'ETDD') {
    return dept === 'IT' ? 'DIT' : 'PhDCS';
  }
  if (series === 'ETDM') {
    return dept === 'IT' ? 'MSIT' : 'MSCS';
  }

  return 'BSCS-ST';
}

function formatSingleAuthor(name: string): string {
  const clean = (name || '').trim();
  if (!clean) return 'Academic Scholar';

  if (clean.includes(',')) {
    const parts = clean.split(',');
    const lastName = parts[0].trim();
    const rest = parts.slice(1).join(',').trim();
    const tokens = rest.split(/\s+/).filter(Boolean);
    const initials: string[] = [];

    for (const t of tokens) {
      if (/^(jr|sr|ii|iii|iv)\.?$/i.test(t)) {
        initials.push(t);
      } else if (t) {
        initials.push(`${t[0].toUpperCase()}.`);
      }
    }

    const initialsPart = initials.length > 0 ? ` ${initials.join(' ')}` : '';
    return `${lastName},${initialsPart}`;
  }

  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length === 1) return tokens[0];
  const lastName = tokens[tokens.length - 1];
  const initials = tokens
    .slice(0, -1)
    .map((t) => `${t[0].toUpperCase()}.`)
    .join(' ');
  return `${lastName}, ${initials}`;
}

export function formatAuthorSurnameInitials(authorsStr: string | null | undefined): string {
  if (!authorsStr) return 'Academic Scholar';
  const authorList = authorsStr
    .split(';')
    .map((a) => a.trim())
    .filter(Boolean);

  if (authorList.length === 0) return 'Academic Scholar';
  return authorList.map(formatSingleAuthor).join('; ');
}

export default function PublicationCard({ publication }: PublicationCardProps) {
  const formattedAuthors = formatAuthorSurnameInitials(publication.author_name);
  const courseAcronym = getCourseAcronym(
    publication.degree_name,
    publication.home_dept,
    publication.collection_series
  );

  const deptLabels: Record<string, string> = {
    CT: 'Computer Technology',
    IT: 'Information Technology',
    ST: 'Software Technology',
  };
  const deptName = deptLabels[publication.home_dept] || publication.home_dept || 'Computer Studies';
  const isBachelors =
    publication.collection_series === 'ETDB' ||
    publication.collection_level === 'etdb' ||
    (courseAcronym.startsWith('BS') && courseAcronym !== 'BSMSCS');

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

      {/* Author and Metadata Lines */}
      <div className="text-xs space-y-1">
        {/* surname, initial/s */}
        <div className="font-semibold text-slate-800">
          {formattedAuthors}
        </div>

        {/* year dot department dot major/course (in acronyms) */}
        <div className="flex items-center gap-1.5 text-slate-500">
          <span className="font-mono">{publication.year}</span>
          <span className="text-slate-300 font-bold">·</span>
          <span>{deptName}</span>
          <span className="text-slate-300 font-bold">·</span>
          <span>{courseAcronym}</span>
        </div>
      </div>

      {/* Abstract Snippet */}
      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
        {publication.abstract_text}
      </p>

      {/* Classification Badges */}
      <div className="pt-2 flex flex-wrap items-center gap-2">
        {/* Lab Badge (Graduate & Doctorate publications only; Bachelor's theses have no lab assigned) */}
        {!isBachelors && publication.adric_lab && (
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

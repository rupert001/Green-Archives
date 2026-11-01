import { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ArrowLeft } from 'lucide-react';
import ProfileClientActions from '@/components/discovery/ProfileClientActions';
import ProfileSkeleton from '@/components/discovery/ProfileSkeleton';

interface ProfilePageProps {
  searchParams: Promise<{
    id?: string;
  }>;
}

// Laboratory labels matched directly from Navbar dropdown options
const adricLabMap: Record<string, string> = {
  BIOL: 'BioL - Bioinformatics Lab',
  CAR: 'CAR - Automation Research',
  CITE4D: 'CITE4D - ICT for Development',
  CeLT: 'CeLT - Language Technologies',
  CeHCI: 'CeHCI - Computer Innovations',
  CNIS: 'CNIS - Information Security',
  CIVI: 'CIVI - Visual Innovations',
  GAME: 'GAME - Graphics and Animation',
  HXIL: 'HXIL - Human X Interaction',
  TE3D: 'TE3D - Technology Design',
};

// Format author name into standard APA initials (e.g. Espiritu, P. E. V. or Buenaventura, J. J.)
function formatSingleAuthor(name: string): string {
  if (!name) return 'Academic Scholar';
  const cleanName = name.trim();

  // If already formatted like "Last, First Middle"
  if (cleanName.includes(',')) {
    const parts = cleanName.split(',');
    const lastName = parts[0].trim();
    const rest = parts.slice(1).join(',').trim();
    const initials = rest
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => {
        if (/^(jr|sr|ii|iii|iv)\.?$/i.test(part)) return part;
        return `${part[0].toUpperCase()}.`;
      })
      .join(' ');
    return initials ? `${lastName}, ${initials}` : lastName;
  }

  // If formatted like "First Middle Last"
  const tokens = cleanName.split(/\s+/).filter(Boolean);
  if (tokens.length === 1) return tokens[0];
  const lastName = tokens[tokens.length - 1];
  const initials = tokens
    .slice(0, -1)
    .map((part) => `${part[0].toUpperCase()}.`)
    .join(' ');
  return `${lastName}, ${initials}`;
}

// Format multi-author roster into standard APA citation structure with ampersand
function formatAnimoCitationAuthors(authorsStr: string): string {
  if (!authorsStr) return 'Academic Scholar';
  const authorList = authorsStr
    .split(';')
    .map((a) => a.trim())
    .filter(Boolean);
  const formatted = authorList.map(formatSingleAuthor).filter(Boolean);
  if (formatted.length === 0) return 'Academic Scholar';
  if (formatted.length === 1) return formatted[0];
  if (formatted.length === 2) return `${formatted[0]} & ${formatted[1]}`;
  return `${formatted.slice(0, -1).join(', ')}, & ${formatted[formatted.length - 1]}`;
}

// Clean abstract text by removal of repetitive keyword blocks and detached statements
function parseAbstract(rawText: string): { cleanText: string; extractedKeywords: string[] } {
  if (!rawText) return { cleanText: '', extractedKeywords: [] };

  // 1. Strip trailing keywords block like "\nKeywords: ...", "\n\nKey Words: ...", or "\nIndex Terms: ..."
  const match = rawText.match(
    /(\r?\n\s*|\.\s+)(?:Keywords?|Key\s*Words?|Index\s*Terms?)[\s:—–-]+([\s\S]*)$/i
  );

  let mainText = rawText;
  let extractedKeywords: string[] = [];

  if (match && match.index !== undefined) {
    mainText = rawText.slice(0, match.index).trim();
    if (!mainText.endsWith('.')) mainText += '.';

    const rawKw = match[2].trim();
    extractedKeywords = rawKw
      .split(/[;,]/)
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
  }

  // 2. Remove detached trailing sentences (e.g. data availability, code links, or repository URLs)
  const paragraphs = mainText
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const filteredParagraphs: string[] = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const isLast = i === paragraphs.length - 1;

    // Detect detached trailing sentences (data/source code statements, standalone links, or URL blocks)
    const isDetachedStatement =
      isLast &&
      paragraphs.length > 1 &&
      (/(?:data|source\s+code|code|dataset|model|repository|analyses|experiment|implementation)\b.*(?:available|accessible|found\s+at|hosted|released|github|gitlab|zenodo|url|link|http)/i.test(p) ||
        /https?:\/\//i.test(p) ||
        /^(?:available\s+at|source\s+code\b|all\s+data\b|code\s+and\s+data\b)/i.test(p));

    if (!isDetachedStatement) {
      filteredParagraphs.push(p);
    }
  }

  return { cleanText: filteredParagraphs.join('\n\n'), extractedKeywords };
}

// Render comma- or semicolon-separated rosters with each name on its own line
function renderNameList(namesStr: string | null | undefined) {
  if (!namesStr) return null;
  const names = namesStr
    .split(/[,;\n]/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  if (names.length === 0) return null;

  return (
    <div className="space-y-1">
      {names.map((name, idx) => (
        <div key={idx} className="text-slate-800 font-medium">
          {name}
        </div>
      ))}
    </div>
  );
}

export const dynamic = 'force-dynamic';

async function ProfileContent({ searchParams }: ProfilePageProps) {
  const resolvedParams = await searchParams;
  const submissionId = resolvedParams.id;

  if (!submissionId) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Record Identifier Absent</h1>
        <p className="text-sm text-slate-500">
          No publication record was requested for review.
        </p>
        <div className="pt-2">
          <Link
            href="/discovery/results"
            className="inline-flex items-center gap-2 h-9 px-5 bg-dlsu-green hover:bg-dlsu-dark text-white text-xs font-semibold uppercase tracking-wider transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Search</span>
          </Link>
        </div>
      </div>
    );
  }

  // Fetch publication record directly from Supabase
  let submission: any = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        submission_id,
        student_id,
        work_title,
        author_name,
        adviser_name,
        panel_chair,
        panel_members,
        keywords,
        embargo_date,
        abstract_text,
        discipline,
        adric_lab,
        collection_series,
        degree_name,
        release_type,
        embargo_span,
        ip_covered,
        review_state,
        created_on,
        updated_on,
        users:student_id (
          full_name,
          email_address,
          home_dept
        ),
        submission_panel (
          panel_role,
          name_public,
          users:panelist_id (
            full_name
          )
        )
      `)
      .eq('submission_id', submissionId)
      .maybeSingle();

    if (!error && data) {
      submission = data;
    }
  } catch {
    submission = null;
  }

  if (!submission) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Publication Not Found</h1>
        <p className="text-sm text-slate-500">
          The requested publication does not exist in the repository.
        </p>
        <div className="pt-2">
          <Link
            href="/discovery/results"
            className="inline-flex items-center gap-2 h-9 px-5 bg-dlsu-green hover:bg-dlsu-dark text-white text-xs font-semibold uppercase tracking-wider transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Search</span>
          </Link>
        </div>
      </div>
    );
  }

  // Parse Metadata
  const userObj = Array.isArray(submission.users) ? submission.users[0] : submission.users;
  const authorDisplay = submission.author_name || userObj?.full_name || 'Academic Scholar';
  const authorList = authorDisplay
    .split(';')
    .map((a: string) => a.trim())
    .filter(Boolean);
  const pubDate = new Date(submission.created_on);
  const pubYear = pubDate.getFullYear();
  const pubMonthName = pubDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const deptMap: Record<string, string> = {
    ST: 'Software Technology',
    IT: 'Information Technology',
    CT: 'Computer Technology',
  };
  const deptCode = userObj?.home_dept || 'ST';
  const deptName = deptMap[deptCode] || deptCode;

  // Clean institutional series title (e.g. "Software Technology Master's Theses")
  const seriesNames: Record<string, Record<string, string>> = {
    ST: {
      ETDB: "Software Technology Bachelor's Theses",
      ETDM: "Software Technology Master's Theses",
      ETDD: "Software Technology Dissertations",
    },
    IT: {
      ETDB: "Information Technology Bachelor's Theses",
      ETDM: "Information Technology Master's Theses",
      ETDD: "Information Technology Dissertations",
    },
    CT: {
      ETDB: "Computer Technology Bachelor's Theses",
      ETDM: "Computer Technology Master's Theses",
      ETDD: "Computer Technology Theses",
    },
  };
  const seriesTitle =
    seriesNames[deptCode]?.[submission.collection_series] ||
    `${deptName} ${submission.collection_series}`;

  const documentTypeLabels: Record<string, string> = {
    ETDB: "Bachelor's Thesis",
    ETDM: "Master's Thesis",
    ETDD: 'Doctoral Dissertation',
  };
  const documentType = documentTypeLabels[submission.collection_series] || "Master's Thesis";

  // Clean abstract & remove trailing repetitive keywords and detached statements
  const { cleanText: abstractClean, extractedKeywords } = parseAbstract(submission.abstract_text);

  // Split abstract into distinct paragraphs to preserve vertical separation
  const abstractParagraphs = abstractClean
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  // Panelists & Mentors
  const panelList = Array.isArray(submission.submission_panel) ? submission.submission_panel : [];
  const adviser = submission.adviser_name || panelList.find((p: any) => p.panel_role === 'adviser')?.users?.full_name;
  const chair = submission.panel_chair || panelList.find((p: any) => p.panel_role === 'chair')?.users?.full_name;
  const members = submission.panel_members;

  // Subject Keywords (parsed from submission.keywords + abstract extraction, strictly exclude author names)
  const isAuthorKeyword = (k: string) => {
    const kLower = k.toLowerCase().trim();
    return authorList.some((auth: string) => {
      const authLower = auth.toLowerCase().trim();
      if (kLower === authLower) return true;
      const parts = authLower.split(',').map((p) => p.trim());
      if (parts.length > 0 && parts[0].length > 2 && kLower === parts[0]) return true;
      return false;
    });
  };

  const rawKeywords: string[] = [];
  if (submission.keywords) {
    submission.keywords
      .split(/[;,]/)
      .map((k: string) => k.trim())
      .filter((k: string) => k.length > 0)
      .forEach((k: string) => {
        if (!rawKeywords.includes(k) && !isAuthorKeyword(k)) {
          rawKeywords.push(k);
        }
      });
  }

  // Also include any keywords that were in the abstract block if not already present
  extractedKeywords.forEach((k: string) => {
    if (!rawKeywords.includes(k) && !isAuthorKeyword(k)) {
      rawKeywords.push(k);
    }
  });

  // Recommended Citation Format:
  // e.g.: Espiritu, P. E. V. (2025). TaG-GEC: A Supervised Formality Style Transfer Framework...
  const authorCitation = formatAnimoCitationAuthors(authorDisplay);
  const titleClean = submission.work_title.trim();
  const titleWithPeriod = titleClean.endsWith('.') ? titleClean : `${titleClean}.`;
  const animoCitation = `${authorCitation} (${pubYear}). ${titleWithPeriod}`;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* 1. Academic Breadcrumb Path */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 truncate">
          <Link href="/" className="hover:text-dlsu-green transition">
            Home
          </Link>
          <span className="text-slate-300">/</span>
          <Link href={`/discovery/results?dept=${deptCode}`} className="hover:text-dlsu-green transition">
            {deptName}
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            href={`/discovery/results?collection=${submission.collection_series.toLowerCase()}`}
            className="hover:text-dlsu-green transition"
          >
            {submission.collection_series}
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 font-medium truncate max-w-xs">
            {submission.work_title}
          </span>
        </div>

        <Link
          href="/discovery/results"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-dlsu-green transition shrink-0 ml-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Results</span>
        </Link>
      </nav>

      {/* 2. Document Presentation Container (Centered Single-Column Architecture) */}
      <div className="bg-white border border-slate-200 p-8 sm:p-14 shadow-xs">
        <article className="space-y-8">
          {/* Series Banner */}
          <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-dlsu-green">
              {seriesTitle}
            </span>
            <span className="text-xs font-mono text-slate-400">
              DLSU CCS Repository
            </span>
          </div>

          {/* Title & Author Header */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-serif text-slate-950 leading-snug tracking-tight">
              {submission.work_title}
            </h1>

            <div className="text-sm text-slate-700 pt-1 space-y-1">
              {authorList.map((auth: string, idx: number) => (
                <div key={idx}>
                  <span className="font-bold text-slate-900">{auth}</span>
                  <span className="text-slate-400 mx-2">,</span>
                  <span className="text-slate-600">De La Salle University, Manila</span>
                </div>
              ))}
            </div>
          </div>

          {/* Document Attributes Table (Clean Label-Value Flow matching Animo Repository) */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-xs border-y border-slate-200 py-6">
            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                Date of Publication
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                {pubMonthName}
              </dd>
            </div>

            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                Document Type
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                {documentType}
              </dd>
            </div>

            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                Degree Program
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                {submission.degree_name}
              </dd>
            </div>

            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                College
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                College of Computer Studies
              </dd>
            </div>

            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                Department / Unit
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                {deptName}
              </dd>
            </div>

            <div>
              <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                Research Discipline
              </dt>
              <dd className="text-slate-800 font-medium mt-0.5">
                {submission.discipline}
              </dd>
            </div>

            {submission.collection_series !== 'ETDB' && submission.adric_lab && (
              <div>
                <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  AdRIC Research Center
                </dt>
                <dd className="text-dlsu-green font-bold mt-0.5">
                  {adricLabMap[submission.adric_lab.toUpperCase()] || submission.adric_lab}
                </dd>
              </div>
            )}

            {adviser && (
              <div>
                <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  Thesis Advisor
                </dt>
                <dd className="mt-0.5">
                  {renderNameList(adviser)}
                </dd>
              </div>
            )}

            {chair && (
              <div>
                <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  Defense Panel Chair
                </dt>
                <dd className="mt-0.5">
                  {renderNameList(chair)}
                </dd>
              </div>
            )}

            {members && (
              <div>
                <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  Defense Panel Member
                </dt>
                <dd className="mt-0.5">
                  {renderNameList(members)}
                </dd>
              </div>
            )}

            {submission.embargo_date && (
              <div>
                <dt className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  Embargo Period
                </dt>
                <dd className="text-amber-800 font-medium mt-0.5">
                  {submission.embargo_date}
                </dd>
              </div>
            )}
          </dl>

          {/* Abstract Section */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1.5">
              Abstract
            </h2>
            <div className="text-slate-800 text-sm leading-relaxed font-sans text-justify pt-1 space-y-6">
              {abstractParagraphs.map((paragraph: string, idx: number) => (
                <p key={idx} className="leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {/* Subject Keywords Section */}
          {rawKeywords.length > 0 && (
            <section className="space-y-2.5 pt-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1.5">
                Subject Keywords
              </h2>
              <div className="flex flex-wrap gap-2 pt-1">
                {rawKeywords.map((keyword: string, idx: number) => (
                  <span
                    key={`${keyword}-${idx}`}
                    className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 text-xs"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Citation Section */}
          <section className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900">
                Recommended Citation
              </h2>
              <ProfileClientActions mode="citation" citationText={animoCitation} />
            </div>
            <div className="bg-slate-50 border border-slate-200 p-4 text-xs font-mono text-slate-800 leading-relaxed select-all">
              {animoCitation}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}

export default function DiscoveryProfilePage(props: ProfilePageProps) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent {...props} />
    </Suspense>
  );
}

import { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { PublicationItem, getCollectionLevel } from '@/types/database';
import ResultsHeader from '@/components/discovery/ResultsHeader';
import FacetSidebar from '@/components/discovery/FacetSidebar';
import PublicationCard from '@/components/discovery/PublicationCard';
import ResultsSkeleton from '@/components/discovery/ResultsSkeleton';
import { ChevronRight } from 'lucide-react';

interface ResultsPageProps {
  searchParams: Promise<{
    q?: string;
    collection?: string | string[];
    dept?: string | string[];
    lab?: string | string[];
    discipline?: string | string[];
    startYear?: string;
    endYear?: string;
    year?: string;
  }>;
}

export const dynamic = 'force-dynamic';

async function ResultsContent({ searchParams }: ResultsPageProps) {
  const resolvedParams = await searchParams;

  const queryQ = (resolvedParams.q || '').trim();

  const rawCollection = resolvedParams.collection;
  const selectedCollections: string[] = (
    Array.isArray(rawCollection)
      ? rawCollection.flatMap((s) => s.split(','))
      : typeof rawCollection === 'string'
      ? rawCollection.split(',')
      : []
  )
    .map((s) => {
      const c = s.trim().toLowerCase();
      if (c === 'bachelors') return 'etdb';
      if (c === 'masters') return 'etdm';
      if (c === 'dissertations') return 'etdd';
      return c;
    })
    .filter(Boolean);

  const rawDept = resolvedParams.dept;
  const selectedDepts: string[] = (
    Array.isArray(rawDept)
      ? rawDept.flatMap((s) => s.split(','))
      : typeof rawDept === 'string'
      ? rawDept.split(',')
      : []
  ).map((s) => s.trim().toUpperCase()).filter(Boolean);

  const rawLab = resolvedParams.lab;
  const selectedLabs: string[] = (
    Array.isArray(rawLab)
      ? rawLab.flatMap((s) => s.split(','))
      : typeof rawLab === 'string'
      ? rawLab.split(',')
      : []
  ).map((s) => s.trim().toUpperCase()).filter(Boolean);

  const rawDiscipline = resolvedParams.discipline;
  const selectedDisciplines: string[] = (
    Array.isArray(rawDiscipline)
      ? rawDiscipline.flatMap((s) => s.split(','))
      : typeof rawDiscipline === 'string'
      ? rawDiscipline.split(',')
      : []
  ).map((s) => s.trim().toLowerCase()).filter(Boolean);

  const queryStartYear = resolvedParams.startYear ? parseInt(resolvedParams.startYear, 10) : undefined;
  const queryEndYear = resolvedParams.endYear ? parseInt(resolvedParams.endYear, 10) : undefined;
  const queryYear = (resolvedParams.year || '').trim();

  // 1. Fetch published records directly from Supabase (Zero mock/placeholder data)
  let allItems: PublicationItem[] = [];

  try {
    const supabase = await createClient();
    const { data: dbData, error } = await supabase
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
        users:student_id (
          full_name,
          home_dept
        )
      `)
      .eq('review_state', 'published')
      .order('created_on', { ascending: false });

    if (!error && dbData && dbData.length > 0) {
      allItems = dbData.map((row: any) => {
        const userObj = Array.isArray(row.users) ? row.users[0] : row.users;
        const createdDate = new Date(row.created_on);
        return {
          submission_id: row.submission_id,
          student_id: row.student_id,
          author_name: row.author_name || userObj?.full_name || 'Academic Scholar',
          adviser_name: row.adviser_name,
          panel_chair: row.panel_chair,
          panel_members: row.panel_members,
          keywords: row.keywords,
          work_title: row.work_title,
          abstract_text: row.abstract_text,
          discipline: row.discipline,
          adric_lab: row.adric_lab,
          home_dept: userObj?.home_dept || 'ST',
          degree_name: row.degree_name,
          collection_series: row.collection_series,
          collection_level: getCollectionLevel(row.degree_name),
          release_type: row.release_type,
          embargo_date: row.embargo_date,
          embargo_span: row.embargo_span,
          ip_covered: row.ip_covered,
          review_state: row.review_state,
          created_on: row.created_on,
          year: createdDate.getFullYear(),
        };
      });
    }
  } catch {
    // Database connection or query error; return empty results
    allItems = [];
  }

  // 2. Apply active filters on real Supabase publications
  const filteredItems = allItems.filter((item) => {
    // Keyword search filter
    if (queryQ) {
      const qLower = queryQ.toLowerCase();
      const matchTitle = item.work_title.toLowerCase().includes(qLower);
      const matchAbstract = item.abstract_text.toLowerCase().includes(qLower);
      const matchAuthor = item.author_name.toLowerCase().includes(qLower);
      const matchKeywords = item.keywords ? item.keywords.toLowerCase().includes(qLower) : false;
      if (!matchTitle && !matchAbstract && !matchAuthor && !matchKeywords) {
        return false;
      }
    }

    // Collection filter (matches ANY selected collection)
    if (selectedCollections.length > 0) {
      const itemCol = item.collection_level || getCollectionLevel(item.degree_name);
      if (!selectedCollections.includes(itemCol)) {
        return false;
      }
    }

    // Department filter (matches ANY selected department)
    if (selectedDepts.length > 0) {
      if (!selectedDepts.includes(item.home_dept.toUpperCase())) {
        return false;
      }
    }

    // Laboratory filter (matches ANY selected laboratory)
    if (selectedLabs.length > 0) {
      if (!item.adric_lab || !selectedLabs.includes(item.adric_lab.toUpperCase())) {
        return false;
      }
    }

    // Discipline filter (matches ANY selected discipline)
    if (selectedDisciplines.length > 0) {
      if (!selectedDisciplines.includes(item.discipline.toLowerCase())) {
        return false;
      }
    }

    // Date range filter
    if (queryStartYear !== undefined && !isNaN(queryStartYear)) {
      if (item.year < queryStartYear) {
        return false;
      }
    }

    if (queryEndYear !== undefined && !isNaN(queryEndYear)) {
      if (item.year > queryEndYear) {
        return false;
      }
    }

    // Legacy single year filter
    if (queryYear && queryStartYear === undefined && queryEndYear === undefined) {
      if (String(item.year) !== queryYear) {
        return false;
      }
    }

    return true;
  });

  const totalCount = filteredItems.length;
  const startIndex = totalCount > 0 ? 1 : 0;
  const endIndex = totalCount;

  return (
    <div className="space-y-6 py-2 max-w-5xl mx-auto">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-dlsu-green transition">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-800 font-semibold">Publications</span>
      </nav>

      {/* DSpace Style Results Header */}
      <ResultsHeader
        totalCount={totalCount}
        startIndex={startIndex}
        endIndex={endIndex}
      />

      {/* Main Content Area: Facet Sidebar + Publications List */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Facet Filter Sidebar */}
        <FacetSidebar allPublications={allItems} />

        {/* Right Publications Results Stream */}
        <main className="flex-1 w-full space-y-4">
          {filteredItems.length > 0 ? (
            filteredItems.map((publication) => (
              <PublicationCard
                key={publication.submission_id}
                publication={publication}
              />
            ))
          ) : (
            <div className="border border-slate-200 bg-white p-12 text-center space-y-3">
              <h3 className="text-sm font-bold text-slate-800">
                No publications match the selected criteria.
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Adjust your search keywords or clear active facet filters to view broader repository records.
              </p>
              <div className="pt-2">
                <Link
                  href="/discovery/results"
                  className="inline-flex items-center text-xs font-semibold text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4"
                >
                  Reset all filters
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function DiscoveryResultsPage(props: ResultsPageProps) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <ResultsContent {...props} />
    </Suspense>
  );
}

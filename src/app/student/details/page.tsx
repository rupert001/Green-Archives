import Link from 'next/link';

export default function StudentDetailsIndexPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-4">
      <Link href="/student/queue" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Submissions</Link>
      <h1 className="text-2xl font-bold text-gray-900">08_Stu_Submission-Detail</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/student/details</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

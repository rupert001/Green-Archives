import Link from 'next/link';

export default function CoordinatorFormIndexPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-4">
      <Link href="/coordinator/queue" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Queue</Link>
      <h1 className="text-2xl font-bold text-gray-900">09_Coord_Review-Form</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/coordinator/form</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

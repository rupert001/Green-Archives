import Link from 'next/link';

export default function AdminDetailsIndexPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-4">
      <Link href="/administrator/queue" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Queue</Link>
      <h1 className="text-2xl font-bold text-gray-900">14_Admin_Approval-Detail</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/administrator/details</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

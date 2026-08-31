import Link from 'next/link';

export default function AdminFormIndexPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-4">
      <Link href="/administrator/queue" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Queue</Link>
      <h1 className="text-2xl font-bold text-gray-900">12_Admin_Approval-Form</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/administrator/form</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

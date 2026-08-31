import Link from 'next/link';

export default function DiscoveryProfileIndexPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 space-y-4">
      <Link href="/discovery/results" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Results</Link>
      <h1 className="text-2xl font-bold text-gray-900">05_Disc_Project-Profile</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/discovery/profile</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

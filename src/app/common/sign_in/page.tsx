import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="max-w-md mx-auto py-12 space-y-4">
      <Link href="/" className="text-xs text-gray-500 hover:text-dlsu-green">← Back to Overview</Link>
      <h1 className="text-2xl font-bold text-gray-900">01_Auth_Sign-in</h1>
      <p className="text-sm text-gray-500">Route: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/common/sign_in</code></p>
      {/* Ready for your custom design */}
    </div>
  );
}

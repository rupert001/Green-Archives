import Link from 'next/link';

export default function HomePage() {
  const domains = [
    {
      title: 'common/',
      color: 'border-slate-300',
      routes: [
        { label: '01_Auth_Sign-in', path: '/common/sign_in' },
        { label: '02_Auth_Sign-up', path: '/common/sign_up' },
        { label: '03_Repository_Dashboard', path: '/common/dashboard' },
      ],
    },
    {
      title: 'discovery/',
      color: 'border-emerald-300',
      routes: [
        { label: '04_Disc_Search-Results', path: '/discovery/results' },
        { label: '05_Disc_Project-Profile', path: '/discovery/profile' },
      ],
    },
    {
      title: 'student/',
      color: 'border-blue-300',
      routes: [
        { label: '06_Stu_Submission-Form', path: '/student/form' },
        { label: '07_Stu_Submission-List (queue)', path: '/student/queue' },
        { label: '08_Stu_Submission-Detail', path: '/student/details' },
      ],
    },
    {
      title: 'coordinator/',
      color: 'border-indigo-300',
      routes: [
        { label: '09_Coord_Review-Form', path: '/coordinator/form' },
        { label: '10_Coord_Review-List (queue)', path: '/coordinator/queue' },
        { label: '11_Coord_Review-Detail', path: '/coordinator/details' },
      ],
    },
    {
      title: 'administrator/',
      color: 'border-amber-300',
      routes: [
        { label: '12_Admin_Approval-Form', path: '/administrator/form' },
        { label: '13_Admin_Approval-List (queue)', path: '/administrator/queue' },
        { label: '14_Admin_Approval-Detail', path: '/administrator/details' },
      ],
    },
    {
      title: 'assistant/',
      color: 'border-purple-300',
      routes: [
        { label: '15_Staff_Prep-Form', path: '/assistant/form' },
        { label: '16_Staff_Prep-List (queue)', path: '/assistant/queue' },
        { label: '17_Staff_Prep-Detail', path: '/assistant/details' },
      ],
    },
  ];

  return (
    <div className="space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">The Green Archives</h1>
        <p className="text-sm text-gray-600 mt-1">
          DLSU College of Computer Studies — 17 Screens Directory Map
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {domains.map((dom, idx) => (
          <div key={idx} className={`p-5 rounded-2xl bg-white border ${dom.color} shadow-sm space-y-3`}>
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-sm font-bold font-mono text-gray-900">
                {dom.title}
              </h2>
              <span className="text-[11px] font-semibold text-gray-400 uppercase">
                {dom.routes.length} screens
              </span>
            </div>
            <ul className="space-y-2">
              {dom.routes.map((route, rIdx) => (
                <li key={rIdx}>
                  <Link
                    href={route.path}
                    className="text-xs font-medium text-dlsu-green hover:underline flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition group"
                  >
                    <span>{route.label}</span>
                    <span className="text-[11px] font-mono text-gray-400 group-hover:text-dlsu-green">
                      {route.path} →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

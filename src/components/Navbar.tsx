'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, User, ArrowRight, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const [deptOpen, setDeptOpen] = useState(false);
  const [labsOpen, setLabsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const departments = [
    { name: 'CT - Computer Technology', href: '/discovery/results?dept=CT' },
    { name: 'IT - Information Technology', href: '/discovery/results?dept=IT' },
    { name: 'ST - Software Technology', href: '/discovery/results?dept=ST' },
  ];

  const adricLabs = [
    { name: 'BIOL - Bioinformatics Lab', code: 'BIOL', href: '/discovery/results?lab=BIOL' },
    { name: 'CAR - Automation Research', code: 'CAR', href: '/discovery/results?lab=CAR' },
    { name: 'CITE4D - Development Research', code: 'CITE4D', href: '/discovery/results?lab=CITE4D' },
    { name: 'CeLT - Language Technology', code: 'CeLT', href: '/discovery/results?lab=CeLT' },
    { name: 'CeHCI - Interface Research', code: 'CeHCI', href: '/discovery/results?lab=CeHCI' },
    { name: 'CNIS - Network Security', code: 'CNIS', href: '/discovery/results?lab=CNIS' },
    { name: 'CIVI - Immersive Systems', code: 'CIVI', href: '/discovery/results?lab=CIVI' },
    { name: 'GAME - Animation Systems', code: 'GAME', href: '/discovery/results?lab=GAME' },
    { name: 'HXIL - Experience Research', code: 'HXIL', href: '/discovery/results?lab=HXIL' },
    { name: 'TE3D - Technology Design', code: 'TE3D', href: '/discovery/results?lab=TE3D' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand + Navigation Items */}
        <div className="flex items-center gap-8">
          {/* Brand Logo / Link (Archive Icon, Sharp Geometry) */}
          <Link
            href="/common/dashboard"
            className="flex items-center gap-2.5 font-bold text-base tracking-tight text-slate-900 hover:text-dlsu-green transition group"
          >
            <div className="w-8 h-8 rounded-none bg-dlsu-green flex items-center justify-center text-white shadow-sm group-hover:bg-dlsu-dark transition">
              <Archive className="w-4 h-4" />
            </div>
            <span>Green Archives</span>
          </Link>

          {/* Nav Items */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            {/* Departments Hover Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setDeptOpen(true)}
              onMouseLeave={() => setDeptOpen(false)}
            >
              <button className="flex items-center gap-1.5 py-2 hover:text-dlsu-green transition focus:outline-none rounded-none">
                <span>Departments</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${deptOpen ? 'rotate-180 text-dlsu-green' : 'text-slate-400'}`} />
              </button>

              {deptOpen && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                  <div className="bg-white rounded-none shadow-lg border border-slate-200 p-3 space-y-1">
                    {departments.map((dept) => (
                      <Link
                        key={dept.name}
                        href={dept.href}
                        onClick={() => setDeptOpen(false)}
                        className="block px-2 py-1.5 rounded-none text-xs text-slate-700 hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 font-medium transition"
                      >
                        {dept.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Laboratories Hover Dropdown (Single Column, No Header Label) */}
            <div
              className="relative"
              onMouseEnter={() => setLabsOpen(true)}
              onMouseLeave={() => setLabsOpen(false)}
            >
              <button className="flex items-center gap-1.5 py-2 hover:text-dlsu-green transition focus:outline-none rounded-none">
                <span>Laboratories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${labsOpen ? 'rotate-180 text-dlsu-green' : 'text-slate-400'}`} />
              </button>

              {labsOpen && (
                <div className="absolute left-0 top-full pt-1 w-72 z-50 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                  <div className="bg-white rounded-none shadow-lg border border-slate-200 p-3 space-y-1">
                    {adricLabs.map((lab) => (
                      <Link
                        key={lab.code}
                        href={lab.href}
                        onClick={() => setLabsOpen(false)}
                        className="block px-2 py-1.5 text-xs text-slate-700 hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 font-medium transition"
                      >
                        {lab.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Right: My Account + Submit Research */}
        <div className="flex items-center gap-4">
          {/* My Account Dropdown / Link */}
          <div
            className="relative"
            onMouseEnter={() => setAccountOpen(true)}
            onMouseLeave={() => setAccountOpen(false)}
          >
            <Link
              href="/common/sign_in"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-dlsu-green py-2 transition rounded-none"
            >
              <User className="w-4 h-4 text-slate-400" />
              <span>My Account</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${accountOpen ? 'rotate-180 text-dlsu-green' : 'text-slate-400'}`} />
            </Link>

            {accountOpen && (
              <div className="absolute right-0 top-full pt-1 w-44 z-50 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                <div className="bg-white rounded-none shadow-lg border border-slate-200 p-3 space-y-1">
                  <Link
                    href="/common/sign_in"
                    onClick={() => setAccountOpen(false)}
                    className="block px-2 py-1.5 text-xs text-slate-700 hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 font-medium transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/common/sign_up"
                    onClick={() => setAccountOpen(false)}
                    className="block px-2 py-1.5 text-xs text-slate-700 hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 font-medium transition"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Submit Research Button (Sharp Corners, DLSU Green) */}
          <Link href="/student/form">
            <Button
              size="sm"
              className="bg-dlsu-green hover:bg-dlsu-dark text-white font-semibold text-xs px-4 py-2 rounded-none shadow-sm flex items-center gap-1.5 transition"
            >
              <span>Submit Research</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

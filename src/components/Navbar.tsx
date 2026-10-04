'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, User, ArrowRight } from 'lucide-react';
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
    { name: 'BioL - Bioinformatics Lab', code: 'BIOL', href: '/discovery/results?lab=BIOL' },
    { name: 'CAR - Automation Research', code: 'CAR', href: '/discovery/results?lab=CAR' },
    { name: 'CITE4D - ICT for Development', code: 'CITE4D', href: '/discovery/results?lab=CITE4D' },
    { name: 'CeLT - Language Technologies', code: 'CeLT', href: '/discovery/results?lab=CeLT' },
    { name: 'CeHCI - Computer Innovations', code: 'CeHCI', href: '/discovery/results?lab=CeHCI' },
    { name: 'CNIS - Information Security', code: 'CNIS', href: '/discovery/results?lab=CNIS' },
    { name: 'CIVI - Visual Innovations', code: 'CIVI', href: '/discovery/results?lab=CIVI' },
    { name: 'GAME - Graphics and Animation', code: 'GAME', href: '/discovery/results?lab=GAME' },
    { name: 'HXIL - Human X Interaction', code: 'HXIL', href: '/discovery/results?lab=HXIL' },
    { name: 'TE3D - Technology Design', code: 'TE3D', href: '/discovery/results?lab=TE3D' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand + Navigation Items */}
        <div className="flex items-center gap-8">
          {/* Brand Logo / Link (+ and x Asterisk in DLSU Green) */}
          <Link
            href="/common/dashboard"
            className="flex items-center gap-2 font-bold text-base tracking-tight text-dlsu-green hover:text-dlsu-dark transition group"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-dlsu-green fill-none stroke-current stroke-[2.5]"
              strokeLinecap="square"
            >
              {/* "+" arms */}
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              {/* "x" arms */}
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
            <span className="text-dlsu-green font-bold">Green Archives</span>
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

            {/* Laboratories Hover Dropdown (Single Column) */}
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
              href="/common/sign-in"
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
                    href="/common/sign-in"
                    onClick={() => setAccountOpen(false)}
                    className="block px-2 py-1.5 text-xs text-slate-700 hover:text-dlsu-green hover:underline hover:decoration-dlsu-green hover:underline-offset-4 font-medium transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/common/sign-up"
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

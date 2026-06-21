'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { Compass, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  const { user } = useAuth();
  const pathname = usePathname();

  // Determine if we should use the light theme for the public homepage
  const isLight = pathname === '/' && !user;

  if (isLight) {
    return (
      <footer className="bg-slate-50 border-t border-slate-100 py-16 text-slate-600 transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 pb-12 border-b border-slate-200/60">
            {/* Column 1: Brand */}
            <div className="space-y-4 text-left">
              <div className="flex items-center space-x-2 text-xl font-bold tracking-tight text-slate-900">
                <Compass className="h-6 w-6 text-blue-600 animate-pulse" />
                <span>
                  Roam<span className="text-blue-600">AI</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Empowering travelers with smart, AI-curated itineraries, hotels suggestions, and seamless packing checklists. Your next story starts here.
              </p>
            </div>

            {/* Column 2: Quick Links */}
            <div className="text-left space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/" className="hover:text-blue-600 transition-colors duration-200">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/planner" className="hover:text-blue-600 transition-colors duration-200">
                    Planner
                  </Link>
                </li>
                <li>
                  <Link href="#destinations" className="hover:text-blue-600 transition-colors duration-200">
                    Destinations
                  </Link>
                </li>
                <li>
                  <Link href="#about" className="hover:text-blue-600 transition-colors duration-200">
                    About
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Resources */}
            <div className="text-left space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    Support Center
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div className="text-left space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-blue-600 transition-colors duration-200">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; 2025 RoamAI. Powered by Gemini AI. All rights reserved.</p>
            <div className="flex space-x-6">
              <span className="hover:text-slate-700 cursor-pointer">English (US)</span>
              <span className="hover:text-slate-700 cursor-pointer">USD ($)</span>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // Light/default theme footer for other pages
  return (
    <footer className="border-t border-slate-100 bg-white py-8 text-slate-550 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center space-x-2 text-lg font-bold tracking-tight text-slate-800">
            <Compass className="h-5 w-5 text-blue-600" />
            <span>
              Roam<span className="text-blue-600">AI</span>
            </span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
            <Link href="/" className="text-slate-500 hover:text-blue-600 transition-colors duration-200">
              Home
            </Link>
            <Link href="/planner" className="text-slate-500 hover:text-blue-600 transition-colors duration-200">
              Planner
            </Link>
            <Link href="/trips" className="text-slate-500 hover:text-blue-600 transition-colors duration-200">
              My Trips
            </Link>
          </div>
 
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} RoamAI. Powered by Gemini AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

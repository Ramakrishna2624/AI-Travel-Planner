'use client';
 
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { Compass, Menu, X, LogOut, Plane } from 'lucide-react';
 
export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
 
  // Custom navigation links based on auth status
  const navigation = user
    ? [
        { name: 'Home', href: '/' },
        { name: 'Planner', href: '/planner' },
        { name: 'My Trips', href: '/trips' },
      ]
    : [
        { name: 'Home', href: '/' },
        { name: 'Planner', href: '/planner' },
        { name: 'Destinations', href: '#destinations' },
        { name: 'About', href: '#about' },
      ];
 
  const isActive = (path: string) => pathname === path;
 
  // Make the navbar light-themed globally
  const isLight = true;
 
  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLight 
          ? 'bg-white/80 border-b border-slate-100 shadow-sm' 
          : 'bg-slate-950/80 border-b border-white/10'
      } backdrop-blur-md`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link 
              href="/" 
              className={`flex items-center space-x-2 text-xl font-bold tracking-tight transition-colors duration-300 group ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              <Compass className={`h-6 w-6 transition-transform duration-300 group-hover:rotate-45 ${
                isLight ? 'text-blue-600' : 'text-indigo-400'
              }`} />
              <span>
                Roam<span className={isLight ? 'text-blue-600' : 'text-indigo-400'}>AI</span>
              </span>
            </Link>
          </div>
 
          {/* Desktop Nav */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-8">
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`text-sm font-medium transition-all duration-200 relative py-1 ${
                      active
                        ? isLight
                          ? 'text-blue-650 font-semibold'
                          : 'text-indigo-400 font-semibold'
                        : isLight
                          ? 'text-slate-600 hover:text-blue-600'
                          : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.name}
                    {active && (
                      <span className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${
                        isLight ? 'bg-blue-600' : 'bg-indigo-400'
                      }`} />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
 
          <div className="hidden md:block">
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center space-x-2 text-sm ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold shadow-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden lg:inline font-semibold">{user.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className={`flex items-center space-x-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      isLight
                        ? 'border-slate-200 bg-white text-slate-705 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
                        : 'border-slate-700 bg-slate-900/50 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`text-sm font-medium transition-colors duration-200 ${
                      isLight ? 'text-slate-600 hover:text-blue-600' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className={`flex items-center space-x-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-lg transition-all duration-200 ${
                      isLight
                        ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/10 hover:shadow-blue-500/20'
                        : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 hover:shadow-indigo-500/25'
                    }`}
                  >
                    <Plane className="h-4 w-4 rotate-45" />
                    <span>Get Started</span>
                  </Link>
                </>
              )}
            </div>
          </div>
 
          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`inline-flex items-center justify-center rounded-md p-2 focus:outline-none transition-colors ${
                isLight
                  ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
 
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={`md:hidden border-b transition-colors duration-300 px-4 pt-2 pb-4 space-y-2 ${
          isLight ? 'bg-white border-slate-100' : 'bg-slate-950 border-white/10'
        }`}>
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-lg px-3 py-2 text-base font-medium transition-colors duration-200 ${
                  active
                    ? isLight
                      ? 'bg-blue-50 text-blue-600'
                      : 'bg-slate-900 text-indigo-400'
                    : isLight
                      ? 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
          <hr className={isLight ? 'border-slate-100 my-2' : 'border-white/10 my-2'} />
          {user ? (
            <div className="space-y-2 pt-2">
              <div className={`flex items-center space-x-3 px-3 py-2 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className={`text-sm font-semibold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>{user.name}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-base font-medium text-rose-450 hover:bg-slate-900/10 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-center rounded-lg border px-3 py-2 text-center text-sm font-medium transition-all ${
                  isLight
                    ? 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-center space-x-1.5 rounded-lg px-3 py-2 text-center text-sm font-medium text-white transition-colors ${
                  isLight ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <Plane className="h-4 w-4 rotate-45" />
                <span>Get Started</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

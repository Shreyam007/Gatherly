import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary overflow-hidden font-sans selection:bg-primary/30 selection:text-white">
      {/* Background Elements */}
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      {/* Planetary Glow Arc */}
      <div className="planet-arc-container">
        <div className="planet-arc"></div>
      </div>

      {/* Main Container */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-6 flex flex-col justify-between pt-24">
        
        {/* Navbar */}
        <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-3rem)] max-w-[1152px] glass px-6 py-3 flex items-center justify-between border border-border-subtle/50 backdrop-blur-md shadow-lg">
          {/* Logo Brand Mark */}
          <Link to="/" className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-card-bg border border-border-subtle shadow-[0_0_15px_rgba(124,58,237,0.3)]">
              <img 
                src="/logo.png" 
                alt="Gatherly Logo" 
                className="w-7 h-7 object-contain" 
              />
              <div className="absolute inset-0 rounded-full border border-primary/20 pointer-events-none"></div>
            </div>
            <span className="text-xl font-bold tracking-tight text-text-primary">
              Gatherly
            </span>
          </Link>

          {/* Nav Links Container */}
          <nav className="hidden md:flex items-center gap-1 p-1 bg-card-bg/60 border border-border-subtle rounded-full backdrop-blur-md">
            <Link 
              to="/" 
              className="px-4 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r from-primary to-primary-light text-white shadow-[0_2px_10px_rgba(124,58,237,0.3)]"
            >
              Home
            </Link>
            <Link 
              to="/events" 
              className="px-4 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition-all"
            >
              Events
            </Link>
            <Link 
              to="/dashboard" 
              className="px-4 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition-all"
            >
              Dashboard
            </Link>
          </nav>

          {/* Right CTA Button */}
          <div>
            {user ? (
              <Link 
                to="/dashboard" 
                className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-full transition-all shadow-[0_4px_20px_rgba(124,58,237,0.4)] hover:scale-105"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link 
                to="/login" 
                className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-full transition-all shadow-[0_4px_20px_rgba(124,58,237,0.4)] hover:scale-105"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Hero Section */}
        <section className="flex flex-col items-center justify-center text-center pt-20 pb-10">
          {/* Tiny Pill Badge */}
          <div className="mb-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/40 text-[10px] font-bold tracking-wider text-primary-light uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-light animate-pulse"></span>
            Your Next Event Starts Here
          </div>

          {/* Main Headline */}
          <h1 className="max-w-3xl text-4xl md:text-6xl font-extrabold tracking-tight text-text-primary leading-[1.1] mb-6">
            Discover & Host Events That{' '}
            <span className="bg-gradient-to-r from-primary-light to-white bg-clip-text text-transparent">
              Bring People Together
            </span>
          </h1>

          {/* Subtext */}
          <p className="max-w-xl text-sm md:text-base text-text-secondary leading-relaxed mb-10">
            Accelerate your event planning using streamlined smart tools. Bring organizers and attendees together instantly on a premium glassmorphic system.
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 w-full max-w-xs sm:max-w-none">
            <Link 
              to="/events" 
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-full transition-all shadow-[0_4px_20px_rgba(124,58,237,0.45)] hover:scale-[1.02] text-center"
            >
              Browse Events
            </Link>
            <Link 
              to="/events/create" 
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-bold text-text-primary bg-white/5 border border-border-subtle rounded-full backdrop-blur-md transition-all hover:bg-white/10 hover:border-primary/50 hover:scale-[1.02] text-center"
            >
              Create an Event
            </Link>
          </div>

          {/* Dashboard Preview Card Mockup */}
          <div className="w-full max-w-[900px] relative px-4 md:px-0 mb-20 reveal">
            <div className="glass p-6 md:p-8 text-left border border-border-subtle relative overflow-hidden flex flex-col md:flex-row gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              {/* Sidebar Mockup */}
              <div className="hidden sm:flex flex-col gap-5 border-r border-border-subtle/50 pr-6 shrink-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-primary-light flex items-center justify-center text-xs font-bold text-white shadow-[0_0_10px_rgba(124,58,237,0.4)]">G</div>
                <div className="w-9 h-9 rounded-xl bg-card-bg-alt border border-border-subtle flex items-center justify-center text-text-secondary">
                  <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2" /></svg>
                </div>
                <div className="w-9 h-9 rounded-xl bg-card-bg-alt border border-border-subtle flex items-center justify-center text-text-secondary">
                  <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <div className="w-9 h-9 rounded-xl bg-card-bg-alt border border-border-subtle flex items-center justify-center text-text-secondary">
                  <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                </div>
              </div>

              {/* Main Preview Container */}
              <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between border-b border-border-subtle/30 pb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-text-primary">My Dashboard</h3>
                    <p className="text-[10px] text-text-muted">Dynamic statistics overview</p>
                  </div>
                  {/* Mock Tabs */}
                  <div className="flex items-center gap-1.5 p-1 bg-card-bg-alt/50 border border-border-subtle rounded-full">
                    <span className="px-3 py-1 rounded-full text-[9px] font-bold bg-primary text-white">All</span>
                    <span className="px-3 py-1 rounded-full text-[9px] font-semibold text-text-secondary">Upcoming</span>
                    <span className="px-3 py-1 rounded-full text-[9px] font-semibold text-text-secondary">Past</span>
                  </div>
                </div>

                {/* Bars Preview */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="md:col-span-3 space-y-4">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Registrations Overview</span>
                    
                    <div className="space-y-3 pt-2">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-text-secondary">AI Innovation Summit</span>
                          <span className="text-primary-light">120 bookings</span>
                        </div>
                        <div className="h-2 w-full bg-card-bg-alt rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full w-[85%]"></div>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-text-secondary">Next-Gen Blockchain Panel</span>
                          <span className="text-primary-light">75 bookings</span>
                        </div>
                        <div className="h-2 w-full bg-card-bg-alt rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full w-[60%]"></div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-text-secondary">Gatherly Startup Pitch</span>
                          <span className="text-primary-light">45 bookings</span>
                        </div>
                        <div className="h-2 w-full bg-card-bg-alt rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full w-[40%]"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Overlap Card Simulation */}
                  <div className="md:col-span-2 glass-nested p-4 border border-border-subtle bg-card-bg-alt/40 space-y-4 rounded-2xl relative shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider">Live Stat</span>
                      <span className="w-2 h-2 rounded-full bg-success"></span>
                    </div>
                    <div>
                      <h4 className="text-3xl font-extrabold text-text-primary tracking-tight">1,240</h4>
                      <p className="text-[10px] text-text-secondary mt-0.5">Total registered participants</p>
                    </div>

                    <div className="border-t border-border-subtle/50 pt-3 mt-3">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-primary/25 border border-primary/20 flex items-center justify-center text-[10px] font-extrabold text-primary-light">JD</div>
                        <div className="truncate">
                          <p className="text-[10px] font-bold text-text-primary">Jane Doe</p>
                          <p className="text-[8px] text-text-muted">Registered to AI Summit</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Strip */}
        <section className="py-8 border-t border-b border-border-subtle/30 text-center mb-24 reveal">
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-6">
            Trusted by 10,000+ Organizers Worldwide
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-40 grayscale">
            <span className="text-sm font-extrabold tracking-tight text-white hover:opacity-100 transition-all cursor-default">TECHCORP</span>
            <span className="text-sm font-extrabold tracking-tight text-white hover:opacity-100 transition-all cursor-default">EVENTBRITE</span>
            <span className="text-sm font-extrabold tracking-tight text-white hover:opacity-100 transition-all cursor-default">ZOOM MEET</span>
            <span className="text-sm font-extrabold tracking-tight text-white hover:opacity-100 transition-all cursor-default">MEETUP</span>
            <span className="text-sm font-extrabold tracking-tight text-white hover:opacity-100 transition-all cursor-default">EVENTORY</span>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-24 reveal">
          <div className="text-center mb-16">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-3">
              — Features —
            </span>
            <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
              Intelligent Event Operations
            </h2>
            <p className="text-xs text-text-secondary mt-2 max-w-md mx-auto">
              Everything you need to compile listings, manage bookings, and extract statistics.
            </p>
          </div>

          {/* Bento Grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Bento Card 1 */}
            <div className="glass md:col-span-2 p-7 border border-border-subtle hover:translate-y-[-4px] hover:border-primary/40 transition-all duration-200 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                <svg className="w-5 h-5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-text-primary mb-1">Smart Event Creation</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Design events in seconds using our intuitive creation wizards, mapping category tags, slot counts, and schedules.
                </p>
              </div>
            </div>

            {/* Bento Card 2 */}
            <div className="glass md:col-span-2 p-7 border border-border-subtle hover:translate-y-[-4px] hover:border-primary/40 transition-all duration-200 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                <svg className="w-5 h-5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-text-primary mb-1">Instant Registration & Ticketing</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Seamless seat booking triggers instant database reservation validations and locks out double bookings automatically.
                </p>
              </div>
            </div>

            {/* Bento Card 3 */}
            <div className="glass md:col-span-2 p-7 border border-border-subtle hover:translate-y-[-4px] hover:border-primary/40 transition-all duration-200 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                <svg className="w-5 h-5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-text-primary mb-1">Real-Time Attendee Analytics</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Hosts monitor slot occupancy progress counters and live participant registration activity feeds directly on their panels.
                </p>
              </div>
            </div>

            {/* Bento Card 4 */}
            <div className="glass md:col-span-3 p-7 border border-border-subtle hover:translate-y-[-4px] hover:border-primary/40 transition-all duration-200 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                <svg className="w-5 h-5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-text-primary mb-1">Automated Reminders & Notifications</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Keep organizers and attendees in perfect sync with real-time status transitions on booking cancellations or modifications.
                </p>
              </div>
            </div>

            {/* Bento Card 5 */}
            <div className="glass md:col-span-3 p-7 border border-border-subtle hover:translate-y-[-4px] hover:border-primary/40 transition-all duration-200 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                <svg className="w-5 h-5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2" /></svg>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-text-primary mb-1">Event Performance Insights</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Extract actionable performance insights using our advanced MongoDB aggregate query structures, rendering chart-ready metrics.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="glass p-10 md:p-12 border border-border-subtle text-center mb-24 relative overflow-hidden reveal">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent pointer-events-none"></div>
          <h2 className="text-3xl font-extrabold text-text-primary tracking-tight mb-2">Start Hosting Events</h2>
          <p className="text-xs text-text-secondary max-w-sm mx-auto mb-8 leading-relaxed">
            Ready to elevate your event hosting? Join thousands of organizers on Gatherly today.
          </p>
          <Link 
            to="/register" 
            className="inline-block px-8 py-3.5 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-full transition-all shadow-[0_4px_20px_rgba(124,58,237,0.45)] hover:scale-105"
          >
            Get Started Now
          </Link>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-border-subtle/30 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Gatherly. Built with React, Vite, and Tailwind CSS. All rights reserved.
        </footer>

      </div>
    </div>
  );
}

export default Home;

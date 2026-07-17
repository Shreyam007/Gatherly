import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const CATEGORIES = ['All', 'Tech', 'Music', 'Business', 'Sports', 'Arts', 'Social'];

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [error, setError] = useState('');

  const { user } = useAuth();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const url = new URL(`${API_BASE_URL}/api/events`);
      if (activeCategory !== 'All') {
        url.searchParams.append('category', activeCategory);
      }
      if (search) {
        url.searchParams.append('search', search);
      }

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error('Failed to retrieve events');
      }
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to event database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly
    const delayDebounceFn = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, activeCategory]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary overflow-hidden font-sans">
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 pt-24 pb-6 min-h-screen flex flex-col justify-between">
        {/* Navbar */}
        <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-3rem)] max-w-[1152px] glass px-6 py-3 flex items-center justify-between border border-border-subtle/50 backdrop-blur-md shadow-lg">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-card-bg border border-border-subtle shadow-[0_0_15px_rgba(124,58,237,0.3)] flex items-center justify-center">
              <img src="/logo.png" alt="Gatherly Logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-bold tracking-tight">Gatherly</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
              Dashboard
            </Link>
            {user?.role === 'organizer' && (
              <Link
                to="/events/create"
                className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-full shadow-[0_4px_15px_rgba(124,58,237,0.3)] hover:scale-105 active:scale-95 transition-all"
              >
                + Create Event
              </Link>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 py-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Explore Upcoming Events
            </h1>
            <p className="text-text-secondary text-sm md:text-base">
              Find workshops, conferences, social gatherings, and networking panels.
            </p>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
            {/* Search */}
            <div className="w-full md:max-w-md relative">
              <input
                type="text"
                placeholder="Search events, organizers, keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-5 py-3 bg-card-bg/60 border border-border-subtle hover:border-primary/30 focus:border-primary rounded-full outline-none text-sm placeholder:text-text-muted text-text-primary transition-all focus:ring-1 focus:ring-primary/30"
              />
            </div>

            {/* Categories */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-2 md:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all border whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-gradient-to-r from-primary to-primary-light text-white border-transparent shadow-[0_2px_10px_rgba(124,58,237,0.3)]'
                      : 'bg-card-bg/40 text-text-secondary border-border-subtle hover:border-primary/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Events Listings Grid */}
          {error && (
            <div className="p-4 rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-10 h-10 border-4 border-t-primary border-border-subtle rounded-full animate-spin"></div>
              <span className="text-xs text-text-muted uppercase tracking-wider">Loading events...</span>
            </div>
          ) : events.length === 0 ? (
            <div className="glass p-12 text-center max-w-md mx-auto mt-10">
              <div className="flex justify-center mb-2">
                <svg className="w-10 h-10 text-text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <h3 className="text-lg font-bold mt-4 text-text-primary">No Events Found</h3>
              <p className="text-xs text-text-secondary mt-2">
                We couldn't find any events matching your criteria. Try adjusting your query or category filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="glass flex flex-col justify-between overflow-hidden hover:translate-y-[-4px] hover:border-primary/40 hover:shadow-[0_8px_30px_rgba(124,58,237,0.15)] transition-all duration-200"
                >
                  {/* Banner */}
                  <div className="h-44 bg-card-bg-alt relative overflow-hidden flex items-center justify-center border-b border-border-subtle/50">
                    {event.bannerImage ? (
                      <img
                        src={event.bannerImage}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = ''; }} // fallback on broken image link
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-text-muted gap-2">
                        <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <span className="text-[10px] tracking-widest uppercase font-semibold">Gatherly Event</span>
                      </div>
                    )}
                    <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] font-bold rounded-full bg-primary/80 border border-primary-light/30 backdrop-blur-sm text-white uppercase">
                      {event.category}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
                        <span>{formatDate(event.date)} at {event.time}</span>
                      </div>
                      <h3 className="text-lg font-extrabold mb-2 text-text-primary line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-xs text-text-secondary line-clamp-2 mb-4 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    <div className="border-t border-border-subtle/30 pt-4 flex flex-col gap-3">
                      {/* Stats */}
                      <div className="flex items-center justify-between text-[11px] text-text-muted w-full overflow-hidden">
                        <span className="flex items-center gap-1 min-w-0">
                          <svg className="w-3.5 h-3.5 text-primary-light shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span className="truncate">{event.location}</span>
                        </span>
                        <span className="font-semibold text-text-secondary shrink-0 pl-2">
                          {event.registeredCount || 0} / {event.capacity} Slots
                        </span>
                      </div>

                      {/* Detail Route */}
                      <Link
                        to={`/events/${event._id}`}
                        className="w-full py-2.5 rounded-xl border border-border-subtle hover:border-primary/50 text-center text-xs font-bold text-text-secondary hover:text-white transition-all bg-card-bg-alt/40"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="py-6 border-t border-border-subtle/30 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Gatherly. Explore curated listings.
        </footer>
      </div>
    </div>
  );
};

export default EventList;

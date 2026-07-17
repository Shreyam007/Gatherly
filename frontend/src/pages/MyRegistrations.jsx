import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const MyRegistrations = () => {
  const { token } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [regToCancel, setRegToCancel] = useState(null);

  const fetchMyRegistrations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to retrieve your registrations');
      }

      const data = await response.json();
      setRegistrations(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMyRegistrations();
    }
  }, [token]);

  const confirmCancel = (regId) => {
    setRegToCancel(regId);
    setShowCancelModal(true);
  };

  const handleCancel = async () => {
    if (!regToCancel) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/${regToCancel}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to cancel registration');
      }

      alert('Registration successfully cancelled');
      setRegistrations((prev) => prev.filter((r) => r._id !== regToCancel));
    } catch (err) {
      console.error(err);
      alert(err.message || 'Cancellation operation failed');
    } finally {
      setShowCancelModal(false);
      setRegToCancel(null);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary overflow-hidden font-sans">
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      <div className="relative z-10 max-w-[1000px] mx-auto px-6 pt-24 pb-6 min-h-screen flex flex-col justify-between">
        {/* Navbar */}
        <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-3rem)] max-w-[952px] glass px-6 py-3 flex items-center justify-between border border-border-subtle/50 backdrop-blur-md shadow-lg">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-card-bg border border-border-subtle shadow-[0_0_15px_rgba(124,58,237,0.3)] flex items-center justify-center">
              <img src="/logo.png" alt="Gatherly Logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-bold tracking-tight">Gatherly</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/events" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
              Browse Events
            </Link>
            <Link to="/dashboard" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
              Dashboard
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 py-10">
          <div className="mb-10 text-center md:text-left">
            <h1 className="text-3xl font-extrabold mb-2 tracking-tight">My Registered Events</h1>
            <p className="text-sm text-text-secondary">
              Review and manage bookings for your upcoming events.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-4 rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-10 h-10 border-4 border-t-primary border-border-subtle rounded-full animate-spin"></div>
              <span className="text-xs text-text-muted uppercase tracking-wider">Loading listings...</span>
            </div>
          ) : registrations.length === 0 ? (
            <div className="glass p-12 text-center max-w-md mx-auto mt-10">
              <div className="flex justify-center mb-4">
                <svg className="w-12 h-12 text-text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
              </div>
              <h3 className="text-lg font-bold mt-2">No Bookings Found</h3>
              <p className="text-xs text-text-secondary mt-2 mb-6">
                You haven't registered for any events yet. Explore events and save a seat.
              </p>
              <Link
                to="/events"
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light shadow-[0_4px_15px_rgba(124,58,237,0.3)] transition-all hover:scale-105"
              >
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {registrations.map((reg) => {
                const event = reg.event;
                if (!event) return null;
                return (
                  <div
                    key={reg._id}
                    className="glass p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-border-subtle hover:border-primary/30 transition-all duration-150"
                  >
                    {/* Left: Info details */}
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-primary/20 text-primary-light border border-primary/20 uppercase tracking-wide">
                          {event.category}
                        </span>
                        <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-card-bg-alt text-text-secondary border border-border-subtle uppercase tracking-wide">
                          {reg.ticketType || 'General Admission'}
                        </span>
                        {reg.status === 'waitlist' ? (
                          <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-full bg-danger/20 text-danger border border-danger/20 uppercase tracking-wide">
                            Waitlisted
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-full bg-success/20 text-success border border-success/20 uppercase tracking-wide">
                            Confirmed
                          </span>
                        )}
                        <span className="text-[10px] text-text-muted">
                          Registered: {new Date(reg.registeredAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-extrabold text-text-primary">
                        {event.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                        <div className="flex items-center gap-1 text-[11px] text-text-secondary">
                          <svg className="w-3.5 h-3.5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          <span>{formatDate(event.date)} at {event.time}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-text-secondary">
                          <svg className="w-3.5 h-3.5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span>{event.location}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-text-secondary">
                          <svg className="w-3.5 h-3.5 text-primary-light" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                          <span>Host: {event.createdBy?.name || 'Unknown'}</span>
                        </div>
                      </div>

                      {reg.status === 'waitlist' && (
                        <p className="text-[10px] text-danger font-semibold bg-danger/5 border border-danger/10 p-2 rounded-lg mt-2">
                          You are currently on the waitlist. If a seat opens, you will be promoted automatically.
                        </p>
                      )}
                    </div>

                    {/* Middle: QR Ticket Barcode (only if confirmed) */}
                    {reg.status === 'registered' && (
                      <div className="flex flex-col items-center gap-1.5 p-2 bg-white/5 border border-border-subtle rounded-xl shrink-0 self-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${reg.ticketHash}&color=7c3aed`}
                          alt="Ticket QR Code"
                          className="w-[90px] h-[90px] rounded"
                        />
                        <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest font-mono">
                          {reg.ticketHash}
                        </span>
                      </div>
                    )}

                    {/* Right: Actions */}
                    <div className="flex flex-col gap-2.5 w-full md:w-auto shrink-0 border-t border-border-subtle/20 pt-4 md:pt-0 md:border-0 justify-center">
                      <Link
                        to={`/events/${event._id}`}
                        className="w-full text-center px-4 py-2 rounded-xl border border-border-subtle hover:border-primary/50 text-xs font-bold text-text-secondary hover:text-white transition-all bg-card-bg-alt/20"
                      >
                        Details
                      </Link>
                      <button
                        onClick={() => confirmCancel(reg._id)}
                        className="w-full px-4 py-2 rounded-xl border border-danger/30 bg-danger/10 text-danger hover:bg-danger/25 text-xs font-bold transition-all"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="py-6 border-t border-border-subtle/30 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Gatherly. Your ticket console.
        </footer>
      </div>

      {/* Cancellation Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="glass w-full max-w-sm border border-border-subtle p-6 space-y-6 text-center shadow-[0_20px_50px_rgba(239,68,68,0.25)]">
            <div className="mx-auto w-12 h-12 rounded-full bg-danger/20 border border-danger/30 flex items-center justify-center text-danger text-xl shadow-[0_0_20px_rgba(248,113,113,0.15)]">
              ✕
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-extrabold text-text-primary">Cancel Registration?</h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                Are you sure you want to cancel your booking? If you cancel, your reserved slots will be released immediately and this action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setRegToCancel(null);
                }}
                className="py-2.5 rounded-xl border border-border-subtle hover:border-primary/50 text-text-secondary hover:text-white text-xs font-bold transition-all"
              >
                Keep Ticket
              </button>
              <button
                onClick={handleCancel}
                className="py-2.5 rounded-xl border border-danger/40 bg-danger/10 hover:bg-danger/25 text-danger text-xs font-bold transition-all shadow-[0_4px_12px_rgba(239,68,68,0.15)]"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;

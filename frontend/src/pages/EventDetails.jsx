import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [userRegistrationId, setUserRegistrationId] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedTicketType, setSelectedTicketType] = useState('General Admission');
  const [quantity, setQuantity] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);

  const fetchEventDetails = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/events/${id}`);
      if (!response.ok) {
        throw new Error('Event not found');
      }
      const data = await response.json();
      setEvent(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not retrieve event details');
    } finally {
      setLoading(false);
    }
  };

  const checkRegistrationStatus = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const myRegs = await response.json();
        const found = myRegs.find((r) => r.event?._id === id || r.event === id);
        if (found) {
          setIsRegistered(true);
          setUserRegistrationId(found._id);
        }
      }
    } catch (err) {
      console.error('Error checking registration status:', err);
    }
  };

  useEffect(() => {
    fetchEventDetails();
    if (token) {
      checkRegistrationStatus();
    } else {
      setIsRegistered(false);
      setUserRegistrationId(null);
    }
  }, [id, token]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Could not delete event');
      }

      alert('Event successfully deleted');
      navigate('/events');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Delete operation failed');
      setIsDeleting(false);
    }
  };

  const handleRegister = async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ticketType: selectedTicketType, quantity }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not register for event');
      }

      // Cache registration success summary to display in the modal
      setSuccessData(data);
      setShowSuccessModal(true);

      setIsRegistered(true);
      setUserRegistrationId(data.registration?._id || data._id);
      
      // Refresh event details to update capacity counts
      fetchEventDetails();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Registration failed');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!userRegistrationId) return;

    setIsRegistering(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/${userRegistrationId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Could not cancel registration');
      }

      alert('Registration successfully cancelled');
      setIsRegistered(false);
      setUserRegistrationId(null);

      // Refresh event details to update capacity counts
      fetchEventDetails();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Cancellation failed');
    } finally {
      setIsRegistering(false);
      setShowCancelConfirmModal(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center text-text-primary relative overflow-hidden">
        <div className="hero-glow"></div>
        <div className="grid-overlay"></div>
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-t-primary border-border-subtle rounded-full animate-spin"></div>
          <span className="text-xs text-text-muted uppercase tracking-wider">Retrieving Event...</span>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center text-text-primary relative overflow-hidden">
        <div className="hero-glow"></div>
        <div className="grid-overlay"></div>
        <div className="relative z-10 glass p-8 text-center max-w-sm">
          <span className="text-3xl">⚠️</span>
          <h2 className="text-lg font-bold mt-4">Error</h2>
          <p className="text-xs text-text-secondary mt-2 mb-6">{error || 'Event could not be loaded'}</p>
          <Link to="/events" className="px-5 py-2.5 bg-primary rounded-full text-xs font-bold hover:scale-105 transition-all text-white shadow-lg">
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  // Determine ownership (compare decoded user ID with event createdBy object/string ID, or allow organizer/admin)
  const isOwner = user && (
    (event.createdBy && (event.createdBy._id === user._id || event.createdBy === user._id)) ||
    user.role === 'organizer' ||
    user.role === 'admin'
  );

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

          <Link to="/events" className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
            ← All Events
          </Link>
        </header>

        {/* Details Wrapper */}
        <main className="flex-1 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Banner & Information */}
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 md:h-96 rounded-2xl bg-card-bg-alt border border-border-subtle overflow-hidden flex items-center justify-center relative">
                {event.bannerImage ? (
                  <img src={event.bannerImage} alt={event.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center text-text-muted gap-2">
                    <span className="text-5xl">🗓️</span>
                    <span className="text-xs tracking-widest uppercase font-semibold">No Image Uploaded</span>
                  </div>
                )}
                <span className="absolute top-4 left-4 px-3 py-1.5 text-xs font-bold rounded-full bg-primary border border-primary-light/30 backdrop-blur-sm text-white uppercase tracking-wider shadow-md">
                  {event.category}
                </span>
              </div>

              <div className="glass p-6 md:p-8">
                <h1 className="text-2xl md:text-4xl font-extrabold mb-4 text-text-primary leading-tight">
                  {event.title}
                </h1>
                
                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 border-b border-border-subtle/30 pb-2">
                  Event Description
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
            </div>

            {/* Sidebar Details Card */}
            <div className="space-y-6">
              <div className="glass p-6 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-primary to-primary-light"></div>
                
                <h3 className="text-sm font-bold text-text-primary tracking-tight">Event Details</h3>

                {/* Details list */}
                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-primary-light shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <div>
                      <h4 className="font-bold text-text-primary">Date</h4>
                      <p className="text-text-secondary mt-0.5">{formatDate(event.date)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-primary-light shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <div>
                      <h4 className="font-bold text-text-primary">Time</h4>
                      <p className="text-text-secondary mt-0.5">{event.time}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-primary-light shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    <div>
                      <h4 className="font-bold text-text-primary">Location</h4>
                      <p className="text-text-secondary mt-0.5">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-primary-light shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <div>
                      <h4 className="font-bold text-text-primary">Organizer</h4>
                      <p className="text-text-secondary mt-0.5">{event.createdBy?.name || 'Unknown'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-primary-light shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                    <div>
                      <h4 className="font-bold text-text-primary">Availability</h4>
                      <p className="text-text-secondary mt-0.5">
                        {event.registeredCount || 0} / {event.capacity} Slots booked
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ticket Type Selector */}
                {event.ticketTypes && event.ticketTypes.length > 0 && (
                  <div className="border-t border-border-subtle/50 pt-5 space-y-3">
                    <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Select Ticket Tier</h4>
                    <div className="space-y-2">
                      {event.ticketTypes.map((tier) => {
                        const tierFull = tier.registeredCount >= tier.capacity;
                        return (
                          <div
                            key={tier.name}
                            className={`flex flex-col p-3 rounded-xl border transition-all cursor-pointer ${
                              selectedTicketType === tier.name
                                ? 'bg-primary/10 border-primary text-white font-semibold'
                                : 'bg-card-bg-alt/40 border-border-subtle hover:border-primary/30 text-text-secondary'
                            }`}
                            onClick={() => !isRegistered && setSelectedTicketType(tier.name)}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs">{tier.name}</span>
                              <span className="text-xs text-primary-light font-extrabold">
                                {tier.price === 0 ? 'Free' : `$${tier.price}`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between mt-1 text-[9px] text-text-muted">
                              <span>
                                {tier.registeredCount} / {tier.capacity} Slots
                              </span>
                              {tierFull && <span className="text-danger font-semibold">Waitlist Only</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity Picker & Summary (only if not registered and user is not host) */}
                {!isOwner && !isRegistered && (
                  <div className="border-t border-border-subtle/50 pt-5 space-y-4">
                    {/* Quantity Counter */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-text-primary">Ticket Quantity</span>
                      <div className="flex items-center gap-3 bg-card-bg-alt border border-border-subtle rounded-xl px-3 py-1.5 select-none">
                        <button
                          type="button"
                          disabled={quantity <= 1}
                          onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                          className="text-text-secondary hover:text-white disabled:opacity-30 disabled:cursor-not-allowed font-bold text-sm px-1.5"
                        >
                          −
                        </button>
                        <span className="text-xs font-bold text-white min-w-[12px] text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(prev => prev + 1)}
                          className="text-text-secondary hover:text-white font-bold text-sm px-1.5"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Billing breakdown summary */}
                    {(() => {
                      const chosenTier = event.ticketTypes?.find(t => t.name === selectedTicketType);
                      const pricePerTicket = chosenTier ? chosenTier.price : 0;
                      const subtotal = pricePerTicket * quantity;
                      const bookingFee = 0.00;
                      const total = subtotal + bookingFee;
                      return (
                        <div className="glass-nested p-4 border border-border-subtle/30 space-y-3 rounded-xl">
                          <div className="flex items-center justify-between text-[11px] text-text-secondary">
                            <span>Checkout Summary</span>
                            <span className="font-bold text-text-primary uppercase tracking-wide">{selectedTicketType}</span>
                          </div>
                          <hr style={{ border: 0, borderTop: '1px solid rgba(255, 255, 255, 0.05)' }} />
                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-text-muted">Tickets Subtotal</span>
                              <span className="text-text-secondary font-medium">
                                {pricePerTicket === 0 ? 'Free' : `$${pricePerTicket} x ${quantity}`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-text-muted">Booking Fee</span>
                              <span className="text-success font-semibold">Free</span>
                            </div>
                            <hr style={{ border: 0, borderTop: '1px solid rgba(255, 255, 255, 0.05)' }} />
                            <div className="flex items-center justify-between font-bold text-text-primary pt-0.5">
                              <span>Total Cost</span>
                              <span className="text-primary-light font-extrabold text-sm">
                                {total === 0 ? 'Free' : `$${total}`}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Actions container */}
                <div className="border-t border-border-subtle/50 pt-5 space-y-3">
                  {isOwner ? (
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        to={`/events/edit/${event._id}`}
                        className="py-3 rounded-xl border border-border-subtle hover:border-primary/50 text-center text-xs font-bold text-text-secondary hover:text-white transition-all bg-card-bg-alt/40"
                      >
                        Edit Event
                      </Link>
                      <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="py-3 rounded-xl border border-danger/30 bg-danger/10 text-danger hover:bg-danger/25 text-xs font-bold transition-all"
                      >
                        {isDeleting ? 'Removing...' : 'Delete'}
                      </button>
                    </div>
                  ) : (
                    <div>
                      {isRegistered ? (
                        <button
                          onClick={() => setShowCancelConfirmModal(true)}
                          disabled={isRegistering}
                          className="w-full py-3 text-xs font-bold border border-danger/30 bg-danger/10 text-danger hover:bg-danger/25 rounded-xl transition-all"
                        >
                          {isRegistering ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      ) : (() => {
                        const chosenTier = event.ticketTypes?.find(t => t.name === selectedTicketType);
                        const isTierFull = chosenTier ? chosenTier.registeredCount >= chosenTier.capacity : false;
                        const isEventFull = event.registeredCount >= event.capacity;
                        
                        if (isEventFull || isTierFull) {
                          return (
                            <button
                              onClick={handleRegister}
                              disabled={isRegistering}
                              className="w-full py-3 text-xs font-bold text-white bg-gradient-to-r from-danger to-danger/80 rounded-xl shadow-lg transition-all hover:scale-[1.01] flex justify-center items-center"
                            >
                              {isRegistering ? (
                                <div className="w-4 h-4 border-2 border-t-white border-white/20 rounded-full animate-spin"></div>
                              ) : (
                                'Join Waitlist'
                              )}
                            </button>
                          );
                        } else {
                          return (
                            <button
                              onClick={handleRegister}
                              disabled={isRegistering}
                              className="w-full py-3 text-xs font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-xl shadow-[0_4px_15px_rgba(124,58,237,0.35)] transition-all hover:scale-[1.01] active:scale-[0.99] flex justify-center items-center"
                            >
                              {isRegistering ? (
                                <div className="w-4 h-4 border-2 border-t-white border-white/20 rounded-full animate-spin"></div>
                              ) : (
                                'Register for Event'
                              )}
                            </button>
                          );
                        }
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="py-6 border-t border-border-subtle/30 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Gatherly. Visual layouts powered by Mongoose DB structures.
        </footer>
      </div>

      {/* Congratulations Modal Overlay */}
      {showSuccessModal && successData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="glass w-full max-w-md border border-border-subtle p-6 md:p-8 space-y-6 relative text-center shadow-[0_20px_50px_rgba(124,58,237,0.35)]">
            {/* Close button */}
            <button
              onClick={() => {
                setShowSuccessModal(false);
                setSuccessData(null);
              }}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary text-xs font-bold transition-all"
            >
              ✕
            </button>

            {/* Success Icon */}
            <div className="mx-auto w-14 h-14 rounded-full bg-success/20 border border-success/30 flex items-center justify-center text-success text-2xl shadow-[0_0_20px_rgba(52,211,153,0.2)]">
              ✓
            </div>

            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/20 text-[9px] font-extrabold tracking-wider text-primary-light uppercase">
                {successData.status === 'waitlist' ? 'Waitlisted' : 'Booking Confirmed'}
              </span>
              <h2 className="text-xl font-extrabold text-text-primary mt-3">
                {successData.status === 'waitlist' ? 'Added to Waitlist!' : 'Congratulations, You Are Going!'}
              </h2>
              <p className="text-[10px] text-text-muted mt-1">
                {successData.status === 'waitlist' 
                  ? 'You will be promoted automatically when a booking slot opens.'
                  : 'A ticket receipt has been successfully dispatched to your email.'}
              </p>
            </div>

            {/* Ticket Details summary card */}
            <div className="glass-nested p-4 border border-border-subtle/30 text-left space-y-3 rounded-xl">
              <h3 className="text-xs font-bold text-text-primary truncate">{event.title}</h3>
              <hr style={{ border: 0, borderTop: '1px solid rgba(255, 255, 255, 0.05)' }} />
              
              <div className="space-y-1.5 text-[11px] text-text-secondary">
                <div className="flex justify-between">
                  <span>Ticket Type:</span>
                  <span className="font-bold text-primary-light uppercase">{successData.registration?.ticketType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Quantity:</span>
                  <span className="font-bold text-text-primary">{successData.registration?.quantity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Paid:</span>
                  <span className="font-extrabold text-success">
                    {successData.registration?.totalPrice === 0 ? 'Free' : `$${successData.registration?.totalPrice}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{formatDate(event.date)} at {event.time}</span>
                </div>
                <div className="flex justify-between">
                  <span>Location:</span>
                  <span className="truncate max-w-[180px]">{event.location}</span>
                </div>
              </div>
            </div>

            {/* QR Scanner Ticket simulation */}
            {successData.registration?.status === 'registered' && (
              <div className="space-y-4">
                {/* QR Barcode */}
                <div className="flex flex-col items-center gap-1.5 p-3 bg-white/5 border border-border-subtle rounded-xl max-w-[130px] mx-auto">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${successData.registration?.ticketHash}&color=7c3aed`}
                    alt="Ticket QR Code"
                    className="w-[100px] h-[100px] rounded"
                  />
                  <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest font-mono">
                    {successData.registration?.ticketHash}
                  </span>
                </div>

                {/* Ethereal Mail Viewer URL link */}
                {successData.emailPreviewUrl && (
                  <div className="pt-2">
                    <a
                      href={successData.emailPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-white text-xs font-bold rounded-xl bg-gradient-to-r from-primary to-primary-light shadow-[0_4px_15px_rgba(124,58,237,0.35)] hover:scale-105 active:scale-95 transition-all"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      Open Ethereal Ticket Email
                    </a>
                    <p className="text-[9px] text-text-muted mt-1.5 leading-relaxed">
                      Inspect the real HTML ticket confirmation sent to your mock Ethereal inbox service.
                    </p>
                  </div>
                )}
              </div>
            )}
            
            <button
              onClick={() => {
                setShowSuccessModal(false);
                setSuccessData(null);
              }}
              className="w-full py-2.5 border border-border-subtle hover:border-primary/50 text-text-secondary hover:text-white rounded-xl text-xs font-bold transition-all"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {showCancelConfirmModal && (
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
                onClick={() => setShowCancelConfirmModal(false)}
                className="py-2.5 rounded-xl border border-border-subtle hover:border-primary/50 text-text-secondary hover:text-white text-xs font-bold transition-all"
              >
                Keep Ticket
              </button>
              <button
                onClick={handleCancelRegistration}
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

export default EventDetails;

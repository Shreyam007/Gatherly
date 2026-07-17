import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Roster & Check-In States
  const [hostedEvents, setHostedEvents] = useState([]);
  const [activeRosterEvent, setActiveRosterEvent] = useState(null);
  const [rosterData, setRosterData] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [scanCode, setScanCode] = useState('');
  const [scanMessage, setScanMessage] = useState('');
  const [scanError, setScanError] = useState('');

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to retrieve stats');
      }

      const data = await response.json();
      setStatsData(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not connect to database');
    } finally {
      setLoading(false);
    }
  };

  const fetchHostedEvents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/events`);
      if (response.ok) {
        const allEvents = await response.json();
        const filtered = allEvents.filter(e => e.createdBy?._id === user?._id || e.createdBy === user?._id);
        setHostedEvents(filtered);
      }
    } catch (err) {
      console.error('Error retrieving hosted events:', err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardStats();
      if (user?.role === 'organizer') {
        fetchHostedEvents();
      }
    }
  }, [token, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Open Roster & Retrieve data
  const handleOpenRoster = (eventId) => {
    setActiveRosterEvent(eventId);
    fetchRosterDetails(eventId);
  };

  const fetchRosterDetails = async (eventId) => {
    setRosterLoading(true);
    setRosterError('');
    setScanMessage('');
    setScanError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance/events/${eventId}/roster`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to retrieve roster');
      }
      const data = await response.json();
      setRosterData(data);
    } catch (err) {
      console.error(err);
      setRosterError(err.message || 'Error loading roster');
    } finally {
      setRosterLoading(false);
    }
  };

  // Toggle Check In Manual
  const handleManualCheckIn = async (regId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance/checkin/manual/${regId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        fetchRosterDetails(activeRosterEvent);
      } else {
        const errData = await response.json();
        alert(errData.message || 'Check-in flip failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit scan ticket hash
  const handleScanSubmit = async (e) => {
    e.preventDefault();
    setScanMessage('');
    setScanError('');
    if (!scanCode) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance/checkin/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ticketHash: scanCode, eventId: activeRosterEvent }),
      });

      const data = await response.json();
      if (response.ok) {
        setScanMessage(data.message || 'Check-in successful!');
        setScanCode('');
        fetchRosterDetails(activeRosterEvent);
      } else {
        setScanError(data.message || 'Check-in failed');
      }
    } catch (err) {
      console.error(err);
      setScanError('Server error during scan check-in');
    }
  };

  // Exporter to CSV
  const handleExportCSV = () => {
    if (!rosterData || !rosterData.roster) return;
    const headers = 'Name,Email,Ticket Type,Status,Check-In Status,Check-In Time\n';
    const rows = rosterData.roster.map(reg => {
      const checkInStatus = reg.checkedIn ? 'Checked In' : 'Absent';
      const checkInTime = reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleString() : 'N/A';
      return `"${reg.user?.name || 'Unknown'}","${reg.user?.email || 'N/A'}","${reg.ticketType || 'General Admission'}","${reg.status}","${checkInStatus}","${checkInTime}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${rosterData.event.title.replace(/\s+/g, '_')}_roster.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary overflow-hidden font-sans">
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 pt-24 pb-6 min-h-screen flex flex-col justify-between">
        {/* Header */}
        <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-3rem)] max-w-[1152px] glass px-6 py-3 flex items-center justify-between border border-border-subtle/50 backdrop-blur-md shadow-lg">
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
            <button
              onClick={handleLogout}
              className="px-5 py-2 text-xs font-bold border border-border-subtle hover:border-primary/50 hover:bg-primary/10 rounded-full transition-all duration-150"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm text-center">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-t-primary border-border-subtle rounded-full animate-spin"></div>
            <span className="text-xs text-text-muted uppercase tracking-wider">Syncing dashboard stats...</span>
          </div>
        ) : (
          <main className="flex-1 space-y-6">
            {/* Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              {/* Sidebar Left: Profile summary */}
              <div className="glass p-6 flex flex-col justify-between gap-6 border border-border-subtle">
                <div className="space-y-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-primary-light flex items-center justify-center text-xl font-extrabold text-white shadow-[0_0_15px_rgba(124,58,237,0.35)]">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/20 text-[9px] font-extrabold tracking-wider text-primary-light uppercase">
                      {statsData?.role || 'Attendee'} Mode
                    </span>
                    <h2 className="text-lg font-extrabold text-text-primary mt-2 truncate">
                      {user?.name}
                    </h2>
                    <p className="text-xs text-text-muted truncate mt-0.5">{user?.email}</p>
                  </div>
                </div>

                <div className="border-t border-border-subtle/50 pt-5 space-y-2">
                  {statsData?.role === 'organizer' || statsData?.role === 'admin' ? (
                    <>
                      <Link
                        to="/events/create"
                        className="block w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-light text-center text-xs font-bold text-white shadow-[0_4px_12px_rgba(124,58,237,0.3)] hover:scale-[1.01] transition-all"
                      >
                        Create New Event
                      </Link>
                      <Link
                        to="/events"
                        className="block w-full py-2.5 rounded-xl border border-border-subtle text-center text-xs font-bold text-text-secondary hover:text-white bg-card-bg-alt/20 hover:border-primary/50 transition-all"
                      >
                        Manage Events
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/events"
                        className="block w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-light text-center text-xs font-bold text-white shadow-[0_4px_12px_rgba(124,58,237,0.3)] hover:scale-[1.01] transition-all"
                      >
                        Explore Events
                      </Link>
                      <Link
                        to="/registrations"
                        className="block w-full py-2.5 rounded-xl border border-border-subtle text-center text-xs font-bold text-text-secondary hover:text-white bg-card-bg-alt/20 hover:border-primary/50 transition-all"
                      >
                        My Bookings
                      </Link>
                    </>
                  )}
                </div>
              </div>

              {/* Stats & Activity Grid Right */}
              <div className="md:col-span-3 space-y-6">
                
                {/* Stats Widgets */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass p-5 flex flex-col justify-center border border-border-subtle">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
                      {statsData?.role === 'organizer' ? 'Events Hosted' : 'Events Booked'}
                    </span>
                    <h3 className="text-2xl font-extrabold text-text-primary">
                      {statsData?.stats?.totalEvents || 0}
                    </h3>
                  </div>

                  <div className="glass p-5 flex flex-col justify-center border border-border-subtle">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
                      Upcoming Events
                    </span>
                    <h3 className="text-2xl font-extrabold text-primary-light">
                      {statsData?.stats?.upcomingEvents || 0}
                    </h3>
                  </div>

                  <div className="glass p-5 flex flex-col justify-center border border-border-subtle">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
                      {statsData?.role === 'organizer' ? 'Total Registrations' : 'Registered Seats'}
                    </span>
                    <h3 className="text-2xl font-extrabold text-success">
                      {statsData?.stats?.totalRegistrations || 0}
                    </h3>
                  </div>
                </div>

                {/* Aggregated Visuals & Log Feeds */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Chart Panel */}
                  <div className="glass p-5 border border-border-subtle space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">
                        {statsData?.role === 'organizer' ? 'Event Bookings' : 'Bookings by Category'}
                      </h3>
                      <p className="text-[10px] text-text-muted">
                        Visualizing active participant registrations.
                      </p>
                    </div>

                    <div className="pt-2">
                      {!statsData?.chartData || statsData.chartData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 border border-dashed border-border-subtle/50 rounded-xl bg-card-bg-alt/10">
                          <span className="text-[10px] text-text-muted uppercase tracking-wider">
                            No metrics to chart
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {statsData.chartData.map((item, idx) => {
                            const counts = statsData.chartData.map((c) => c.count);
                            const maxVal = Math.max(...counts, 1);
                            const percent = (item.count / maxVal) * 100;
                            return (
                              <div key={idx} className="space-y-1">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                  <span className="truncate max-w-[220px] text-text-secondary">
                                    {item.name}
                                  </span>
                                  <span className="text-primary-light font-bold">
                                    {item.count} seat{item.count !== 1 && 's'}
                                  </span>
                                </div>
                                <div className="h-2.5 w-full bg-card-bg-alt/30 rounded-full overflow-hidden border border-border-subtle/30">
                                  <div
                                    className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(124,58,237,0.4)]"
                                    style={{ width: `${percent}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Activity panel */}
                  <div className="glass p-5 border border-border-subtle space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">Recent Activity Feed</h3>
                      <p className="text-[10px] text-text-muted">
                        Chronological logs for registrations.
                      </p>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {!statsData?.recentActivity || statsData.recentActivity.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 border border-dashed border-border-subtle/50 rounded-xl bg-card-bg-alt/10">
                          <span className="text-[10px] text-text-muted uppercase tracking-wider">
                            No recent bookings log
                          </span>
                        </div>
                      ) : (
                        statsData.recentActivity.map((act) => {
                          const dateText = formatDate(act.registeredAt);
                          return (
                            <div
                              key={act._id}
                              className="glass-nested p-3 flex flex-col justify-between border border-border-subtle/30 hover:border-primary/30 transition-all rounded-xl"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-text-primary truncate">
                                  {statsData?.role === 'organizer' 
                                    ? `Attendee: ${act.user?.name || 'Unknown'}` 
                                    : `Event: ${act.event?.title || 'Deleted Event'}`}
                                </span>
                                <span className="text-[9px] text-text-muted shrink-0 font-medium">
                                  {dateText}
                                </span>
                              </div>
                              <p className="text-[10px] text-text-secondary mt-1 truncate">
                                {statsData?.role === 'organizer'
                                  ? `Booked seat for event "${act.event?.title || 'Deleted Event'}"`
                                  : `Host organizer: ${act.event?.createdBy?.name || 'Unknown'}`}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Organizer Hosted Events Roster Manager */}
            {user?.role === 'organizer' && hostedEvents.length > 0 && (
              <div className="glass p-6 border border-border-subtle space-y-4 mt-6">
                <div>
                  <h3 className="text-sm font-bold text-text-primary">Manage Event Rosters</h3>
                  <p className="text-[10px] text-text-muted">
                    Access attendee lists, toggle check-ins, download reports, and scan tickets.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hostedEvents.map((evt) => (
                    <div key={evt._id} className="glass-nested p-4 border border-border-subtle/30 flex flex-col justify-between gap-4 rounded-xl">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="px-2 py-0.5 text-[8px] font-bold rounded-full bg-primary/20 text-primary-light border border-primary/20 uppercase tracking-wide">
                            {evt.category}
                          </span>
                          <span className="text-[8px] text-text-muted">
                            {new Date(evt.date).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-text-primary truncate">{evt.title}</h4>
                        <p className="text-[10px] text-text-secondary mt-1">
                          {evt.registeredCount} / {evt.capacity} registered
                        </p>
                      </div>

                      <button
                        onClick={() => handleOpenRoster(evt._id)}
                        className="w-full py-2 text-center rounded-lg border border-primary/30 hover:border-primary text-[10px] font-bold text-primary-light hover:text-white transition-all bg-primary/5 hover:bg-primary/20"
                      >
                        Manage Roster & Attendance
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        {/* Roster Modal Console Overlay */}
        {activeRosterEvent && rosterData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
            <div className="glass w-full max-w-2xl border border-border-subtle p-6 md:p-8 space-y-6 relative shadow-[0_20px_50px_rgba(0,0,0,0.6)] my-8">
              {/* Close button */}
              <button
                onClick={() => { setActiveRosterEvent(null); setRosterData(null); }}
                className="absolute top-4 right-4 text-text-muted hover:text-text-primary text-xs font-bold"
              >
                ✕ Close
              </button>

              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/20 text-[9px] font-extrabold tracking-wider text-primary-light uppercase">
                  Attendance Console
                </span>
                <h2 className="text-lg md:text-xl font-extrabold text-text-primary mt-2">
                  {rosterData.event.title}
                </h2>
                <p className="text-[10px] text-text-muted mt-0.5">Roster checklist, check-in log, and CSV exports.</p>
              </div>

              {/* Roster Analytics summary */}
              {(() => {
                const totalReg = rosterData.roster.filter(r => r.status === 'registered').length;
                const checkedIn = rosterData.roster.filter(r => r.checkedIn && r.status === 'registered').length;
                const rate = totalReg > 0 ? Math.round((checkedIn / totalReg) * 100) : 0;
                const waitlisted = rosterData.roster.filter(r => r.status === 'waitlist').length;
                return (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="glass-nested p-3 border border-border-subtle/30 text-center rounded-xl">
                      <span className="block text-[8px] font-bold text-text-muted uppercase">Booked seats</span>
                      <span className="text-lg font-bold text-text-primary">{totalReg}</span>
                    </div>
                    <div className="glass-nested p-3 border border-border-subtle/30 text-center rounded-xl">
                      <span className="block text-[8px] font-bold text-text-muted uppercase">Checked In</span>
                      <span className="text-lg font-bold text-success">{checkedIn}</span>
                    </div>
                    <div className="glass-nested p-3 border border-border-subtle/30 text-center rounded-xl">
                      <span className="block text-[8px] font-bold text-text-muted uppercase">Attendance Rate</span>
                      <span className="text-lg font-bold text-primary-light">{rate}%</span>
                    </div>
                  </div>
                );
              })()}

              {/* QR Scan Check-In Simulator */}
              <div className="glass-nested p-4 border border-border-subtle/30 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">QR Code Ticket Simulator</h4>
                <form onSubmit={handleScanSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={scanCode}
                    onChange={(e) => setScanCode(e.target.value)}
                    placeholder="Enter ticket hash to simulate scanning (e.g. 5FD83EA2)"
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-card-bg border border-border-subtle focus:border-primary/50 text-text-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-primary to-primary-light rounded-xl text-xs font-bold text-white hover:scale-105 transition-all"
                  >
                    Simulate Scan
                  </button>
                </form>
                {scanMessage && <p className="text-[10px] text-success font-bold">{scanMessage}</p>}
                {scanError && <p className="text-[10px] text-danger font-bold">{scanError}</p>}
              </div>

              {/* CSV Exporter and list title */}
              <div className="flex items-center justify-between border-b border-border-subtle/30 pb-2">
                <span className="text-xs font-bold text-text-primary uppercase tracking-wider">Attendee Roster Checklist</span>
                <button
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 bg-success/20 border border-success/30 hover:bg-success/30 text-success text-[10px] font-bold rounded-lg transition-all flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Export CSV Report
                </button>
              </div>

              {/* Attendee Checklist Table */}
              <div className="max-h-[220px] overflow-y-auto pr-1">
                {rosterLoading ? (
                  <p className="text-xs text-text-muted text-center py-6">Syncing roster...</p>
                ) : rosterError ? (
                  <p className="text-xs text-danger text-center py-6">{rosterError}</p>
                ) : rosterData.roster.length === 0 ? (
                  <p className="text-xs text-text-muted text-center py-6">No participants registered yet.</p>
                ) : (
                  <div className="space-y-2">
                    {rosterData.roster.map((reg) => (
                      <div key={reg._id} className="glass-nested p-3 flex items-center justify-between border border-border-subtle/20 rounded-xl">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-text-primary">{reg.user?.name}</span>
                            <span className="px-1.5 py-0.5 text-[8px] rounded bg-card-bg border border-border-subtle text-text-secondary uppercase">
                              {reg.ticketType}
                            </span>
                            {reg.status === 'waitlist' && (
                              <span className="px-1.5 py-0.5 text-[8px] rounded bg-danger/10 border border-danger/20 text-danger uppercase font-bold">
                                Waitlist
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-text-muted mt-0.5">{reg.user?.email}</p>
                        </div>

                        {reg.status === 'registered' && (
                          <button
                            onClick={() => handleManualCheckIn(reg._id)}
                            className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                              reg.checkedIn
                                ? 'bg-success/20 border-success text-success'
                                : 'border-border-subtle text-text-secondary hover:border-primary/50'
                            }`}
                          >
                            {reg.checkedIn ? '✓ Checked In' : 'Check In'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-text-muted pt-8 pb-4 border-t border-border-subtle/30">
          &copy; {new Date().getFullYear()} Gatherly. Analytics powered by live MongoDB aggregation.
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;

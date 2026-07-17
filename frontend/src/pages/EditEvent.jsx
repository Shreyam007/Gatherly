import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const CATEGORIES = ['Tech', 'Music', 'Business', 'Sports', 'Arts', 'Social'];

const EditEvent = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/events/${id}`);
        if (!response.ok) {
          throw new Error('Event not found');
        }
        const data = await response.json();
        
        setTitle(data.title);
        setDescription(data.description);
        setCategory(data.category);
        // format date string for input type="date" (YYYY-MM-DD)
        if (data.date) {
          setDate(new Date(data.date).toISOString().split('T')[0]);
        }
        setTime(data.time);
        setLocation(data.location);
        setCapacity(data.capacity);
        setBannerImage(data.bannerImage || '');
        setCreatedBy(data.createdBy?._id || data.createdBy);
      } catch (err) {
        console.error(err);
        setFormError('Failed to fetch event data');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Handle access restrictions
  const isAuthorized = user && createdBy && (createdBy === user._id || user.role === 'organizer' || user.role === 'admin');

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center text-text-primary relative overflow-hidden">
        <div className="hero-glow"></div>
        <div className="grid-overlay"></div>
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-t-primary border-border-subtle rounded-full animate-spin"></div>
          <span className="text-xs text-text-muted uppercase tracking-wider">Loading details...</span>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="relative min-h-screen bg-bg-base text-text-primary flex items-center justify-center font-sans overflow-hidden">
        <div className="hero-glow"></div>
        <div className="grid-overlay"></div>
        <div className="relative z-10 glass p-8 text-center max-w-sm">
          <span className="text-3xl">🚫</span>
          <h2 className="text-lg font-bold mt-4">Access Denied</h2>
          <p className="text-xs text-text-secondary mt-2 mb-6">
            You do not own this event listing. Only the event creator can edit details.
          </p>
          <Link to="/events" className="px-5 py-2.5 bg-primary rounded-full text-xs font-bold hover:scale-105 transition-all text-white">
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    if (!title || !description || !category || !date || !time || !location || !capacity) {
      setFormError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    const capacityNum = parseInt(capacity, 10);
    if (isNaN(capacityNum) || capacityNum <= 0) {
      setFormError('Capacity limit must be a positive number');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/events/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          category,
          date,
          time,
          location,
          capacity: capacityNum,
          bannerImage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update event');
      }

      alert('Event successfully updated!');
      navigate(`/events/${id}`);
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Server error updating event');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary overflow-hidden font-sans py-12 px-6">
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      <div className="relative z-10 w-full max-w-[650px] mx-auto">
        {/* Header Breadcrumb */}
        <div className="flex justify-between items-center mb-8">
          <Link to={`/events/${id}`} className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
            ← Cancel and Return
          </Link>
          <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
            Owner Management
          </span>
        </div>

        {/* Glass Form Panel */}
        <div className="glass p-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-1 bg-gradient-to-r from-primary to-primary-light rounded-full shadow-[0_0_15px_rgba(124,58,237,0.8)]"></div>

          <h2 className="text-2xl font-bold tracking-tight mb-2">Edit Event</h2>
          <p className="text-sm text-text-secondary mb-6">
            Modify details, update dates, or edit slot capacity for this event.
          </p>

          {/* Form error alerts */}
          {formError && (
            <div className="mb-5 p-3 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-danger"></span>
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                  required
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-card-bg text-text-primary">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                  Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                  Time *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 18:30"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                  Capacity *
                </label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Location *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Banner Image URL
              </label>
              <input
                type="url"
                value={bannerImage}
                onChange={(e) => setBannerImage(e.target.value)}
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40 resize-none"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-4 text-sm font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-xl shadow-[0_4px_20px_rgba(124,58,237,0.4)] hover:shadow-[0_4px_25px_rgba(124,58,237,0.6)] transition-all duration-150 hover:scale-[1.01] active:scale-[0.99] flex justify-center items-center disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin"></div>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEvent;

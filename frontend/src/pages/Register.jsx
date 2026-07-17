import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // default attendee
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, error, setError, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
    setError(null);
  }, [user, navigate, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    if (!name || !email || !password) {
      setFormError('Please fill in all fields');
      setIsSubmitting(false);
      return;
    }

    if (password.length < 6) {
      setFormError('Password must be at least 6 characters');
      setIsSubmitting(false);
      return;
    }

    const result = await register(name, email, password, role);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary flex flex-col justify-center items-center px-6 py-12 overflow-hidden">
      {/* Visual background layers */}
      <div className="hero-glow"></div>
      <div className="grid-overlay"></div>

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Logo Brand Title */}
        <div className="flex flex-col items-center gap-3 mb-8 text-center">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-card-bg border border-border-subtle shadow-[0_0_12px_rgba(124,58,237,0.3)] flex items-center justify-center">
              <img src="/logo.png" alt="Gatherly Logo" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-lg font-bold tracking-tight">Gatherly</span>
          </Link>
        </div>

        {/* Glass Card */}
        <div className="glass p-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-1 bg-gradient-to-r from-primary to-primary-light rounded-full shadow-[0_0_15px_rgba(124,58,237,0.8)]"></div>

          <h2 className="text-2xl font-bold text-center tracking-tight mb-2 text-text-primary">
            Create Account
          </h2>
          <p className="text-sm text-text-secondary text-center mb-6">
            Join Gatherly to discover and host events
          </p>

          {/* Form error alerts */}
          {(formError || error) && (
            <div className="mb-5 p-3 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-danger"></span>
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-bg-base/50 border border-border-subtle hover:border-primary/30 focus:border-primary text-text-primary placeholder:text-text-muted text-sm rounded-xl outline-none transition-all duration-150 focus:ring-1 focus:ring-primary/40"
                required
              />
            </div>

            {/* Role selection tab */}
            <div>
              <label className="block text-xs font-semibold tracking-wide uppercase text-text-muted mb-2">
                I want to:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('user')}
                  className={`py-3 text-xs font-bold rounded-xl border transition-all duration-150 ${
                    role === 'user'
                      ? 'border-primary bg-primary/10 text-primary-light shadow-[0_0_10px_rgba(124,58,237,0.15)]'
                      : 'border-border-subtle bg-bg-base/30 text-text-secondary hover:border-primary/30'
                  }`}
                >
                  Join Events
                </button>
                <button
                  type="button"
                  onClick={() => setRole('organizer')}
                  className={`py-3 text-xs font-bold rounded-xl border transition-all duration-150 ${
                    role === 'organizer'
                      ? 'border-primary bg-primary/10 text-primary-light shadow-[0_0_10px_rgba(124,58,237,0.15)]'
                      : 'border-border-subtle bg-bg-base/30 text-text-secondary hover:border-primary/30'
                  }`}
                >
                  Host Events
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 mt-6 text-sm font-bold text-white bg-gradient-to-r from-primary to-primary-light rounded-xl shadow-[0_4px_20px_rgba(124,58,237,0.4)] hover:shadow-[0_4px_25px_rgba(124,58,237,0.6)] transition-all duration-150 hover:scale-[1.01] active:scale-[0.99] flex justify-center items-center disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 rounded-full border-2 border-t-white border-white/20 animate-spin"></div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Redirection link */}
          <div className="mt-6 text-center">
            <span className="text-xs text-text-secondary">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-primary-light hover:text-white font-semibold transition-all duration-150"
              >
                Sign In
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

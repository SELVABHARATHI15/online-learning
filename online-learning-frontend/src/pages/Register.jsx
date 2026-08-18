import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Check } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'student', agree: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const { register } = useAuth();
  const navigate = useNavigate();

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const passwordValid = formData.password.length >= 6;
  const nameValid = formData.name.trim().length > 1;
  const agreeValid = formData.agree;
  const formValid = emailValid && passwordValid && nameValid && agreeValid;

  const handleChange = (e) => {
    const val = e.target.name === 'agree' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: val });
  };

  const handleBlur = (field) => () => {
    setTouched({ ...touched, [field]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, agree: true });
    if (!formValid) return;
    
    setError('');
    setLoading(true);

    try {
      await register(formData.name, formData.email, formData.password, formData.role);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        {done ? (
          <div className="text-center py-10">
            <div className="success-icon">
              <Check size={20} strokeWidth={2.5} />
            </div>
            <h2>Account created</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Welcome! Redirecting to your dashboard.
            </p>
          </div>
        ) : (
          <>
            <h1>Online Learning</h1>
            <p>Create your account to start learning</p>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Full Name </label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur('name')}
                    placeholder="John Doe"
                    className="form-input with-icon"
                    required
                  />
                </div>
                {touched.name && !nameValid && (
                  <p className="form-hint" style={{ color: 'var(--danger)' }}>
                    Enter your full name.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address </label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur('email')}
                    placeholder="you@example.com"
                    className="form-input with-icon"
                    required
                  />
                </div>
                {touched.email && !emailValid && (
                  <p className="form-hint" style={{ color: 'var(--danger)' }}>
                    Enter a valid email address.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password">Password </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur('password')}
                    placeholder="••••••••"
                    className="form-input with-icon"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="input-icon-right"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {touched.password && !passwordValid && (
                  <p className="form-hint" style={{ color: 'var(--danger)' }}>
                    Use at least 6 characters.
                  </p>
                )}
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="agree"
                    checked={formData.agree}
                    onChange={handleChange}
                    onBlur={handleBlur('agree')}
                    className="form-checkbox"
                  />
                  <span>
                    I agree to the{" "}
                    <strong>Terms of Service</strong> and{" "}
                    <strong>Privacy Policy</strong>.
                  </span>
                </label>
                {touched.agree && !agreeValid && (
                  <p className="form-hint" style={{ color: 'var(--danger)' }}>
                    You must accept the terms to continue.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary btn-large"
              >
                {loading ? 'Please wait…' : (
                  <>
                    Create account
                    <ArrowRight size={15} />
                  </>
                )}
              </button>

              <div className="auth-footer">
                Already have an account?{" "}
                <Link to="/login">Sign in</Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;

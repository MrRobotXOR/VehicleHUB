import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { registerUser } from '@/services/authService';
import { APP_NAME } from '@/utils/constants';

/* ── Password strength helper ──────────────────────────────────────────── */
const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8)             score++;
  if (/[A-Z]/.test(pw))          score++;
  if (/[0-9]/.test(pw))          score++;
  if (/[^A-Za-z0-9]/.test(pw))   score++;

  const map = {
    1: { label: 'Weak',      color: 'bg-danger'  },
    2: { label: 'Fair',      color: 'bg-warning'  },
    3: { label: 'Good',      color: 'bg-brand-500' },
    4: { label: 'Strong',    color: 'bg-success' },
  };
  return { score, ...( map[score] || { label: '', color: '' }) };
};

const EMPTY = {
  name: '', email: '', mobile: '',
  password: '', confirmPassword: '', terms: false,
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [form,        setForm]        = useState(EMPTY);
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading,   setIsLoading]   = useState(false);
  const [showPass,    setShowPass]     = useState(false);
  const [showConfirm, setShowConfirm]  = useState(false);

  const strength = getPasswordStrength(form.password);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const e = {};
    if (!form.name.trim())         e.name    = 'Full name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';

    if (!form.email.trim())        e.email   = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';

    if (!form.mobile.trim())       e.mobile  = 'Mobile number is required';
    else if (!/^[+\d\s\-()]{7,20}$/.test(form.mobile)) e.mobile = 'Enter a valid mobile number';

    if (!form.password)            e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password must contain at least one uppercase letter';
    else if (!/[0-9]/.test(form.password)) e.password = 'Password must contain at least one number';

    if (!form.confirmPassword)     e.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';

    if (!form.terms)               e.terms   = 'You must accept the Terms and Conditions';
    return e;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name])  setErrors((p) => ({ ...p, [name]: '' }));
    if (serverError)   setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }

    setIsLoading(true);
    setServerError('');

    try {
      const res = await registerUser({
        name:            form.name.trim(),
        email:           form.email.trim(),
        mobile:          form.mobile.trim(),
        password:        form.password,
        confirmPassword: form.confirmPassword,
      });
      const { user, token } = res.data.data;
      login(user, token);
      navigate('/', { replace: true });
    } catch (err) {
      // Surface field-level errors from the backend validator
      if (err.response?.data?.errors?.length) {
        const backendErrors = {};
        err.response.data.errors.forEach(({ field, message }) => {
          backendErrors[field] = message;
        });
        setErrors(backendErrors);
      } else {
        setServerError(
          err.response?.data?.message ||
          err.message ||
          'Registration failed. Please try again.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const FieldError = ({ msg }) =>
    msg ? (
      <p className="form-error flex items-center gap-1 mt-1">
        <AlertCircle className="h-3 w-3 flex-shrink-0" />
        {msg}
      </p>
    ) : null;

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center py-12 bg-neutral-50">
      <div className="w-full max-w-md px-4">
        <div className="card p-8">
          {/* Header */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-brand-600 mb-4">
              <Car className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            <h1 className="text-xl font-semibold text-neutral-900">Create your account</h1>
            <p className="text-sm text-neutral-500 mt-1">Join {APP_NAME} for free</p>
          </div>

          {/* Server error */}
          {serverError && (
            <div className="flex items-start gap-2.5 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
              <p className="text-sm text-danger">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full name */}
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input
                id="name" name="name" type="text" autoComplete="name"
                value={form.name} onChange={handleChange}
                className={`input ${errors.name ? 'border-danger focus:ring-danger' : ''}`}
                placeholder="John Smith" disabled={isLoading}
              />
              <FieldError msg={errors.name} />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input
                id="email" name="email" type="email" autoComplete="email"
                value={form.email} onChange={handleChange}
                className={`input ${errors.email ? 'border-danger focus:ring-danger' : ''}`}
                placeholder="you@example.com" disabled={isLoading}
              />
              <FieldError msg={errors.email} />
            </div>

            {/* Mobile */}
            <div>
              <label htmlFor="mobile" className="label">Mobile number</label>
              <input
                id="mobile" name="mobile" type="tel" autoComplete="tel"
                value={form.mobile} onChange={handleChange}
                className={`input ${errors.mobile ? 'border-danger focus:ring-danger' : ''}`}
                placeholder="+1 555 000 0000" disabled={isLoading}
              />
              <FieldError msg={errors.mobile} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input
                  id="password" name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password} onChange={handleChange}
                  className={`input pr-10 ${errors.password ? 'border-danger focus:ring-danger' : ''}`}
                  placeholder="At least 8 characters" disabled={isLoading}
                />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {/* Strength bar */}
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          strength.score >= s ? strength.color : 'bg-neutral-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-2xs text-neutral-500">
                    Strength: <span className="font-medium">{strength.label}</span>
                    {' · '}Must have uppercase letter and number
                  </p>
                </div>
              )}
              <FieldError msg={errors.password} />
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="label">Confirm password</label>
              <div className="relative">
                <input
                  id="confirmPassword" name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmPassword} onChange={handleChange}
                  className={`input pr-10 ${errors.confirmPassword ? 'border-danger focus:ring-danger' : ''}`}
                  placeholder="Repeat password" disabled={isLoading}
                />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  aria-label={showConfirm ? 'Hide' : 'Show'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.confirmPassword && form.confirmPassword === form.password && !errors.confirmPassword && (
                <p className="text-xs text-success flex items-center gap-1 mt-1">
                  <CheckCircle2 className="h-3 w-3" /> Passwords match
                </p>
              )}
              <FieldError msg={errors.confirmPassword} />
            </div>

            {/* Terms */}
            <div>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox" name="terms"
                  checked={form.terms} onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                  disabled={isLoading}
                />
                <span className="text-sm text-neutral-600 leading-snug">
                  I agree to the{' '}
                  <Link to="/terms" className="text-brand-600 hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link>
                </span>
              </label>
              <FieldError msg={errors.terms} />
            </div>

            {/* Submit */}
            <div className="pt-1">
              <button type="submit" className="btn-primary w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-500">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

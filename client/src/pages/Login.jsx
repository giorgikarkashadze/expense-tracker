import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { parseApiError } from '../api/client.js';
import Alert from '../components/common/Alert.jsx';
import FormField from '../components/common/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!form.identifier.trim()) v.identifier = 'Enter your username or email';
    if (!form.password) v.password = 'Enter your password';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      await login(form.identifier.trim(), form.password);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(parseApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <div className="brand auth-brand">
          <span className="brand-logo">$</span> Expense Tracker
        </div>
        <h1>Welcome back</h1>
        <p className="muted">Log in to track your spending.</p>

        <Alert>{serverError}</Alert>
        <FormField label="Username or email" name="identifier" value={form.identifier} onChange={set} error={errors.identifier} autoComplete="username" autoFocus />
        <FormField label="Password" name="password" type="password" value={form.password} onChange={set} error={errors.password} autoComplete="current-password" />

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
        <p className="auth-switch">
          No account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { parseApiError } from '../api/client.js';
import Alert from '../components/common/Alert.jsx';
import FormField from '../components/common/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { PASSWORD_RULES, validateRegister } from '../utils/validation.js';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const { confirmPassword: _ignored, ...body } = form;
      await register({ ...body, username: body.username.trim(), email: body.email.trim() });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const { message, errors } = parseApiError(err);
      setErrors(errors);
      setServerError(message);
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
        <h1>Create account</h1>
        <p className="muted">Start tracking your expenses in minutes.</p>

        <Alert>{serverError}</Alert>
        <FormField label="Username" name="username" value={form.username} onChange={set} error={errors.username} autoComplete="username" autoFocus />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={set} error={errors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password} onChange={set} error={errors.password} autoComplete="new-password" />

        <ul className="password-rules">
          {PASSWORD_RULES.map((r) => (
            <li key={r.label} className={r.test(form.password) ? 'met' : ''}>
              {r.test(form.password) ? '✓' : '○'} {r.label}
            </li>
          ))}
        </ul>

        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={set}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

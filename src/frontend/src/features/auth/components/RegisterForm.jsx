import React, { useState } from 'react';
import { register } from '../api/authApi';

export default function RegisterForm({ onSuccess }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(errs => ({ ...errs, [e.target.name]: null }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});

    if (form.password.length < 8) {
      setErrors({ password: 'Password must be at least 8 characters.' });
      return;
    }

    setLoading(true);
    try {
      const data = await register(form);
      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      onSuccess(data.user);
    } catch (err) {
      setErrors(typeof err === 'object' ? err : { general: 'Registration failed.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrap}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>Create account</h2>

        {errors.general && <p style={styles.errorBanner}>{errors.general}</p>}

        <label style={styles.label}>Username
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            autoComplete="username"
            style={styles.input}
          />
          {errors.username && <span style={styles.fieldError}>{errors.username}</span>}
        </label>

        <label style={styles.label}>Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
            style={styles.input}
          />
          {errors.email && <span style={styles.fieldError}>{errors.email}</span>}
        </label>

        <label style={styles.label}>Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
            autoComplete="new-password"
            style={styles.input}
          />
          {errors.password && <span style={styles.fieldError}>{errors.password}</span>}
        </label>

        <button type="submit" disabled={loading} style={styles.btn}>
          {loading ? 'Creating account…' : 'Register'}
        </button>

        <p style={styles.switch}>
          Already have an account? <a href="/login">Log in</a>
        </p>
      </form>
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', justifyContent: 'center', paddingTop: 60 },
  card: {
    display: 'flex', flexDirection: 'column', gap: 16,
    width: '100%', maxWidth: 400,
    background: '#fff', border: '1px solid #e2e8f0',
    borderRadius: 8, padding: 32,
  },
  title: { margin: 0, fontSize: 22, color: '#0F2A44' },
  label: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, color: '#374151' },
  input: {
    padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 4,
    fontSize: 15, outline: 'none',
  },
  btn: {
    padding: '10px 0', background: '#0F2A44', color: '#fff',
    border: 'none', borderRadius: 4, fontSize: 15, cursor: 'pointer',
  },
  errorBanner: {
    background: '#fef2f2', border: '1px solid #fca5a5',
    color: '#b91c1c', padding: '8px 12px', borderRadius: 4, fontSize: 14, margin: 0,
  },
  fieldError: { color: '#b91c1c', fontSize: 12 },
  switch: { textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 },
};

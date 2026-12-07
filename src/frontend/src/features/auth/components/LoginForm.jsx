import React, { useState } from 'react';
import { login } from '../api/authApi';
import { getMe } from '../api/authApi';

export default function LoginForm({ onSuccess }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await login(form);
      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      const user = await getMe();
      onSuccess(user);
    } catch (err) {
      setError(err.detail || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrap}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>Log in</h2>

        {error && <p style={styles.errorBanner}>{error}</p>}

        <label style={styles.label}>Username
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            autoComplete="username"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
            style={styles.input}
          />
        </label>

        <button type="submit" disabled={loading} style={styles.btn}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>

        <p style={styles.switch}>
          No account? <a href="/register">Register</a>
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
  switch: { textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 },
};

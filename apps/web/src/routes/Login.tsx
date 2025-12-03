import { useState } from 'react';
import { api } from '../lib/api';

export default function Login() {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password123');
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('access', data.tokens.access);
      localStorage.setItem('refresh', data.tokens.refresh);
      setMessage('Logged in! You can now open Missions or Explorer.');
    } catch (err: any) {
      setMessage('Login failed: ' + (err?.response?.data?.error || 'Unknown error'));
    }
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 12, padding: 24, maxWidth: 400 }}>
      <h2>Login</h2>
      <label>
        Email
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button>Sign in</button>
      {message && <p>{message}</p>}
    </form>
  );
}
import { useState } from 'react';
import { api } from '../lib/api';

export default function Explorer() {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password123');
  const [employeeId, setEmployeeId] = useState('1');
  const [out, setOut] = useState('');

  async function run(label: string, fn: () => Promise<any>) {
    setOut((prev) => `> ${label}\n` + prev);
    try {
      const res = await fn();
      setOut((prev) => JSON.stringify(res.data ?? res, null, 2) + '\n\n' + prev);
    } catch (e: any) {
      const msg = e?.response
        ? `${e.response.status} ${e.response.statusText}\n` +
          JSON.stringify(e.response.data, null, 2)
        : String(e);
      setOut((prev) => `ERROR: ${msg}\n\n` + prev);
    }
  }

  return (
    <div style={{ padding: 24, display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr' }}>
      <div style={{ display: 'grid', gap: 12 }}>
        <h2>API Explorer</h2>

        <fieldset>
          <legend>Auth</legend>
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() =>
                run('POST /auth/register', () => api.post('/auth/register', { email, password }))
              }
            >
              Register
            </button>
            <button
              type="button"
              onClick={async () =>
                run('POST /auth/login', async () => {
                  const res = await api.post('/auth/login', { email, password });
                  localStorage.setItem('access', res.data.tokens.access);
                  localStorage.setItem('refresh', res.data.tokens.refresh);
                  return res;
                })
              }
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                const token = localStorage.getItem('refresh');
                return run('POST /auth/refresh', () => api.post('/auth/refresh', { token }));
              }}
            >
              Refresh
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend>Employees</legend>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => run('GET /employees', () => api.get('/employees'))}>
              List
            </button>
            <button
              type="button"
              onClick={() =>
                run('POST /employees', () =>
                  api.post('/employees', { full_name: 'Jane Doe', employee_number: 'E-1001' })
                )
              }
            >
              Create
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend>Missions</legend>
          <label>
            Employee ID
            <input value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} />
          </label>
          <button
            type="button"
            onClick={() =>
              run('GET /missions', () =>
                api.get('/missions', {
                  params: { employeeId: Number(employeeId) || undefined }
                })
              )
            }
          >
            List
          </button>
        </fieldset>

        <fieldset>
          <legend>Reports</legend>
          <button
            type="button"
            onClick={() =>
              run('GET /reports', () =>
                api.get('/reports', { params: { employeeId: Number(employeeId) || undefined } })
              )
            }
          >
            List
          </button>
        </fieldset>
      </div>

      <pre
        style={{
          whiteSpace: 'pre-wrap',
          background: '#111',
          color: '#ddd',
          padding: 12,
          borderRadius: 8,
          minHeight: 400
        }}
      >
        {out}
      </pre>
    </div>
  );
}
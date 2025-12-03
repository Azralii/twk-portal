import { Link } from 'react-router-dom';

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>TWK React/Node</h1>
      <p>Use the links below to explore the API-backed UI.</p>
      <nav style={{ display: 'flex', gap: 12 }}>
        <Link to="/login">Login</Link>
        <Link to="/missions">Missions</Link>
        <Link to="/explorer">API Explorer</Link>
      </nav>
    </div>
  );
}
import { useQuery } from '@tanstack/react-query';
import { getMissions } from '../lib/domain';

export default function Missions() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['missions'],
    queryFn: () => getMissions()
  });

  if (isLoading) return <div style={{ padding: 24 }}>Loading missions…</div>;
  if (error) return <div style={{ padding: 24 }}>Error loading missions</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Missions</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Employee</th>
            <th>Address</th>
            <th>Service</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((m: any) => (
            <tr key={m.id}>
              <td>{new Date(m.date).toLocaleDateString()}</td>
              <td>{m.employee?.full_name}</td>
              <td>{m.address}</td>
              <td>{m.service?.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
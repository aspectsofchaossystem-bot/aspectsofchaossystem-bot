import { useState, useEffect } from 'react';

interface GenusStats {
  _id: string;
  count: number;
  family: string;
}

interface Props {
  token: string;
  onViewPlant: (id: string) => void;
}

export function Dashboard({ token, onViewPlant: _onViewPlant }: Props) {
  const [genera, setGenera] = useState<GenusStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants/genera`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setGenera(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalPlants = genera.reduce((sum, g) => sum + g.count, 0);

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{totalPlants}</span>
          <span className="stat-label">Total Plants</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{genera.length}</span>
          <span className="stat-label">Genera</span>
        </div>
      </div>

      <h3>Plants by Genus</h3>
      {loading ? (
        <p>Loading...</p>
      ) : genera.length === 0 ? (
        <p>No plants yet. Add your first plant!</p>
      ) : (
        <div className="genera-grid">
          {genera.map(g => (
            <div key={g._id} className="genus-card">
              <span className="genus-name">{g._id}</span>
              <span className="genus-family">{g.family}</span>
              <span className="genus-count">{g.count} plants</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

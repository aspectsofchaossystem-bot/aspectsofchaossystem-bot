import { useState, useEffect } from 'react';

interface Plant {
  _id: string;
  commonName: string;
  scientificName: string;
  genus: string;
  thumbnailUrl: string;
  quantity: number;
  careInfo: { difficulty: string };
}

interface GenusGroup {
  _id: string;
  plants: Plant[];
  count: number;
}

interface Props {
  token: string;
  onViewPlant: (id: string) => void;
}

export function PlantList({ token, onViewPlant }: Props) {
  const [groups, setGroups] = useState<GenusGroup[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedGenera, setExpandedGenera] = useState<Set<string>>(new Set());

  useEffect(() => { fetchPlants(); }, [search]);

  const fetchPlants = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ groupByGenus: 'true' });
      if (search) params.append('search', search);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setGroups(data);
      if (search) setExpandedGenera(new Set(data.map((g: GenusGroup) => g._id)));
    } catch (err) {
      console.error('Failed to fetch plants:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleGenus = (genus: string) => {
    setExpandedGenera(prev => {
      const next = new Set(prev);
      next.has(genus) ? next.delete(genus) : next.add(genus);
      return next;
    });
  };

  const totalPlants = groups.reduce((sum, g) => sum + g.count, 0);

  return (
    <div className="plant-list-container">
      <div className="list-header">
        <h2>Plant Inventory</h2>
        <span className="total-count">{totalPlants} plants in {groups.length} genera</span>
      </div>

      <div className="search-bar">
        <input type="text" placeholder="Search by name, genus, or species..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="loading">Loading plants...</div>
      ) : groups.length === 0 ? (
        <div className="empty-state"><p>No plants found. {search ? 'Try a different search.' : 'Add your first plant!'}</p></div>
      ) : (
        <div className="genus-list">
          {groups.map(group => (
            <div key={group._id} className="genus-group">
              <button className="genus-header" onClick={() => toggleGenus(group._id)}>
                <span className="genus-name">{group._id}</span>
                <span className="genus-count">{group.count} plants</span>
                <span className={`chevron ${expandedGenera.has(group._id) ? 'expanded' : ''}`}>▼</span>
              </button>
              {expandedGenera.has(group._id) && (
                <div className="plants-grid">
                  {group.plants.map(plant => (
                    <div key={plant._id} className="plant-card" onClick={() => onViewPlant(plant._id)}>
                      <img src={`${import.meta.env.VITE_API_URL}${plant.thumbnailUrl}`} alt={plant.commonName} />
                      <div className="plant-card-info">
                        <h4>{plant.commonName}</h4>
                        <p className="scientific">{plant.scientificName}</p>
                        <div className="plant-meta">
                          <span className="qty">Qty: {plant.quantity}</span>
                          <span className={`difficulty ${plant.careInfo.difficulty}`}>{plant.careInfo.difficulty}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

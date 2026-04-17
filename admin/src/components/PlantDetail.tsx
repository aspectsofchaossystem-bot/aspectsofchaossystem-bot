import { useState, useEffect } from 'react';

interface Plant {
  _id: string;
  commonName: string;
  scientificName: string;
  genus: string;
  species: string;
  family: string;
  imageUrl: string;
  summary: string;
  careInfo: {
    light: string;
    water: string;
    humidity: string;
    temperature: string;
    soil: string;
    fertilizer: string;
    toxicity: string;
    difficulty: string;
  };
  tags: string[];
  quantity: number;
  price?: number;
  notes?: string;
}

interface Props {
  token: string;
  plantId: string;
  onBack: () => void;
}

export function PlantDetail({ token, plantId, onBack }: Props) {
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => { fetchPlant(); }, [plantId]);

  const fetchPlant = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants/${plantId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setPlant(data);
      setQuantity(data.quantity);
      setNotes(data.notes || '');
    } catch (err) {
      console.error('Failed to fetch plant:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants/${plantId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity, notes })
      });
      setEditing(false);
      fetchPlant();
    } catch (err) {
      console.error('Failed to update plant:', err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this plant?')) return;
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants/${plantId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      onBack();
    } catch (err) {
      console.error('Failed to delete plant:', err);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!plant) return <div>Plant not found</div>;

  return (
    <div className="plant-detail">
      <button onClick={onBack} className="back-btn">← Back to list</button>
      
      <div className="detail-header">
        <img src={`${import.meta.env.VITE_API_URL}${plant.imageUrl}`} alt={plant.commonName} />
        <div className="detail-info">
          <h1>{plant.commonName}</h1>
          <p className="scientific">{plant.scientificName}</p>
          <p><strong>Genus:</strong> {plant.genus}</p>
          <p><strong>Family:</strong> {plant.family}</p>
          <p className="summary">{plant.summary}</p>
          <div className="tags">{plant.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>
        </div>
      </div>

      <div className="care-section">
        <h2>Care Information</h2>
        <div className="care-details">
          <div><strong>Light:</strong> {plant.careInfo.light}</div>
          <div><strong>Water:</strong> {plant.careInfo.water}</div>
          <div><strong>Humidity:</strong> {plant.careInfo.humidity}</div>
          <div><strong>Temperature:</strong> {plant.careInfo.temperature}</div>
          <div><strong>Soil:</strong> {plant.careInfo.soil}</div>
          <div><strong>Fertilizer:</strong> {plant.careInfo.fertilizer}</div>
          <div><strong>Toxicity:</strong> {plant.careInfo.toxicity}</div>
          <div><strong>Difficulty:</strong> <span className={`difficulty ${plant.careInfo.difficulty}`}>{plant.careInfo.difficulty}</span></div>
        </div>
      </div>

      <div className="inventory-section">
        <h2>Inventory</h2>
        {editing ? (
          <div className="edit-form">
            <div className="form-group">
              <label>Quantity:</label>
              <input type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} min="1" />
            </div>
            <div className="form-group">
              <label>Notes:</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
            </div>
            <div className="button-row">
              <button onClick={handleSave} className="save-btn">Save</button>
              <button onClick={() => setEditing(false)} className="cancel-btn">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="inventory-info">
            <p><strong>Quantity:</strong> {plant.quantity}</p>
            {plant.price && <p><strong>Price:</strong> ${plant.price}</p>}
            {plant.notes && <p><strong>Notes:</strong> {plant.notes}</p>}
            <div className="button-row">
              <button onClick={() => setEditing(true)} className="edit-btn">Edit</button>
              <button onClick={handleDelete} className="delete-btn">Delete Plant</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

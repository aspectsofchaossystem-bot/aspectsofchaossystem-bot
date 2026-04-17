import { useState, useRef } from 'react';

interface PlantResult {
  commonName: string;
  scientificName: string;
  genus: string;
  family: string;
  summary: string;
  thumbnailUrl: string;
  careInfo: { light: string; water: string; humidity: string; difficulty: string };
  tags: string[];
}

interface Props {
  token: string;
  onSuccess: () => void;
}

export function PlantForm({ token, onSuccess }: Props) {
  const [plantName, setPlantName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PlantResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plantName || !image) {
      setError('Plant name and image are required');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('plantName', plantName);
    formData.append('image', image);
    formData.append('quantity', quantity.toString());
    if (price) formData.append('price', price);
    if (notes) formData.append('notes', notes);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/plants`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) throw new Error('Failed to add plant');

      const data = await res.json();
      setResult(data);
      setPlantName('');
      setQuantity(1);
      setPrice('');
      setNotes('');
      setImage(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="plant-form-container">
      <h2>Add New Plant</h2>
      
      <form onSubmit={handleSubmit} className="plant-form">
        <div className="form-group">
          <label htmlFor="plantName">Plant Name *</label>
          <input type="text" id="plantName" value={plantName} onChange={(e) => setPlantName(e.target.value)} placeholder="e.g., Monstera deliciosa" required />
          <small>Enter common name, scientific name, or cultivar</small>
        </div>

        <div className="form-group">
          <label htmlFor="image">Plant Photo *</label>
          <input type="file" id="image" ref={fileInputRef} accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} required />
          {preview && <div className="image-preview"><img src={preview} alt="Preview" /></div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input type="number" id="quantity" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} min="1" />
          </div>
          <div className="form-group">
            <label htmlFor="price">Price ($)</label>
            <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} step="0.01" min="0" placeholder="Optional" />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any additional notes..." rows={3} />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? <><span className="spinner"></span>Analyzing with AI...</> : 'Add Plant'}
        </button>
      </form>

      {result && (
        <div className="result-card">
          <h3>✓ Plant Added Successfully</h3>
          <div className="result-content">
            <img src={`${import.meta.env.VITE_API_URL}${result.thumbnailUrl}`} alt={result.commonName} />
            <div className="result-info">
              <h4>{result.commonName}</h4>
              <p className="scientific-name">{result.scientificName}</p>
              <p><strong>Genus:</strong> {result.genus}</p>
              <p><strong>Family:</strong> {result.family}</p>
              <p className="summary">{result.summary}</p>
              <div className="care-grid">
                <div><strong>Light:</strong> {result.careInfo.light}</div>
                <div><strong>Water:</strong> {result.careInfo.water}</div>
                <div><strong>Humidity:</strong> {result.careInfo.humidity}</div>
                <div><strong>Difficulty:</strong> {result.careInfo.difficulty}</div>
              </div>
              <div className="tags">{result.tags.map((tag: string) => <span key={tag} className="tag">{tag}</span>)}</div>
            </div>
          </div>
          <button onClick={onSuccess} className="view-all-btn">View All Plants</button>
        </div>
      )}
    </div>
  );
}

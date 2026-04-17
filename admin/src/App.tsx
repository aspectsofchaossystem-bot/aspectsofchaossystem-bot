import { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { PlantForm } from './components/PlantForm';
import { PlantList } from './components/PlantList';
import { PlantDetail } from './components/PlantDetail';
import './styles/admin.css';

type View = 'dashboard' | 'add' | 'list' | 'detail';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'));
  const [view, setView] = useState<View>('dashboard');
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);

  const handleLogin = (newToken: string) => {
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
  };

  const viewPlant = (id: string) => {
    setSelectedPlantId(id);
    setView('detail');
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <h1>🌿 Plant Inventory</h1>
        <div className="nav-links">
          <button onClick={() => setView('dashboard')} className={view === 'dashboard' ? 'active' : ''}>Dashboard</button>
          <button onClick={() => setView('add')} className={view === 'add' ? 'active' : ''}>Add Plant</button>
          <button onClick={() => setView('list')} className={view === 'list' ? 'active' : ''}>All Plants</button>
          <button onClick={handleLogout} className="logout">Logout</button>
        </div>
      </nav>
      <main className="admin-main">
        {view === 'dashboard' && <Dashboard token={token} onViewPlant={viewPlant} />}
        {view === 'add' && <PlantForm token={token} onSuccess={() => setView('list')} />}
        {view === 'list' && <PlantList token={token} onViewPlant={viewPlant} />}
        {view === 'detail' && selectedPlantId && <PlantDetail token={token} plantId={selectedPlantId} onBack={() => setView('list')} />}
      </main>
    </div>
  );
}

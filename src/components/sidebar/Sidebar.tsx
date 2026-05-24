import { useAdbStatus } from '../../hooks/useAdbStatus';
import './Sidebar.css';

interface SidebarProps {
  onSelectBrand: (brand: string | null) => void;
  activeBrand: string | null;
}

export function Sidebar({ onSelectBrand, activeBrand }: SidebarProps) {
  const { isConnected, loading, vin } = useAdbStatus();

  return (
    <aside className="sidebar">
      <div className="logo-section">
        <img src="favicon.ico" alt="Dil Auto" className="logo-image" />
        <h1>Dil Auto</h1>
        <span className="subtitle">Car Engineering</span>
      </div>

      <nav className="menu-section">
        <div className="menu-section-title">Русификация</div>
        
        <div className="submenu">
          <button 
            className={`submenu-btn ${activeBrand === 'changan_2026' ? 'active' : ''}`}
            onClick={() => onSelectBrand('changan_2026')}
          >
            Changan 2026
          </button>
          
          {/* Сюда в будущем сможешь просто докидывать новые модели списком */}
        </div>
      </nav>

      <div className="status-section">
        <div className="vin-line">
          {loading ? 'Проверка...' : vin ? `VIN: ${vin}` : 'Поиск устройства...'}
        </div>
        <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot"></span>
          <span className="status-text">
            {isConnected ? 'Машина подключена' : 'Устройство не найдено'}
          </span>
        </div>
      </div>
    </aside>
  );
}
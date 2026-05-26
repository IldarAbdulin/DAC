import { useEffect, useState, useRef } from 'react';
import { ChanganView } from './views/changan/ChanganView';
import { useAdbStatus } from './hooks/useAdbStatus';
import ConnectionAnimation from './components/ConnectionAnimation';
import brandLogo from '../assets/icon.ico'
import './index.css';
import './App.css';

export default function App() {
  const { isConnected, loading, vin, refresh } = useAdbStatus();
  const [configFolder, setConfigFolder] = useState<string | null>(null);
  const [isActivated, setIsActivated] = useState<boolean>(() => {
    return typeof window !== 'undefined' && window.localStorage.getItem('dil-auto-activation') === 'true';
  });

  const [playConnectAnim, setPlayConnectAnim] = useState(false);
  const prevConnectedRef = useRef<boolean>(isConnected);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isConnected && !loading) {
        refresh();
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [isConnected, loading, refresh]);

  // 2. Получение папки конфигурации
  useEffect(() => {
    const loadConfigFolder = async () => {
      type ElectronApi = { getSoftFolder?: () => Promise<string | null> };
      const api = (window as unknown as { api?: ElectronApi; electronAPI?: ElectronApi }).api
        || (window as unknown as { api?: ElectronApi; electronAPI?: ElectronApi }).electronAPI;

      if (api?.getSoftFolder) {
        const folder = await api.getSoftFolder().catch(() => null);
        setConfigFolder(folder);
      }
    };
    loadConfigFolder();
  }, [isConnected]);

  // 3. Отслеживание триггера на анимацию успешного подключения
  useEffect(() => {
    if (isConnected && !prevConnectedRef.current) {
      setPlayConnectAnim(true);
      const t = setTimeout(() => setPlayConnectAnim(false), 2000);
      return () => clearTimeout(t);
    }
    prevConnectedRef.current = isConnected;
  }, [isConnected]);

  const handleRefresh = async () => {
    await refresh();
  };

  const handleActivate = () => {
    window.localStorage.setItem('dil-auto-activation', 'true');
    setIsActivated(true);
  };

  // ЭКРАН 1: Ожидание подключения автомобиля
  if (!isConnected && !playConnectAnim) {
    return (
      <div className="bg-main-shell screen-center">
        <div className="waiting-container">
          <div className="usb-icon-circle">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22v-4M12 14V6M12 6l-3 3M12 6l3 3M8 14l-2-2M16 14l2-2" />
              <circle cx="12" cy="4" r="1" fill="#3b82f6" />
              <circle cx="6" cy="12" r="1" fill="#3b82f6" />
              <circle cx="18" cy="12" r="1" fill="#3b82f6" />
            </svg>
          </div>
          <h1 className="waiting-title">Ожидание подключения</h1>
          <p className="waiting-subtitle">Подключите автомобиль через ADB...</p>
          <div className="pulse-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    );
  }

  // ЭКРАН 2: Красивое окно успешного коннекта (Молния)
  if (playConnectAnim) {
    return <ConnectionAnimation />;
  }

  // ЭКРАН 3: Основной интерфейс приложения (Pixel Perfect)
  return (
    <div className="bg-main-shell app-container">
      {/* Шапка */}
      <header className="app-top-bar">
        <div className="brand-info">
          <div className="brand-logo-ui">
            <img src={brandLogo} alt="Dil Auto" className="brand-logo-img" />
          </div>
          <div>
            <h2 className="brand-name">Dil Auto</h2>
            <p className="brand-tagline">Профессиональная русификация</p>
          </div>
        </div>

        <button className="btn-refresh-ui" onClick={handleRefresh} disabled={loading}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '8px' }}>
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
          </svg>
          Обновить
        </button>
      </header>

      <ChanganView
        isEnabled={isConnected && isActivated}
        isConnected={isConnected}
        isActivated={isActivated}
        vin={vin || 'LNBCSB3E7JZ123456'} 
        configFolder={configFolder || 'D:\\ПРОШИВКИ\\CHANGAN 2026\\soft'}
        onRequireActivation={handleActivate}
      />
    </div>
  );
}
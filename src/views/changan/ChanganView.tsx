import { useState } from 'react';
import * as scripts from '../../utils/adbScripts';
import { LoadingWave } from '../../components/LoadingWave';
import './ChanganView.css';

export function ChanganView() {
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const handleAction = async (actionFn: (onLog: (m: string) => void) => Promise<void>) => {
    setIsRunning(true);
    try {
      await actionFn(() => { return; }); 
    } catch (err: any) {
      // Ошибки обрабатываются под капотом, интерфейс не падает
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <h2>Changan 2026</h2>
        <p>Пакет модификации софта мультимедиа систем</p>
      </div>

      <div className="actions-grid">
        <button 
          disabled={isRunning} 
          onClick={() => handleAction(scripts.runLocalization)}
          className={`action-card ${isRunning ? 'disabled-style' : ''}`}
        >
          Русификация + APK
        </button>
        <button 
          disabled={isRunning} 
          onClick={() => handleAction(scripts.runClusterHmi)}
          className={`action-card ${isRunning ? 'disabled-style' : ''}`}
        >
          Русификация приборной панели
        </button>
        <button 
          disabled={isRunning} 
          onClick={() => handleAction(scripts.runVoiceInstallation)}
          className={`action-card ${isRunning ? 'disabled-style' : ''}`}
        >
          Установить голосовое управление
        </button>
        <button 
          disabled={isRunning} 
          onClick={() => handleAction(scripts.removeChineseApps)}
          className={`action-card ${isRunning ? 'disabled-style' : ''}`}
        >
          Удалить китайские приложения
        </button>
        <button 
          disabled={isRunning} 
          onClick={() => handleAction(scripts.rebootCar)}
          className={`action-card ${isRunning ? 'disabled-style' : ''}`}
        >
          Перезагрузить ГУ
        </button>
      </div>

      <div className="loading-wave-section">
        <LoadingWave isActive={isRunning} />
      </div>
    </div>
  );
}
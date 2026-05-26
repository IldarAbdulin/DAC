import { useState } from 'react';
import * as scripts from '../../utils/adbScripts';
import './ChanganView.css';

interface ChanganViewProps {
  isEnabled: boolean;
  isConnected: boolean;
  isActivated: boolean;
  vin: string;
  configFolder: string;
  onRequireActivation: () => void;
}

export function ChanganView({ isEnabled, isConnected, isActivated, vin, configFolder, onRequireActivation }: ChanganViewProps) {
  const [isOperationRunning, setIsOperationRunning] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  const handleAction = async (name: string, actionFn: (onLog: (msg: string) => void) => Promise<void>) => {
    setOperationError(null);
    setIsOperationRunning(true);

    try {
      await actionFn(() => undefined);
    } catch (err: unknown) {
      setOperationError('Операция не удалась. Произошла ошибка.');
      console.error('Action failed:', err);
    } finally {
      setIsOperationRunning(false);
    }
  };

  return (
    <div className="changan-layout">
      {/* Верхние информационные карточки */}
      <section className="top-cards-grid">
        {/* Карточка Статуса подключения */}
        <div className="ui-card status-card-main">
          <div className="card-header-icon-row">
            <span className="card-dot-indicator active"></span>
            <span className="card-sub-label">Статус подключения</span>
          </div>
          <h3 className="card-main-title">{isConnected ? 'Подключено' : 'Отключено'}</h3>
          
          <div className="card-meta-table">
            <div className="meta-item">
              <span className="meta-label">VIN-код</span>
              <span className="meta-val text-truncate">{vin}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Протокол</span>
              <span className="meta-val">ADB v1.0.41</span>
            </div>
          </div>
        </div>

        {/* Карточка Статуса Активации */}
        <div className="ui-card activation-card-main">
          <div className="card-header-icon-row">
            <span className="card-dot-indicator active"></span>
            <span className="card-sub-label">Статус активации</span>
          </div>
          <h3 className="card-main-title text-green" onClick={onRequireActivation} style={{cursor: 'pointer'}}>
            {isActivated ? 'Активировано' : 'Нажмите для активации'}
          </h3>
        </div>
      </section>

      {/* Карточка О Нас */}
      <div className="ui-card info-banner-card">
        <div className="info-icon-badge">
          <span>i</span>
        </div>
        <div className="info-banner-text">
          <h4>О нас</h4>
          <p>Информация о компании и контакты</p>
        </div>
        <div className="arrow-right-icon">❯</div>
      </div>

      {/* Блок доступных функций */}
      <div className="functions-section-title">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{marginRight: '6px'}}>
          <polygon points="12 2 2 7 12 12 22 7 12 2"/>
          <polyline points="2 17 12 22 22 17"/>
          <polyline points="2 12 12 17 22 12"/>
        </svg>
        Доступные функции
      </div>

      {/* Сетка кнопок управления */}
      <section className="functions-grid">
        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Русификация авто', scripts.runLocalization)}>
          {/* Иероглиф локализации */}
          <div className="tile-icon text-main-style">文</div>
          <span className="tile-text">Русификация авто</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Открытие настроек авто', scripts.openCarSettings)}>
          {/* Шестеренка */}
          <div className="tile-icon text-main-style">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </div>
          <span className="tile-text">Открытие настроек авто</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Перезагрузка авто', scripts.rebootCar)}>
          {/* Кнопка питания (Красная) */}
          <div className="tile-icon text-red">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
              <line x1="12" y1="2" x2="12" y2="12"></line>
            </svg>
          </div>
          <span className="tile-text">Перезагрузка авто</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Русификация приборной панели', scripts.runClusterHmi)}>
          {/* ЧЕТКИЙ АВТОМОБИЛЬНЫЙ СПИДОМЕТР */}
          <div className="tile-icon text-main-style">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 0 1 15-6.7L12 12"></path>
              <path d="M21 12a9 9 0 0 1-3 6.7"></path>
              <path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0"></path>
              <path d="M6 18h12"></path>
            </svg>
          </div>
          <span className="tile-text">Русификация приборной панели</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Патч магазина приложений', scripts.patchAppStore)}>
          {/* РУСТОР / ПАТЧ МАГАЗИНА */}
          <div className="tile-icon text-main-style">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9h16" />
              <path d="M5 9l2-3h10l2 3" />
              <path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9" />
              <path d="M8 13h8" />
              <path d="M12 13v4" />
            </svg>
          </div>
          <span className="tile-text">Патч магазина приложений</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Установка приложений', scripts.installSoftApks)}>
          {/* СМАРТФОН + ЗАГРУЗКА */}
          <div className="tile-icon text-main-style">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="7" y="4" width="10" height="16" rx="2" />
              <path d="M12 8v6" />
              <path d="M9.5 12.5l2.5 2.5 2.5-2.5" />
              <path d="M8 20h8" />
            </svg>
          </div>
          <span className="tile-text">Установка приложений</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Удаление китайских приложений', scripts.removeChineseApps)}>
          {/* Корзина (Красная) */}
          <div className="tile-icon text-red">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </div>
          <span className="tile-text">Удалить китайские приложения</span>
        </button>

        <button className="function-tile" disabled={!isEnabled} onClick={() => handleAction('Установка голосового управления', scripts.runVoiceInstallation)}>
          {/* ЧЕТКИЙ СТУДИЙНЫЙ МИКРОФОН */}
          <div className="tile-icon text-main-style">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="23"></line>
              <line x1="8" y1="23" x2="16" y2="23"></line>
            </svg>
          </div>
          <span className="tile-text">Установка голосового управления</span>
        </button>
      </section>

      <div className="operation-status-holder">
        {isOperationRunning && (
          <div className="operation-loader-bar">
            <div className="operation-loader-fill" />
          </div>
        )}

        {!isOperationRunning && operationError && (
          <div className="operation-error-note">{operationError}</div>
        )}
      </div>
    </div>
  );
}
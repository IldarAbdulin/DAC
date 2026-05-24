import './LoadingWave.css';

interface LoadingWaveProps {
  isActive?: boolean;
}

export function LoadingWave({ isActive = false }: LoadingWaveProps) {
  return (
    <div className={`loading-wave-container ${isActive ? 'active' : 'idle'}`}>
      <svg
        className="wave-svg"
        viewBox="0 0 1000 300"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Синий градиент */}
          <linearGradient id="blueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
          </linearGradient>
          
          {/* Красный градиент */}
          <linearGradient id="redGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#dc2626" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Волны */}
        <path className="wave wave-1" d="M0,100 Q250,50 500,100 T1000,100 L1000,300 L0,300 Z" />
        <path className="wave wave-2" d="M0,130 Q250,80 500,130 T1000,130 L1000,300 L0,300 Z" />
        <path className="wave wave-3" d="M0,110 Q250,60 500,110 T1000,110 L1000,300 L0,300 Z" />
      </svg>
      
      <div className="wave-text">
        {isActive ? 'Выполняется...' : 'Готово'}
      </div>
    </div>
  );
}

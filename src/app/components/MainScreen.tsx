import { useState, type ComponentType, type CSSProperties } from 'react';
import {
  RefreshCw,
  Settings,
  Languages,
  Power,
  Gauge,
  ShoppingBag,
  Download,
  Trash2,
  Mic,
  FolderOpen,
  Info,
  CheckCircle,
  Wifi,
  WifiOff,
  Sparkles,
  Car,
} from 'lucide-react';
import DilAutoLogo from '../../../assets/logo.png';
import { LoadingWave } from '../../components/LoadingWave';
import {
  runLocalization,
  openCarSettings,
  rebootCar,
  runInstallApps,
  removeChineseApps,
  runVoiceInstallation,
} from '../../utils/adbScripts';

interface MainScreenProps {
  vin: string | null;
  adbVersion: string | null;
  isConnected: boolean;
  onRefresh: () => void;
}

type FeatureId =
  | 'localization'
  | 'settings'
  | 'reboot'
  | 'cluster'
  | 'appStore'
  | 'installApps'
  | 'removeChinese'
  | 'voice';

interface FeatureConfig {
  id: FeatureId;
  icon: ComponentType<{ className?: string }>;
  label: string;
  color: 'primary' | 'destructive';
  gradient?: boolean;
  disabled?: boolean;
  run: (onLog: (msg: string) => void) => Promise<void>;
}

const runClusterLazy = async (onLog: (msg: string) => void) => {
  const { runClusterHmi } = await import('../../utils/clusterAction');
  await runClusterHmi(onLog);
};

export function MainScreen({ vin, adbVersion, isConnected, onRefresh }: MainScreenProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const features: FeatureConfig[] = [
    {
      id: 'localization',
      icon: Languages,
      label: 'Русификация авто',
      color: 'primary',
      gradient: true,
      run: runLocalization,
    },
    {
      id: 'settings',
      icon: Settings,
      label: 'Открытие настроек авто',
      color: 'primary',
      run: openCarSettings,
    },
    {
      id: 'reboot',
      icon: Power,
      label: 'Перезагрузка авто',
      color: 'destructive',
      run: rebootCar,
    },
    {
      id: 'cluster',
      icon: Gauge,
      label: 'Русификация приборной панели',
      color: 'primary',
      run: runClusterLazy,
    },
    {
      id: 'appStore',
      icon: ShoppingBag,
      label: 'Патч магазина приложений',
      color: 'primary',
      disabled: true,
      run: async (onLog) => onLog('Функция в разработке'),
    },
    {
      id: 'installApps',
      icon: Download,
      label: 'Установка приложений',
      color: 'primary',
      run: runInstallApps,
    },
    {
      id: 'removeChinese',
      icon: Trash2,
      label: 'Удалить китайские приложения',
      color: 'destructive',
      run: removeChineseApps,
    },
    {
      id: 'voice',
      icon: Mic,
      label: 'Установка голосового управления',
      color: 'primary',
      gradient: true,
      run: runVoiceInstallation,
    },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    onRefresh();
    window.setTimeout(() => setIsRefreshing(false), 1000);
  };

  const runAction = async (action: (onLog: (msg: string) => void) => Promise<void>) => {
    if (isRunning || !isConnected) return;
    setIsRunning(true);
    try {
      await action(() => undefined);
    } catch {
      // ошибки обрабатываются в adbScripts
    } finally {
      setIsRunning(false);
    }
  };

  const handleOpenConfig = async () => {
    const api = window.api || window.electronAPI;
    if (!api) return;
    await api.openSoftFolder();
  };

  const connectionLabel = isConnected ? 'Подключено' : 'Не подключено';
  const vinLabel = vin ?? '—';
  const protocolLabel = adbVersion ? `ADB v${adbVersion}` : 'ADB';

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {isRunning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <LoadingWave isActive />
        </div>
      )}

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl dac-animate-blob-a" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl dac-animate-blob-b" />
      </div>

      <div className="relative z-10 p-6 h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 dac-animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="bg-grey from-primary to-blue-600 p-3 rounded-xl transition-transform hover:scale-105 hover:rotate-1">
                  <img src={DilAutoLogo} alt="Dil Auto Logo" className="w-12 h-12 text-white rounded-xl" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Console
                  </h1>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRunning}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-blue-600 rounded-xl text-white shadow-lg shadow-primary/20 disabled:opacity-50 transition-transform hover:scale-105 active:scale-95"
              >
                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Обновить</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div
                className="lg:col-span-2 bg-gradient-to-br from-card to-card/50 backdrop-blur-xl border border-primary/20 rounded-2xl p-6 relative overflow-hidden dac-animate-fade-in-left"
                style={{ animationDelay: '0.1s' }}
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-4">
                    {isConnected ? (
                      <Wifi className="w-5 h-5 text-green-500" />
                    ) : (
                      <WifiOff className="w-5 h-5 text-destructive" />
                    )}
                    <span className="text-sm text-muted-foreground">Статус подключения</span>
                  </div>
                  <h2
                    className={`text-3xl font-bold mb-6 ${
                      isConnected ? 'text-green-500' : 'text-destructive'
                    }`}
                  >
                    {connectionLabel}
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-background/50 rounded-xl p-4 border border-primary/10">
                      <p className="text-xs text-muted-foreground mb-1">VIN / серийный номер</p>
                      <p className="text-sm font-mono text-foreground break-all">{vinLabel}</p>
                    </div>
                    <div className="bg-background/50 rounded-xl p-4 border border-primary/10">
                      <p className="text-xs text-muted-foreground mb-1">Протокол</p>
                      <p className="text-sm font-semibold text-foreground">{protocolLabel}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="bg-gradient-to-br from-card to-card/50 backdrop-blur-xl border border-primary/20 rounded-2xl p-6 relative overflow-hidden dac-animate-fade-in-right"
                style={{ animationDelay: '0.2s' }}
              >
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
                <div className="relative h-full flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-muted-foreground">Changan 2026</span>
                  </div>
                  <h2 className="text-2xl font-bold mb-2 text-green-500">Готово к работе</h2>
                  <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="w-4 h-4" />
                    <span>Все функции доступны</span>
                  </div>
                </div>
              </div>

              <div
                className="lg:col-span-3 bg-gradient-to-r from-primary/10 to-blue-600/10 backdrop-blur-xl border border-primary/30 rounded-2xl p-6 dac-animate-fade-in-down"
                style={{ animationDelay: '0.15s' }}
              >
                <div className="flex items-center gap-4">
                  <div className="bg-primary/20 p-3 rounded-xl">
                    <Info className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Changan 2026</h3>
                    <p className="text-sm text-muted-foreground">
                      Пакет модификации софта мультимедиа систем
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="dac-animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Доступные функции
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
              {features.map((feature, index) => (
                <FeatureButton
                  key={feature.id}
                  icon={feature.icon}
                  label={feature.label}
                  color={feature.color}
                  gradient={feature.gradient}
                  // disabled={feature.disabled || isRunning || !isConnected}
                  disabled={false}
                  delay={index * 0.05}
                  onClick={() => runAction(feature.run)}
                />
              ))}
            </div>

            <div className="dac-animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
              <button
                type="button"
                onClick={handleOpenConfig}
                disabled={isRunning}
                className="flex items-center gap-3 px-6 py-4 bg-card/50 backdrop-blur-xl border border-primary/20 rounded-xl hover:border-primary/40 hover:bg-card transition-all w-full md:w-auto group disabled:opacity-50"
              >
                <FolderOpen className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <div className="text-left">
                  <p className="font-medium text-foreground">Открыть конфигурацию</p>
                  <p className="text-xs text-muted-foreground">Папка soft с APK и ресурсами</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeatureButtonProps {
  icon: ComponentType<{ className?: string }>;
  label: string;
  color: 'primary' | 'destructive';
  gradient?: boolean;
  delay: number;
  disabled?: boolean;
  onClick: () => void;
}

function FeatureButton({
  icon: Icon,
  label,
  color,
  gradient,
  delay,
  disabled,
  onClick,
}: FeatureButtonProps) {
  const style: CSSProperties = { animationDelay: `${delay}s` };

  return (
    <button
      type="button"
      style={style}
      onClick={onClick}
      disabled={disabled}
      className={`relative flex flex-col items-center gap-4 p-6 rounded-xl transition-all overflow-hidden group dac-animate-fade-in-up disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:scale-105 enabled:hover:-translate-y-1 enabled:active:scale-95 ${
        gradient
          ? 'bg-gradient-to-br from-primary to-blue-600 text-white shadow-lg shadow-primary/20'
          : color === 'destructive'
          ? 'bg-card/50 backdrop-blur-xl border border-destructive/30 hover:border-destructive/50 hover:bg-destructive/5'
          : 'bg-card/50 backdrop-blur-xl border border-primary/20 hover:border-primary/40 hover:bg-primary/5'
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <Icon
        className={`relative z-10 w-8 h-8 transition-transform group-hover:rotate-3 ${
          gradient ? 'text-white' : color === 'destructive' ? 'text-destructive' : 'text-primary'
        }`}
      />
      <span
        className={`text-sm font-medium text-center relative z-10 ${
          gradient ? 'text-white' : 'text-foreground'
        }`}
      >
        {label}
      </span>
      {gradient && (
        <div className="absolute top-0 right-0 w-20 h-20 bg-white/20 rounded-full blur-2xl dac-animate-glow-pulse" />
      )}
    </button>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ConnectionScreen } from './components/ConnectionScreen';
import { ConnectionAnimation } from './components/ConnectionAnimation';
import { MainScreen } from './components/MainScreen';
import { useAdbStatus } from '../hooks/useAdbStatus';

type AppState = 'waiting' | 'connecting' | 'connected';

export default function App() {
  const { isConnected, loading, vin, adbVersion, refresh } = useAdbStatus();
  const [appState, setAppState] = useState<AppState>('waiting');
  const wasConnectedRef = useRef(false);

  useEffect(() => {
    if (loading) return;

    if (isConnected && !wasConnectedRef.current) {
      setAppState('connecting');
    } else if (!isConnected) {
      setAppState('waiting');
    }

    wasConnectedRef.current = isConnected;
  }, [isConnected, loading]);

  const handleAnimationComplete = () => {
    if (isConnected) {
      setAppState('connected');
    }
  };

  if (loading && appState === 'waiting') {
    return (
      <div className="size-full overflow-hidden">
        <ConnectionScreen checking />
      </div>
    );
  }

  return (
    <div className="size-full overflow-hidden">
      {appState === 'waiting' && <ConnectionScreen />}
      {appState === 'connecting' && (
        <ConnectionAnimation onComplete={handleAnimationComplete} />
      )}
      {appState === 'connected' && (
        <MainScreen
          vin={vin}
          adbVersion={adbVersion}
          isConnected={isConnected}
          onRefresh={refresh}
        />
      )}
    </div>
  );
}

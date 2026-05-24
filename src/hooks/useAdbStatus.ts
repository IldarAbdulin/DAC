import { useState, useEffect } from 'react';

export function useAdbStatus() {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [vin, setVin] = useState<string | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const api = (window as any).api || (window as any).electronAPI;
        const result = await api.checkAdbStatus();
        setIsConnected(!!result.success);
        setVin(result.deviceSerial || null);
      } catch (err) {
        setIsConnected(false);
      } finally {
        setLoading(false);
      }
    };
    checkStatus();

    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  return { isConnected, loading, vin };
}
import { useState, useEffect, useCallback, useRef } from 'react';

export function useAdbStatus() {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [vin, setVin] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('Инициализация...');

  const intervalRef = useRef<number | null>(null);

  const checkStatus = useCallback(async (force = false) => {
    // If already connected and not forced, skip extra checks
    if (isConnected && !force) {
      return { success: true } as any;
    }

    if (!isConnected) {
      setLoading(true);
      // Avoid noisy changes: only set this if it's not already shown
      setStatusMessage((prev) => (prev === 'Проверка ADB...' ? prev : 'Проверка ADB...'));
    }

    try {
      const api = (window as any).api || (window as any).electronAPI;
      const result = await api.checkAdbStatus();
      const success = !!result.success;

      if (success) {
        setIsConnected(true);
        setVin(result.deviceSerial || null);
        setStatusMessage('Автомобиль найден');

        // Stop polling once connected
        if (intervalRef.current) {
          window.clearInterval(intervalRef.current as unknown as number);
          intervalRef.current = null;
        }
      } else {
        setIsConnected(false);
        const newMsg = result.message || 'Устройства не подключены к ПК';
        setStatusMessage((prev) => (prev === newMsg ? prev : newMsg));
      }

      return result;
    } catch (err: any) {
      setIsConnected(false);
      setStatusMessage((prev) => (prev === 'Ошибка связи с ADB' ? prev : 'Ошибка связи с ADB'));
      return { success: false } as any;
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return;
    // poll every 3s until connected
    intervalRef.current = window.setInterval(() => checkStatus(false) as unknown as number, 3000) as unknown as number;
  }, [checkStatus]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current as unknown as number);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      const res = await checkStatus(true);
      if (!res?.success) startPolling();
    })();

    return () => stopPolling();
  }, []);

  const refresh = useCallback(async () => {
    stopPolling();
    // Force a fresh check and resume polling if not connected
    const res = await checkStatus(true);
    if (!res?.success) startPolling();
  }, [checkStatus, startPolling, stopPolling]);

  return { isConnected, loading, vin, statusMessage, refresh };
}
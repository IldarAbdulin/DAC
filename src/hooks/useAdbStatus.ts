import { useState, useEffect, useCallback, useRef } from 'react';

const getApi = () => window.api || window.electronAPI;
const POLL_CONNECTED_MS = 5000;
const POLL_DISCONNECTED_MS = 2000;

export function useAdbStatus() {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [vin, setVin] = useState<string | null>(null);
  const [adbVersion, setAdbVersion] = useState<string | null>(null);
  const connectedRef = useRef(false);

  const checkStatus = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const api = getApi();
      if (!api) {
        setIsConnected(false);
        setVin(null);
        setAdbVersion(null);
        connectedRef.current = false;
        return;
      }
      const result = await api.checkAdbStatus();
      const connected = !!result.success;
      setIsConnected(connected);
      setVin(result.deviceSerial || null);
      setAdbVersion(result.adbVersion ?? null);
      connectedRef.current = connected;
    } catch {
      setIsConnected(false);
      setVin(null);
      setAdbVersion(null);
      connectedRef.current = false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    let cancelled = false;

    const tick = async () => {
      await checkStatus();
      if (cancelled) return;
      timer = window.setTimeout(
        tick,
        connectedRef.current ? POLL_CONNECTED_MS : POLL_DISCONNECTED_MS,
      );
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [checkStatus]);

  const refresh = useCallback(() => checkStatus(true), [checkStatus]);

  return { isConnected, loading, vin, adbVersion, refresh };
}

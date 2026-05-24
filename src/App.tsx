import { useState } from 'react';
import { Sidebar } from './components/sidebar/Sidebar';
import { ChanganView } from './views/changan/ChanganView';

export default function App() {
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh' }}>
      <Sidebar 
        onSelectBrand={setSelectedBrand} 
        activeBrand={selectedBrand} 
      />

      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedBrand === 'changan_2026' ? (
          <ChanganView />
        ) : (
          <div style={{
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            flexGrow: 1,
            color: 'var(--text-muted)'
          }}>
            Выберите марку и модель автомобиля для начала работы.
          </div>
        )}
      </main>
    </div>
  );
}
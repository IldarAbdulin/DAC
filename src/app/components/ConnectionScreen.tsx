import { Usb } from 'lucide-react';

interface ConnectionScreenProps {
  checking?: boolean;
}

export function ConnectionScreen({ checking = false }: ConnectionScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-8 dac-animate-scale-in">
        <div className="relative dac-animate-pulse-ring">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          <div className="relative bg-card border border-primary/30 rounded-full p-12">
            <Usb className="w-24 h-24 text-primary" />
          </div>
        </div>

        <div className="text-center space-y-3">
          <h1 className="text-3xl font-semibold text-foreground">
            {checking ? 'Проверка ADB...' : 'Ожидание подключения'}
          </h1>
          <p className="text-muted-foreground text-lg">
            {checking
              ? 'Инициализация связи с устройством...'
              : 'Подключите автомобиль через ADB...'}
          </p>
        </div>

        <div className="flex gap-2 mt-4 dac-animate-fade-in" style={{ animationDelay: '0.5s' }}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-3 h-3 bg-primary rounded-full dac-animate-dot-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

import { AtSign, Send, Usb } from 'lucide-react';

interface ConnectionScreenProps {
  checking?: boolean;
}

const contacts = [
  {
    label: 'Instagram',
    handle: '@dil_auto',
    href: 'https://instagram.com/dil_auto',
    icon: AtSign,
  },
  {
    label: 'Telegram',
    handle: '@emir1cky',
    href: 'https://t.me/emir1cky',
    icon: Send,
  },
] as const;

export function ConnectionScreen({ checking = false }: ConnectionScreenProps) {
  return (
    <div className="flex flex-col items-center justify-between h-full min-h-full bg-background px-6 py-10 overflow-y-auto">
      <div className="flex flex-col items-center gap-8 flex-1 justify-center w-full max-w-md">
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

      <div
        className="w-full max-w-md dac-animate-fade-in-up mt-8"
        style={{ animationDelay: '0.7s' }}
      >
        <p className="text-center text-sm text-muted-foreground mb-4">Связаться с нами</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {contacts.map(({ label, handle, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 bg-card/50 border border-primary/20 rounded-xl hover:border-primary/40 hover:bg-card transition-colors"
            >
              <div className="bg-primary/15 p-2 rounded-lg">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-foreground truncate">{handle}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

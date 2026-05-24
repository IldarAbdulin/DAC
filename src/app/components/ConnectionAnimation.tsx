import { useEffect } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';

interface ConnectionAnimationProps {
  onComplete: () => void;
}

export function ConnectionAnimation({ onComplete }: ConnectionAnimationProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1700);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="relative flex flex-col items-center dac-animate-fade-in">
        <div className="relative dac-animate-scale-in">
          <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full dac-animate-glow-pulse" />
          <div className="relative bg-card border-2 border-primary rounded-full p-16">
            <div className="dac-animate-spin-once">
              <Zap className="w-32 h-32 text-primary fill-primary" />
            </div>
          </div>
        </div>

        <div
          className="mt-8 flex items-center gap-3 dac-animate-fade-in-up"
          style={{ animationDelay: '0.8s' }}
        >
          <CheckCircle2 className="w-8 h-8 text-green-500" />
          <span className="text-2xl font-semibold text-foreground">Успешно подключено!</span>
        </div>

        <div
          className="mt-6 h-1 bg-primary rounded-full dac-animate-progress"
          style={{ maxWidth: '300px', width: '100%' }}
        />
      </div>
    </div>
  );
}

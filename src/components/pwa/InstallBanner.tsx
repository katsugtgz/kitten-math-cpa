import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { soundService } from '../../services/sound-service';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function InstallBanner(): React.JSX.Element | null {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event): void => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!installPrompt || isDismissed) {
    return null;
  }

  const handleInstallClick = async (): Promise<void> => {
    soundService.playButtonClick();
    try {
      await installPrompt.prompt();
      const choiceResult = await installPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } catch {
      // Ignore install prompt errors
    }
  };

  const handleDismiss = (): void => {
    soundService.playButtonClick();
    setIsDismissed(true);
  };

  return (
    <section
      aria-label="PWA Installation Prompt"
      data-testid="pwa-install-banner"
      className="w-full bg-[var(--color-background-inverted)] text-[var(--color-text-on-inverted)] rounded-[16px] px-4 py-2.5 shadow-med flex items-center justify-between gap-3 animate-fade-in"
      style={
        {
          '--focus-outline-color': 'var(--color-text-on-inverted)',
        } as React.CSSProperties
      }
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-9 h-9 rounded-element flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--line-pictorial-solid)',
            color: 'var(--color-on-solid)',
          }}
        >
          <Download className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold leading-tight truncate">Install Kitten Math</h2>
          <p className="text-xs opacity-85 truncate">
            Play offline anytime with fast access from your home screen!
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[44px] px-4 py-2 rounded-full text-xs font-bold shadow-low transition-opacity duration-150 hover:opacity-90 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: 'var(--line-pictorial-solid)',
            color: 'var(--color-on-solid)',
          }}
        >
          Install app
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Install Banner"
          className="w-11 h-11 rounded-element inline-flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

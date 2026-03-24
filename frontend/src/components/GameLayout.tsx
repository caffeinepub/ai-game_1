import { ReactNode } from 'react';

interface GameLayoutProps {
  children: ReactNode;
}

export default function GameLayout({ children }: GameLayoutProps) {
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.hostname : 'space-defender-game'
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      {/* Background Pattern */}
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `url(/assets/generated/game-background.dim_1920x1080.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 px-6 text-center text-sm text-muted-foreground border-t border-border/50 backdrop-blur-sm">
        <p>
          © {currentYear} Space Defender. Built with{' '}
          <span className="text-game-primary">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-game-primary hover:text-game-secondary transition-colors font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

import type { ReactNode } from 'react';
import type { Area, User } from '../types/api';
import TopBar from '../components/layout/TopBar';
import Footer from '../components/layout/Footer';

// Shared frame for every signed-in area: top bar, data-mode strip, page content
// and footer.
export default function AppShell({
  area,
  onArea,
  user,
  onLogout,
  badges,
  modeStrip,
  children,
}: {
  area: Area;
  onArea: (a: Area) => void;
  user: User | null;
  onLogout: () => void;
  badges?: Partial<Record<Area, number>>;
  modeStrip?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar area={area} onArea={onArea} user={user} onLogout={onLogout} badges={badges} />
      {modeStrip}
      {children}
      <Footer />
    </div>
  );
}
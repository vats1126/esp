import { CalendarClock, GitCompare, SlidersHorizontal } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { ActiveView } from '../types/forecast';

interface BottomNavProps {
  dict: Dictionary;
  activeView: ActiveView;
  onNavigateView: (view: ActiveView) => void;
}

export function BottomNav({ dict, activeView, onNavigateView }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label={dict.navAria}>
      <button
        type="button"
        className="bottom-nav-btn"
        aria-current={activeView === 'today' ? 'page' : undefined}
        onClick={() => onNavigateView('today')}
      >
        <CalendarClock size={19} aria-hidden="true" />
        <span>{dict.navToday}</span>
      </button>

      <button
        type="button"
        className="bottom-nav-btn"
        aria-current={activeView === 'compare' ? 'page' : undefined}
        onClick={() => onNavigateView('compare')}
      >
        <GitCompare size={19} aria-hidden="true" />
        <span>{dict.navCompare}</span>
      </button>

      <button
        type="button"
        className="bottom-nav-btn"
        aria-current={activeView === 'simulator' ? 'page' : undefined}
        onClick={() => onNavigateView('simulator')}
      >
        <SlidersHorizontal size={19} aria-hidden="true" />
        <span>{dict.navSimulator}</span>
      </button>
    </nav>
  );
}

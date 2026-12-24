import type { RefObject } from 'react';
import { ChevronDown, GitCompare, Languages, MapPin, SlidersHorizontal } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { ActiveView, CityLocation } from '../types/forecast';

interface MastheadProps {
  dict: Dictionary;
  city: CityLocation;
  activeView: ActiveView;
  cityPanelOpen: boolean;
  cityButtonRef: RefObject<HTMLButtonElement | null>;
  onNavigateView: (view: ActiveView) => void;
  onToggleCityPanel: () => void;
  onToggleLanguage: () => void;
}

export function Masthead({
  dict,
  city,
  activeView,
  cityPanelOpen,
  cityButtonRef,
  onNavigateView,
  onToggleCityPanel,
  onToggleLanguage,
}: MastheadProps) {
  const cityShort = city.isCurrentLocation ? dict.currentLocationLabel : city.name;
  const cityFull = city.isCurrentLocation
    ? dict.currentLocationLabel
    : city.admin1
      ? `${city.name}, ${city.admin1}`
      : city.name;

  return (
    <header className="masthead">
      <div className="brand-group">
        <button
          type="button"
          className="wordmark"
          onClick={() => onNavigateView('today')}
        >
          <span>{dict.appName}</span>
          <span className="wordmark-dot" aria-hidden="true" />
        </button>
        <span className="wordmark-tag">{dict.tagline}</span>
      </div>

      <div className="masthead-controls">
        <button
          ref={cityButtonRef}
          type="button"
          className="btn-location"
          aria-expanded={cityPanelOpen}
          aria-controls="city-search-panel"
          onClick={onToggleCityPanel}
          aria-label={`${dict.locationButtonLabel}: ${cityFull}`}
        >
          <MapPin size={15} aria-hidden="true" />
          <span>{cityShort}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>

        <nav className="masthead-desktop-nav" aria-label={dict.navAria}>
          <button
            type="button"
            className="btn-nav-ghost"
            aria-current={activeView === 'compare' ? 'page' : undefined}
            onClick={() => onNavigateView(activeView === 'compare' ? 'today' : 'compare')}
          >
            <GitCompare size={15} aria-hidden="true" />
            <span>{dict.compareOpen}</span>
          </button>

          <button
            type="button"
            className="btn-nav-ghost"
            aria-current={activeView === 'simulator' ? 'page' : undefined}
            onClick={() => onNavigateView(activeView === 'simulator' ? 'today' : 'simulator')}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>{dict.simulationOpen}</span>
          </button>
        </nav>

        <button
          type="button"
          className="lang-toggle"
          onClick={onToggleLanguage}
          aria-label={dict.switchLanguageAria}
        >
          <Languages size={14} aria-hidden="true" />
          <span>{dict.switchLanguage}</span>
        </button>
      </div>
    </header>
  );
}

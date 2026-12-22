import type { RefObject } from 'react';
import { GitCompare, MapPin } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { CityLocation } from '../types/forecast';

interface MastheadProps {
  dict: Dictionary;
  city: CityLocation;
  cityPanelOpen: boolean;
  comparePanelOpen: boolean;
  cityButtonRef: RefObject<HTMLButtonElement | null>;
  compareButtonRef: RefObject<HTMLButtonElement | null>;
  onToggleCityPanel: () => void;
  onToggleComparePanel: () => void;
}

export function Masthead({
  dict,
  city,
  cityPanelOpen,
  comparePanelOpen,
  cityButtonRef,
  compareButtonRef,
  onToggleCityPanel,
  onToggleComparePanel,
}: MastheadProps) {
  const cityLabel = city.isCurrentLocation
    ? dict.currentLocationLabel
    : city.admin1
      ? `${city.name}, ${city.admin1}`
      : city.name;

  return (
    <header className="masthead">
      <div className="brand-group">
        <a href="#main-decision" className="wordmark">
          {dict.appName}
        </a>
        <span className="wordmark-tag">{dict.tagline}</span>
      </div>

      <nav className="masthead-controls" aria-label="Planner utilities">
        <button
          ref={cityButtonRef}
          type="button"
          className="btn"
          aria-expanded={cityPanelOpen}
          aria-controls="city-search-panel"
          onClick={onToggleCityPanel}
          aria-label={`${dict.locationButtonLabel}: ${cityLabel}`}
        >
          <MapPin size={16} aria-hidden="true" />
          <span>{city.isCurrentLocation ? dict.currentLocationLabel : city.name}</span>
        </button>

        <button
          ref={compareButtonRef}
          type="button"
          className="btn btn-quiet"
          aria-expanded={comparePanelOpen}
          aria-controls="compare-panel"
          onClick={onToggleComparePanel}
        >
          <GitCompare size={16} aria-hidden="true" />
          <span>{comparePanelOpen ? dict.compareClose : dict.compareOpen}</span>
        </button>
      </nav>
    </header>
  );
}

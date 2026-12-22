import type { RefObject } from 'react';
import { GitCompare, Languages, MapPin, Share2, SlidersHorizontal } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { CityLocation } from '../types/forecast';

interface MastheadProps {
  dict: Dictionary;
  city: CityLocation;
  isSimulation: boolean;
  cityPanelOpen: boolean;
  comparePanelOpen: boolean;
  sharePanelOpen: boolean;
  cityButtonRef: RefObject<HTMLButtonElement | null>;
  compareButtonRef: RefObject<HTMLButtonElement | null>;
  simButtonRef: RefObject<HTMLButtonElement | null>;
  shareButtonRef: RefObject<HTMLButtonElement | null>;
  onToggleCityPanel: () => void;
  onToggleComparePanel: () => void;
  onToggleSimulation: () => void;
  onToggleSharePanel: () => void;
  onToggleLanguage: () => void;
}

export function Masthead({
  dict,
  city,
  isSimulation,
  cityPanelOpen,
  comparePanelOpen,
  sharePanelOpen,
  cityButtonRef,
  compareButtonRef,
  simButtonRef,
  shareButtonRef,
  onToggleCityPanel,
  onToggleComparePanel,
  onToggleSimulation,
  onToggleSharePanel,
  onToggleLanguage,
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

      <nav className="masthead-controls" aria-label={dict.appName}>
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
          ref={simButtonRef}
          type="button"
          className={`btn ${isSimulation ? 'btn-accent' : 'btn-quiet'}`}
          aria-expanded={isSimulation}
          aria-controls="simulation-panel"
          onClick={onToggleSimulation}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span>{isSimulation ? dict.simulationExit : dict.simulationOpen}</span>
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

        <button
          ref={shareButtonRef}
          type="button"
          className="btn btn-quiet"
          aria-expanded={sharePanelOpen}
          aria-controls="share-panel"
          onClick={onToggleSharePanel}
        >
          <Share2 size={16} aria-hidden="true" />
          <span>{dict.shareOpen}</span>
        </button>

        <button
          type="button"
          className="btn btn-quiet"
          onClick={onToggleLanguage}
          aria-label={dict.switchLanguageAria}
        >
          <Languages size={16} aria-hidden="true" />
          <span>{dict.switchLanguage}</span>
        </button>
      </nav>
    </header>
  );
}

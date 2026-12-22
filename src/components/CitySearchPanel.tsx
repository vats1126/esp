import { X } from 'lucide-react';
import { DEFAULT_CITY } from '../config/cities';
import type { Dictionary } from '../i18n';
import type { CityLocation } from '../types/forecast';

interface CitySearchPanelProps {
  dict: Dictionary;
  selectedCity: CityLocation;
  onSelectDefault: () => void;
  onClose: () => void;
}

export function CitySearchPanel({
  dict,
  selectedCity,
  onSelectDefault,
  onClose,
}: CitySearchPanelProps) {
  return (
    <section
      id="city-search-panel"
      className="utility-panel full-width"
      aria-label={dict.citySearchTitle}
    >
      <div className="panel-header">
        <h2>{dict.citySearchTitle}</h2>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          <X size={16} aria-hidden="true" />
          <span>{dict.citySearchClose}</span>
        </button>
      </div>

      <p className="secondary" style={{ margin: '0 0 0.85rem' }}>
        {dict.citySearchPendingNote}
      </p>

      <ul className="search-results">
        <li>
          <button
            type="button"
            className="search-result-btn"
            aria-pressed={selectedCity.id === DEFAULT_CITY.id}
            onClick={onSelectDefault}
          >
            <span>
              <strong>{DEFAULT_CITY.name}</strong>, {DEFAULT_CITY.admin1}
            </span>
            <span className="secondary">{dict.defaultCityBadge}</span>
          </button>
        </li>
      </ul>
    </section>
  );
}

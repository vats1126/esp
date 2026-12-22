import { useEffect, useState } from 'react';
import { LocateFixed, Search, X } from 'lucide-react';
import { DEFAULT_CITY, GEOCODE_DEBOUNCE_MS } from '../config/cities';
import type { Dictionary } from '../i18n';
import { CoarseGeolocationError, requestCoarseLocation } from '../services/geolocation';
import { searchIndianCities } from '../services/openMeteo';
import type { CityLocation } from '../types/forecast';

interface CitySearchPanelProps {
  dict: Dictionary;
  selectedCity: CityLocation;
  onSelectCity: (city: CityLocation) => void;
  onClose: () => void;
}

export function CitySearchPanel({
  dict,
  selectedCity,
  onSelectCity,
  onClose,
}: CitySearchPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [gpsStatus, setGpsStatus] = useState<'idle' | 'working' | 'denied' | 'error' | 'outside'>('idle');

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(null);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSearching(true);
      setSearchError(null);
      searchIndianCities(trimmed, controller.signal)
        .then((cities) => {
          if (controller.signal.aborted) return;
          setResults(cities);
          setHasSearched(true);
          setSearching(false);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setResults([]);
          setHasSearched(true);
          setSearching(false);
          setSearchError(dict.citySearchError);
        });
    }, GEOCODE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, dict.citySearchError]);

  const handleUseGps = () => {
    setGpsStatus('working');
    requestCoarseLocation()
      .then((res) => {
        if (res.isLikelyOutsideIndia) {
          setGpsStatus('outside');
        } else {
          setGpsStatus('idle');
        }
        onSelectCity(res.location);
      })
      .catch((err) => {
        if (err instanceof CoarseGeolocationError && err.code === 'denied') {
          setGpsStatus('denied');
        } else {
          setGpsStatus('error');
        }
      });
  };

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

      <div className="field-group">
        <label htmlFor="city-search-input">
          <Search size={14} aria-hidden="true" style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
          {dict.citySearchLabel}
        </label>
        <input
          id="city-search-input"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.citySearchPlaceholder}
        />
      </div>

      {searching && (
        <p className="secondary" role="status" style={{ margin: '0 0 0.5rem' }}>
          {dict.status.loading}
        </p>
      )}

      {searchError && (
        <p role="alert" style={{ color: 'var(--accent)', margin: '0 0 0.5rem', fontWeight: 600 }}>
          {searchError}
        </p>
      )}

      {!searching && hasSearched && !searchError && results.length === 0 && (
        <p className="secondary" style={{ margin: '0 0 0.5rem' }}>
          {dict.citySearchEmpty}
        </p>
      )}

      <ul className="search-results">
        {results.length > 0 ? (
          results.map((city) => {
            const locationSub = [city.admin1, city.country].filter(Boolean).join(', ');
            const isSelected = selectedCity.id === city.id;
            return (
              <li key={city.id}>
                <button
                  type="button"
                  className="search-result-btn"
                  aria-pressed={isSelected}
                  onClick={() => onSelectCity(city)}
                >
                  <span>
                    <strong>{city.name}</strong>
                    {locationSub ? `, ${locationSub}` : ''}
                  </span>
                  <span className="secondary reading" style={{ fontSize: '0.85rem' }}>
                    {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                  </span>
                </button>
              </li>
            );
          })
        ) : (
          <li>
            <button
              type="button"
              className="search-result-btn"
              aria-pressed={selectedCity.id === DEFAULT_CITY.id}
              onClick={() => onSelectCity(DEFAULT_CITY)}
            >
              <span>
                <strong>{DEFAULT_CITY.name}</strong>, {DEFAULT_CITY.admin1}
              </span>
              <span className="secondary">{dict.defaultCityBadge}</span>
            </button>
          </li>
        )}
      </ul>

      <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--muted)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem 1rem' }}>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={handleUseGps}
            disabled={gpsStatus === 'working'}
          >
            <LocateFixed size={16} aria-hidden="true" />
            <span>
              {gpsStatus === 'working' ? dict.citySearchGpsWorking : dict.citySearchUseGps}
            </span>
          </button>
          <span className="secondary" style={{ fontSize: '0.875rem', maxWidth: '38rem' }}>
            {dict.citySearchGpsHint}
          </span>
        </div>
        {gpsStatus === 'denied' && (
          <p role="alert" style={{ margin: '0.45rem 0 0', color: 'var(--accent)', fontSize: '0.875rem', fontWeight: 600 }}>
            {dict.citySearchGpsDenied}
          </p>
        )}
        {gpsStatus === 'error' && (
          <p role="alert" style={{ margin: '0.45rem 0 0', color: 'var(--accent)', fontSize: '0.875rem', fontWeight: 600 }}>
            {dict.citySearchGpsError}
          </p>
        )}
        {gpsStatus === 'outside' && (
          <p role="status" style={{ margin: '0.45rem 0 0', fontSize: '0.875rem', fontWeight: 600 }}>
            {dict.citySearchGpsOutsideIndia}
          </p>
        )}
      </div>
    </section>
  );
}

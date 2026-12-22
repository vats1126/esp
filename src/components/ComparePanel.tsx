import { X } from 'lucide-react';
import { formatIntervalLabel } from '../engine/time';
import { formatReasonText, type Dictionary } from '../i18n';
import type { CityLocation, DecisionResult, LanguageCode } from '../types/forecast';

interface ComparePanelProps {
  dict: Dictionary;
  lang: LanguageCode;
  cityA: CityLocation;
  decisionA: DecisionResult;
  onClose: () => void;
}

export function ComparePanel({
  dict,
  lang,
  cityA,
  decisionA,
  onClose,
}: ComparePanelProps) {
  const intervalLabel = formatIntervalLabel(
    decisionA.startMs,
    decisionA.endMs,
    cityA.timezone,
    lang,
  );
  const verdictA =
    dict.activities[decisionA.activityId].verdicts[decisionA.verdictKey] ??
    dict.verdicts[decisionA.verdictKey];

  return (
    <section
      id="compare-panel"
      className="utility-panel full-width"
      aria-label={dict.compare.title}
    >
      <div className="panel-header">
        <div>
          <h2>{dict.compare.title}</h2>
          <p className="secondary" style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
            {dict.compare.subtitle} <span className="reading">{intervalLabel}</span>
          </p>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          <X size={16} aria-hidden="true" />
          <span>{dict.compareClose}</span>
        </button>
      </div>

      <div className="compare-grid">
        <div className="compare-col">
          <h3>{dict.compare.cityA}: {cityA.name}</h3>
          <p className="compare-verdict">{verdictA}</p>
          <p style={{ margin: 0, fontSize: '0.9375rem' }}>
            {formatReasonText(decisionA.primaryReason, dict, cityA.timezone, lang)}
          </p>
        </div>

        <div className="compare-col">
          <h3>{dict.compare.cityB}</h3>
          <p className="secondary" style={{ margin: '0.25rem 0 0' }}>
            {dict.compare.pendingNote}
          </p>
        </div>
      </div>
    </section>
  );
}

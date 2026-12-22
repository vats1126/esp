import { formatIntervalLabel } from '../engine/time';
import { formatMeasuredValue, formatReasonText, type Dictionary } from '../i18n';
import type { DecisionResult, LanguageCode } from '../types/forecast';

interface WhyDisclosureProps {
  dict: Dictionary;
  lang: LanguageCode;
  decision: DecisionResult;
  timeZone: string;
}

export function WhyDisclosure({ dict, lang, decision, timeZone }: WhyDisclosureProps) {
  const period = formatIntervalLabel(decision.startMs, decision.endMs, timeZone, lang);
  const allDetails = [...decision.reasons, ...decision.overlayWarnings];

  return (
    <section
      id="why-disclosure-panel"
      className="why-panel"
      aria-label={dict.whyHeading}
    >
      <h3>{dict.whyHeading}</h3>
      <p className="secondary" style={{ margin: '0 0 0.75rem', fontSize: '0.875rem' }}>
        <strong>{dict.whyPeriodLabel}:</strong> <span className="reading">{period}</span>
      </p>

      {allDetails.length === 0 ? (
        <p style={{ margin: 0 }}>{dict.whyNoTriggeredRules}</p>
      ) : (
        <ul className="why-list">
          {allDetails.map((reason, idx) => {
            const isPublicRef = reason.source !== 'planning_rule';
            return (
              <li
                key={`${reason.id}-${reason.atTimestampMs ?? idx}-${reason.isAdvisoryOverlay ? 'ov' : 'core'}`}
                className="why-item"
              >
                <div className="why-item-head">
                  <strong>
                    {reason.isAdvisoryOverlay ? `${dict.overlayWarningHeading}: ` : ''}
                    {dict.factors[reason.factor === 'window' ? 'weatherCode' : reason.factor]}
                  </strong>
                  <span className={`why-source ${isPublicRef ? 'why-source-public' : ''}`}>
                    {dict.sources[reason.source]}
                  </span>
                </div>
                <p style={{ margin: '0.15rem 0' }}>
                  {formatReasonText(reason, dict, timeZone, lang)}
                </p>
                <div className="why-meta reading">
                  <span>
                    {dict.whyMeasuredLabel}: <strong>{formatMeasuredValue(reason, dict)}</strong>
                  </span>
                  {reason.thresholdLabel && (
                    <span>
                      {dict.whyThresholdLabel}: <strong>{reason.thresholdLabel}</strong>
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="why-notes">
        <p>{dict.whyPeakRainNote}</p>
        <p>{dict.whyRegionalModelNote}</p>
        <p>{dict.whyAssumptionsNote}</p>
        {decision.activityId === 'cricket' && <p>{dict.whyCricketDaylightNote}</p>}
      </div>
    </section>
  );
}

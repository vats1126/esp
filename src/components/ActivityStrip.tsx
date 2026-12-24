import { useEffect, useRef } from 'react';
import { ACTIVITIES } from '../config/activities';
import type { Dictionary } from '../i18n';
import type { ActivityId } from '../types/forecast';
import { ActivityIcon } from './ActivityIcon';

interface ActivityStripProps {
  dict: Dictionary;
  selectedActivityId: ActivityId;
  onSelectActivity: (id: ActivityId) => void;
}

export function ActivityStrip({
  dict,
  selectedActivityId,
  onSelectActivity,
}: ActivityStripProps) {
  const btnRefs = useRef<Partial<Record<ActivityId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const el = btnRefs.current[selectedActivityId];
    if (!el || typeof el.scrollIntoView !== 'function') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [selectedActivityId]);

  return (
    <div className="activity-strip-wrap">
      <div
        className="activity-strip"
        role="group"
        aria-label={dict.activitiesStripAria}
      >
        {ACTIVITIES.map((act) => {
          const isSelected = act.id === selectedActivityId;
          const actDict = dict.activities[act.id];
          return (
            <button
              key={act.id}
              ref={(node) => {
                btnRefs.current[act.id] = node;
              }}
              type="button"
              className="activity-tab"
              aria-pressed={isSelected}
              onClick={() => onSelectActivity(act.id)}
            >
              <ActivityIcon icon={act.icon} size={17} />
              <span>{actDict.label}</span>
            </button>
          );
        })}
      </div>
      <span className="activity-strip-hint" aria-hidden="true">
        {dict.moreActivitiesHint} →
      </span>
    </div>
  );
}

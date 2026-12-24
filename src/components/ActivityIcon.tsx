import { Bike, Droplets, Footprints, Shirt, Umbrella } from 'lucide-react';
import type { ActivityConfig } from '../types/forecast';

interface ActivityIconProps {
  icon: ActivityConfig['icon'];
  size?: number;
}

/**
 * Consistent outline icons matching Lucide stroke weight.
 * Includes a crisp custom cricket bat & ball outline icon for Cricket.
 */
export function ActivityIcon({ icon, size = 18 }: ActivityIconProps) {
  switch (icon) {
    case 'footprints':
      return <Footprints size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'cricket':
    case 'trophy':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* Cricket bat angled diagonally */}
          <path d="M5 19l8.5-8.5" />
          <path d="M11.2 8.2l4.6 4.6-6.2 6.2a1.8 1.8 0 0 1-2.5 0l-2.1-2.1a1.8 1.8 0 0 1 0-2.5l6.2-6.2Z" />
          <path d="M15.2 8.8L19.5 4.5" />
          {/* Cricket ball */}
          <circle cx="18" cy="17.5" r="2.6" />
        </svg>
      );
    case 'bike':
      return <Bike size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'shirt':
      return <Shirt size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'droplets':
      return <Droplets size={size} strokeWidth={1.85} aria-hidden="true" />;
    case 'umbrella':
      return <Umbrella size={size} strokeWidth={1.85} aria-hidden="true" />;
  }
}

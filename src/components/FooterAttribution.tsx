import type { MouseEvent } from 'react';
import type { Dictionary } from '../i18n';
import { isNativePlatform, openExternalUrl } from '../utils/native';

interface FooterAttributionProps {
  dict: Dictionary;
}

const LINKS = [
  { key: 'openMeteoLink' as const, url: 'https://open-meteo.com/' },
  { key: 'camsLink' as const, url: 'https://open-meteo.com/en/docs/air-quality-api' },
  { key: 'geoNamesLink' as const, url: 'https://open-meteo.com/en/docs/geocoding-api' },
  { key: 'licenseLink' as const, url: 'https://creativecommons.org/licenses/by/4.0/' },
  { key: 'airNowLink' as const, url: 'https://www.airnow.gov/aqi/aqi-basics/' },
  {
    key: 'whoUvLink' as const,
    url: 'https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index',
  },
  { key: 'imdLink' as const, url: 'https://mausam.imd.gov.in/' },
];

export function FooterAttribution({ dict }: FooterAttributionProps) {
  const handleExternalClick = (event: MouseEvent<HTMLAnchorElement>, url: string) => {
    if (!isNativePlatform()) return;
    event.preventDefault();
    void openExternalUrl(url);
  };

  return (
    <footer className="site-footer full-width" aria-label={dict.footer.heading}>
      <h2 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.25rem, 2.2vw, 1.65rem)', color: 'var(--ink)' }}>
        {dict.footer.heading}
      </h2>
      <p>{dict.footer.attributionText}</p>
      <p>{dict.footer.rulesDisclaimer}</p>
      <div className="footer-links">
        {LINKS.map((item) => (
          <a
            key={item.key}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => handleExternalClick(e, item.url)}
          >
            {dict.footer[item.key]}
          </a>
        ))}
      </div>
      <p className="secondary">
        {dict.footer.noAccountNote} {dict.footer.privacySummary}
      </p>
    </footer>
  );
}

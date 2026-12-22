import type { Dictionary } from '../i18n';

interface FooterAttributionProps {
  dict: Dictionary;
}

export function FooterAttribution({ dict }: FooterAttributionProps) {
  return (
    <footer className="site-footer full-width" aria-label={dict.footer.heading}>
      <h2 className="reveal" style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.25rem, 2.2vw, 1.65rem)' }}>
        {dict.footer.heading}
      </h2>
      <p>{dict.footer.attributionText}</p>
      <p>{dict.footer.rulesDisclaimer}</p>
      <div className="footer-links">
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          {dict.footer.openMeteoLink}
        </a>
        <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">
          {dict.footer.camsLink}
        </a>
        <a href="https://open-meteo.com/en/docs/geocoding-api" target="_blank" rel="noreferrer">
          {dict.footer.geoNamesLink}
        </a>
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          {dict.footer.licenseLink}
        </a>
        <a href="https://www.airnow.gov/aqi/aqi-basics/" target="_blank" rel="noreferrer">
          {dict.footer.airNowLink}
        </a>
        <a
          href="https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index"
          target="_blank"
          rel="noreferrer"
        >
          {dict.footer.whoUvLink}
        </a>
        <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer">
          {dict.footer.imdLink}
        </a>
      </div>
      <p className="secondary">
        {dict.footer.noAccountNote} {dict.footer.sampleCheckpointNote}
      </p>
    </footer>
  );
}

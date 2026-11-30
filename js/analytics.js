(() => {
  const measurementId = 'G-J552ZNFLDY';
  const preferenceKey = 'novatec_analytics_consent';
  const disableKey = `ga-disable-${measurementId}`;
  const isProduction = location.hostname === 'novatec.com.py';
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Preferencias de medición';
  settings.setAttribute('aria-controls', 'analytics-consent');

  const panel = document.createElement('section');
  panel.id = 'analytics-consent';
  panel.className = 'analytics-consent';
  panel.setAttribute('aria-labelledby', 'analytics-consent-title');
  panel.innerHTML = `
    <h2 id="analytics-consent-title">Medición de visitas</h2>
    <p>Con tu permiso, usamos cookies de Google Analytics para saber qué páginas se visitan y cómo llegan las personas al sitio.</p>
    <div class="analytics-consent-actions">
      <button type="button" data-choice="denied">Rechazar</button>
      <button type="button" data-choice="granted">Aceptar</button>
    </div>`;

  const reject = panel.querySelector('[data-choice="denied"]');
  const accept = panel.querySelector('[data-choice="granted"]');
  let tagLoaded = false;
  let preference;
  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // The choice still applies to this page if browser storage is blocked.
  }

  function setPanelOpen(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function enableAnalytics() {
    if (!isProduction) return;
    window[disableKey] = false;
    if (tagLoaded) return;
    tagLoaded = true;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    const deniedConsent = {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    };
    gtag('consent', 'default', deniedConsent);
    gtag('consent', 'update', { ...deniedConsent, analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }

  function disableAnalytics() {
    window[disableKey] = true;
    if (!isProduction) return;
    for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
      const expired = `${name}=; Max-Age=0; Path=/; Secure`;
      document.cookie = expired;
      document.cookie = `${expired}; Domain=${location.hostname}`;
    }
  }

  function applyPreference(choice) {
    if (choice === 'granted') enableAnalytics();
    else disableAnalytics();
    setPanelOpen(choice !== 'granted' && choice !== 'denied');
  }

  function savePreference(choice) {
    const focusWasInPanel = panel.contains(document.activeElement);
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      // A blocked storage write does not prevent applying the choice.
    }
    applyPreference(choice);
    if (focusWasInPanel) settings.focus({ preventScroll: true });
  }

  accept.addEventListener('click', () => savePreference('granted'));
  reject.addEventListener('click', () => savePreference('denied'));
  settings.addEventListener('click', () => {
    setPanelOpen(panel.hidden);
    if (!panel.hidden) reject.focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) applyPreference(event.newValue);
  });

  applyPreference(preference);
  document.querySelector('footer').append(settings);
  document.body.append(panel);
})();

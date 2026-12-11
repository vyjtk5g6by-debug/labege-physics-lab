(() => {
  const KEY = 'labege-user-settings-v1';
  const defaults = {
    theme: 'pink', accent: 'rose', textSize: 'normal', density: 'comfortable',
    animations: true, contrast: false, largeControls: false,
    hints: true, explanations: true
  };
  let settings = { ...defaults };
  try { settings = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
  const $ = (s, root = document) => root.querySelector(s);
  const root = document.documentElement;
  const panel = $('#settingsPanel');
  const openButton = $('#settingsButton');
  const closeButton = $('#settingsClose');
  const status = $('#settingsStatus');

  function apply() {
    root.dataset.theme = settings.theme;
    root.dataset.accent = settings.accent;
    root.dataset.textSize = settings.textSize;
    root.dataset.density = settings.density;
    root.dataset.animations = String(settings.animations);
    root.dataset.contrast = String(settings.contrast);
    root.dataset.largeControls = String(settings.largeControls);
    document.body.dataset.showHints = String(settings.hints);
    document.body.dataset.showExplanations = String(settings.explanations);
    document.querySelectorAll('[data-setting]').forEach(el => {
      const key = el.dataset.setting;
      if (el.type === 'checkbox') el.checked = !!settings[key];
      else el.value = settings[key];
    });
  }
  function save(key, value) {
    settings[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
    apply();
    if (status) {
      status.textContent = 'Изменения сохранены на этом устройстве';
      status.classList.add('visible');
    }
  }
  function show() {
    panel.classList.remove('hidden');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('settings-open');
    closeButton.focus();
  }
  function hide() {
    panel.classList.add('hidden');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('settings-open');
    openButton.focus();
  }
  openButton.addEventListener('click', show);
  closeButton.addEventListener('click', hide);
  panel.addEventListener('click', e => { if (e.target === panel) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.classList.contains('hidden')) hide(); });
  panel.addEventListener('change', e => {
    const el = e.target.closest('[data-setting]');
    if (!el) return;
    save(el.dataset.setting, el.type === 'checkbox' ? el.checked : el.value);
  });
  $('#settingsReset').addEventListener('click', () => {
    settings = { ...defaults };
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
    apply();
    if (status) status.textContent = 'Настройки возвращены к исходным';
  });
  apply();
})();
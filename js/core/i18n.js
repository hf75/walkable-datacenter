// i18n.js — Sprachumschaltung Deutsch/Englisch
const KEY = 'brz.lang';

export class I18n {
  constructor() {
    let lang = null;
    try { lang = localStorage.getItem(KEY); } catch (e) { /* privat */ }
    // Ohne gespeicherte Wahl: deutschsprachige Browser → Deutsch, alle anderen → Englisch
    if (lang !== 'de' && lang !== 'en') lang = (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
    this.lang = lang;
    this.listeners = [];
    if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = lang;
  }
  /** Text aus {de,en}-Objekt oder String */
  t(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
    if (Array.isArray(obj)) return obj;
    const v = obj[this.lang];
    return v ?? obj.de ?? obj.en ?? '';
  }
  set(lang) {
    if (lang !== 'de' && lang !== 'en') return;
    if (lang === this.lang) return;
    this.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* egal */ }
    document.documentElement.lang = lang;
    for (const fn of this.listeners) { try { fn(lang); } catch (e) { console.error(e); } }
  }
  toggle() { this.set(this.lang === 'de' ? 'en' : 'de'); }
  onChange(fn) { this.listeners.push(fn); }
}

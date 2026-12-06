import { detectLang } from './i18n.service';
import { de, en } from './messages';

describe('messages', () => {
  it('labels expiry in English', () => {
    expect(en.expiry(-3)).toBe('Expired 3 days ago');
    expect(en.expiry(-1)).toBe('Expired yesterday');
    expect(en.expiry(0)).toBe('Expires today');
    expect(en.expiry(1)).toBe('Expires tomorrow');
    expect(en.expiry(10)).toBe('Expires in 10 days');
  });

  it('labels expiry in German', () => {
    expect(de.expiry(-3)).toBe('Seit 3 Tagen abgelaufen');
    expect(de.expiry(-1)).toBe('Seit gestern abgelaufen');
    expect(de.expiry(0)).toBe('Läuft heute ab');
    expect(de.expiry(1)).toBe('Läuft morgen ab');
    expect(de.expiry(10)).toBe('Läuft in 10 Tagen ab');
  });

  it('writes reminders and outcomes in German', () => {
    expect(de.reminder('Milch', 1, 1).title).toBe('Milch läuft morgen ab');
    expect(de.reminder('Eier', 3, 6)).toEqual({ title: 'Eier läuft in 3 Tagen ab', body: 'Noch 6 in deinem Vorrat.' });
    expect(de.markedAs('Brot', 'wasted')).toBe('Brot als weggeworfen markiert.');
    expect(de.stats.showingOnly('used')).toBe('Nur verbrauchte Artikel werden angezeigt.');
  });

  it('keeps the sample lists the same length in both languages', () => {
    expect(de.samples.items.length).toBe(en.samples.items.length);
    expect(de.samples.history.length).toBe(en.samples.history.length);
    expect(de.editor.quick.length).toBe(en.editor.quick.length);
  });

  it('picks German only when the device prefers it', () => {
    expect(detectLang(['de-CH', 'en'])).toBe('de');
    expect(detectLang(['en-GB', 'de'])).toBe('en');
    expect(detectLang([])).toBe('en');
    expect(detectLang(undefined)).toBe('en');
  });
});

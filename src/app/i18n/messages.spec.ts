import { en } from './messages';

describe('messages', () => {
  it('labels expiry in English', () => {
    expect(en.expiry(-3)).toBe('Expired 3 days ago');
    expect(en.expiry(-1)).toBe('Expired yesterday');
    expect(en.expiry(0)).toBe('Expires today');
    expect(en.expiry(1)).toBe('Expires tomorrow');
    expect(en.expiry(10)).toBe('Expires in 10 days');
  });
});

import { describe, it, expect, beforeEach } from 'vitest';

const LS_PREFIX = 'eng_';
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
}
function gls(k) { return localStorage.getItem(LS_PREFIX + k) || localStorage.getItem(k); }
function sls(k, v) { localStorage.setItem(LS_PREFIX + k, v); localStorage.removeItem(k); }
function gll(k) { try { return JSON.parse(gls(k)); } catch { return null; } }
function sll(k, v) { sls(k, JSON.stringify(v)); }
function gt() { return gls('token'); }
function st(t) { sls('token', t); }
function gu() { return gll('user'); }
function su(u) { sll('user', u); }
function ct() { Object.keys(localStorage).filter(k => k.startsWith(LS_PREFIX)).forEach(k => localStorage.removeItem(k)); }

describe('esc()', () => {
  it('should escape HTML special characters', () => {
    expect(esc('<script>')).toBe('&lt;script&gt;');
    expect(esc('"hello"')).toBe('&quot;hello&quot;');
    expect(esc("it's")).toBe('it&#39;s');
    expect(esc('a & b')).toBe('a &amp; b');
  });

  it('should return empty string for empty input', () => {
    expect(esc('')).toBe('');
  });

  it('should handle strings with no special chars', () => {
    expect(esc('hello world')).toBe('hello world');
  });
});

describe('localStorage prefix utilities', () => {
  beforeEach(() => { localStorage.clear(); });

  it('should store and retrieve prefixed values', () => {
    sls('testKey', 'testValue');
    expect(gls('testKey')).toBe('testValue');
    expect(localStorage.getItem('eng_testKey')).toBe('testValue');
  });

  it('should fall back to unprefixed key', () => {
    localStorage.setItem('legacy', 'oldValue');
    expect(gls('legacy')).toBe('oldValue');
  });

  it('should prefer prefixed over unprefixed', () => {
    localStorage.setItem('eng_dup', 'prefixed');
    localStorage.setItem('dup', 'unprefixed');
    expect(gls('dup')).toBe('prefixed');
  });

  it('should handle JSON round-trip', () => {
    const obj = { a: 1, b: [2, 3], c: { d: 'e' } };
    sll('obj', obj);
    expect(gll('obj')).toEqual(obj);
  });

  it('gll should return null for missing key', () => {
    expect(gll('nonexistent')).toBeNull();
  });

  it('gll should return null for invalid JSON', () => {
    sls('bad', '{invalid}');
    expect(gll('bad')).toBeNull();
  });
});

describe('token/user management', () => {
  beforeEach(() => { localStorage.clear(); });

  it('gt/st should round-trip token', () => {
    st('my-jwt-token');
    expect(gt()).toBe('my-jwt-token');
  });

  it('gt should return null initially', () => {
    expect(gt()).toBeNull();
  });

  it('gu/su should round-trip user object', () => {
    const user = { id: 1, name: 'Test', email: 'test@test.com' };
    su(user);
    expect(gu()).toEqual(user);
  });

  it('ct should clear all eng_ prefixed keys', () => {
    st('token');
    su({ id: 1 });
    sll('done', [1, 2, 3]);
    ct();
    expect(gt()).toBeNull();
    expect(gu()).toBeNull();
    expect(gll('done')).toBeNull();
  });
});

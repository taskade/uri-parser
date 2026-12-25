// parse-url.test.ts
import { describe, expect, it } from 'vitest';

import { parseUri, parseUrl, preprocessUri, UrlError } from './index.js';

describe('parseUrl', () => {
  it('should normalize scheme and host casing', () => {
    const url = parseUrl('HTTP://ExAmPlE.COM/Path');
    expect(url).toEqual({
      kind: 'absolute',
      scheme: 'http',
      authority: { host: 'example.com' },
      path: '/Path',
    });
  });

  it('should strip default ports for known schemes', () => {
    const url = parseUrl('https://example.com:443/path');
    expect(url).toEqual({
      kind: 'absolute',
      scheme: 'https',
      authority: { host: 'example.com' },
      path: '/path',
    });
  });

  it('should normalize numeric port strings', () => {
    const url = parseUrl('http://example.com:0080/path');
    expect(url).toEqual({
      kind: 'absolute',
      scheme: 'http',
      authority: { host: 'example.com' },
      path: '/path',
    });
  });

  it('should preserve non-default ports', () => {
    const url = parseUrl('http://example.com:8080/path');
    expect(url).toEqual({
      kind: 'absolute',
      scheme: 'http',
      authority: { host: 'example.com', port: '8080' },
      path: '/path',
    });
  });

  it('should normalize network-path URLs', () => {
    const url = parseUrl('//EXAMPLE.COM/path');
    expect(url).toEqual({
      kind: 'network-path',
      authority: { host: 'example.com' },
      path: '/path',
    });
  });

  it('should normalize host-path URLs', () => {
    const url = parseUrl('localhost:3000/path');
    expect(url).toEqual({
      kind: 'host-path',
      authority: { host: 'localhost', port: '3000' },
      path: '/path',
    });
  });

  it('should throw on absolute URLs without authority', () => {
    expect(() => parseUrl('mailto:user@example.com')).toThrow(UrlError);
  });

  it('should throw on relative paths', () => {
    expect(() => parseUrl('path/to/resource')).toThrow(UrlError);
  });

  it('should reject non-numeric ports', () => {
    expect(() => parseUrl('http://example.com:abc/path')).toThrow(UrlError);
  });

  it('should reject out-of-range ports', () => {
    expect(() => parseUrl('http://example.com:99999/path')).toThrow(UrlError);
  });

  describe('whitespace', () => {
    it.each([
      ['a second host after a space', 'https://example.com evil.example/path'],
      ['a tab inside the host', 'https://example.com\t.evil.example/'],
      ['a line feed inside the host', 'https://example.com\n.evil.example/'],
      ['a CRLF and a second line', 'https://example.com/\r\nX-Header: 1'],
      ['a no-break space', 'https://example.com\u00a0evil.example/'],
      ['a space inside the path', 'https://example.com/a b'],
      ['a space inside the query', 'https://example.com?q=hello world'],
      ['a space inside the fragment', 'https://example.com#a b'],
      ['text after a network-path URL', '//example.com evil.example'],
      ['text after a host-path URL', 'example.com/path evil.example'],
    ])('should reject %s', (_name, input) => {
      expect(() => parseUrl(input)).toThrow(UrlError);
    });

    it('should report the position of the whitespace', () => {
      expect(() => parseUrl('https://example.com evil.example/path')).toThrow(
        'URL must not contain whitespace at position 19',
      );
    });

    it('should accept trailing whitespace', () => {
      const expected = parseUrl('https://example.com/path');
      expect(parseUrl('https://example.com/path  ')).toEqual(expected);
      expect(parseUrl('https://example.com/path\r\n')).toEqual(expected);
    });

    it('should reject leading whitespace', () => {
      expect(() => parseUrl(' https://example.com')).toThrow('Input does not represent a URL');
    });

    it('should accept inner spaces after preprocessUri', () => {
      expect(parseUrl(preprocessUri(' https://example.com/a b ')).path).toBe('/a%20b');
    });

    it('should not change parseUri, which stops at the first whitespace character', () => {
      expect(parseUri('https://example.com evil.example/path').authority?.host.text).toBe(
        'example.com',
      );
    });
  });
});

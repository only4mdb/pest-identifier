import { describe, expect, it } from 'vitest';

import { testAppConfig } from '../../../shared/config/app-config.fixture';
import { InvalidInputError } from '../../../shared/domain/domain-error';
import { ImageSourceResolver } from './image-source.resolver';

const resolver = new ImageSourceResolver(testAppConfig());

const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const WEBP = Buffer.concat([
  Buffer.from('RIFF', 'ascii'),
  Buffer.from([0, 0, 0, 0]),
  Buffer.from('WEBP', 'ascii'),
  Buffer.from([0, 0, 0, 0]),
]);

describe('ImageSourceResolver', () => {
  describe('format detection', () => {
    it.each([
      ['png', PNG, 'image/png'],
      ['jpeg', JPEG, 'image/jpeg'],
      ['webp', WEBP, 'image/webp'],
    ])('accepts %s by magic bytes', (_name, bytes, expected) => {
      expect(resolver.fromBytes(bytes).mimeType).toBe(expected);
    });

    // The declared Content-Type is client-supplied and trivially spoofed, so
    // the bytes are what decide.
    it('rejects a non-image regardless of what the client claimed', () => {
      const text = Buffer.from('#!/bin/sh\nrm -rf /\n');
      expect(() => resolver.fromBytes(text)).toThrow(InvalidInputError);
      expect(() => resolver.fromBytes(text)).toThrow(/Could not recognise/i);
    });

    it('rejects empty input', () => {
      expect(() => resolver.fromBytes(Buffer.alloc(0))).toThrow(/no data/i);
    });

    it('enforces the size cap', () => {
      const oversized = Buffer.concat([PNG, Buffer.alloc(2048)]);
      expect(() => resolver.fromBytes(oversized)).toThrow(/limit is 1024/);
    });

    it('rejects a format that is real but not on the allow-list', () => {
      const restricted = new ImageSourceResolver(
        testAppConfig({
          upload: { maxBytes: 1024, allowedMimeTypes: ['image/png'] },
        }),
      );

      expect(() => restricted.fromBytes(JPEG)).toThrow(/not accepted/i);
    });
  });

  describe('base64 input', () => {
    it('decodes plain base64', () => {
      expect(resolver.fromBase64(PNG.toString('base64')).mimeType).toBe(
        'image/png',
      );
    });

    it('strips a data-URI prefix', () => {
      const encoded = `data:image/png;base64,${PNG.toString('base64')}`;
      expect(resolver.fromBase64(encoded).mimeType).toBe('image/png');
    });
  });

  // Without these checks `imageUrl` is a server-side request forgery hole: the
  // caller could make this service fetch internal addresses and return the body.
  describe('remote URL guards', () => {
    it.each([
      ['cloud metadata', 'http://169.254.169.254/latest/meta-data/'],
      ['loopback', 'http://127.0.0.1:5432/'],
      ['private 10/8', 'http://10.0.0.5/x.png'],
      ['private 192.168/16', 'http://192.168.1.1/x.png'],
      ['private 172.16/12', 'http://172.16.0.1/x.png'],
      ['carrier-grade NAT', 'http://100.64.0.1/x.png'],
      ['all-zeros', 'http://0.0.0.0/x.png'],
      ['IPv6 loopback', 'http://[::1]/x.png'],
    ])('refuses %s', async (_name, url) => {
      await expect(resolver.fromUrl(url)).rejects.toThrow(/public address/i);
    });

    it.each([
      ['ftp', 'ftp://example.com/x.png'],
      ['file', 'file:///etc/passwd'],
    ])('refuses the %s scheme', async (_name, url) => {
      await expect(resolver.fromUrl(url)).rejects.toThrow(
        /must use http or https|not a valid URL/i,
      );
    });

    it('rejects a malformed URL', async () => {
      await expect(resolver.fromUrl('nonsense')).rejects.toThrow(
        InvalidInputError,
      );
    });
  });
});

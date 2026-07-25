"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageSourceResolver = void 0;
const promises_1 = require("node:dns/promises");
const node_net_1 = require("node:net");
const common_1 = require("@nestjs/common");
const app_config_1 = require("../../../shared/config/app-config");
const domain_error_1 = require("../../../shared/domain/domain-error");
/**
 * Magic-byte signatures. A client-supplied Content-Type is just a string and is
 * trivially spoofed, so the declared type is never trusted on its own — the
 * bytes decide what this actually is.
 */
const SIGNATURES = [
    {
        mime: 'image/jpeg',
        test: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    },
    {
        mime: 'image/png',
        test: (b) => b.length > 8 &&
            b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    },
    {
        mime: 'image/webp',
        test: (b) => b.length > 12 &&
            b.subarray(0, 4).toString('ascii') === 'RIFF' &&
            b.subarray(8, 12).toString('ascii') === 'WEBP',
    },
];
let ImageSourceResolver = class ImageSourceResolver {
    config;
    constructor(config) {
        this.config = config;
    }
    /** Validates uploaded bytes against the size cap and the allow-list. */
    fromBytes(bytes) {
        if (bytes.length === 0) {
            throw new domain_error_1.InvalidInputError('EMPTY_IMAGE', 'The image contained no data.');
        }
        if (bytes.length > this.config.upload.maxBytes) {
            throw new domain_error_1.InvalidInputError('IMAGE_TOO_LARGE', `Image is ${bytes.length} bytes; the limit is ${this.config.upload.maxBytes}.`);
        }
        const detected = SIGNATURES.find((signature) => signature.test(bytes));
        if (!detected) {
            throw new domain_error_1.InvalidInputError('UNSUPPORTED_IMAGE_FORMAT', `Could not recognise this file as an image. Supported formats: ${this.config.upload.allowedMimeTypes.join(', ')}.`);
        }
        if (!this.config.upload.allowedMimeTypes.includes(detected.mime)) {
            throw new domain_error_1.InvalidInputError('UNSUPPORTED_IMAGE_FORMAT', `${detected.mime} is not accepted. Supported formats: ${this.config.upload.allowedMimeTypes.join(', ')}.`);
        }
        return { bytes, mimeType: detected.mime };
    }
    fromBase64(encoded) {
        // Tolerate a data-URI prefix; people paste them constantly.
        const payload = encoded.replace(/^data:[^;]+;base64,/, '');
        const bytes = Buffer.from(payload, 'base64');
        if (bytes.length === 0) {
            throw new domain_error_1.InvalidInputError('INVALID_BASE64', 'imageBase64 did not decode to any data.');
        }
        return this.fromBytes(bytes);
    }
    /**
     * Fetches a remote image.
     *
     * The URL comes from the caller, so this is a server-side request forgery
     * surface: without a check, `imageUrl` could be pointed at localhost, a
     * private subnet, or a cloud metadata endpoint and this service would happily
     * fetch it and return the contents. Hence the address check below, and
     * `redirect: 'error'` so a public URL cannot 302 its way somewhere private.
     */
    async fromUrl(rawUrl) {
        const url = this.parseUrl(rawUrl);
        await this.assertPublicAddress(url.hostname);
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.config.inference.timeoutMs);
        try {
            const response = await fetch(url, {
                signal: controller.signal,
                redirect: 'error',
                headers: { Accept: 'image/*' },
            });
            if (!response.ok) {
                throw new domain_error_1.InvalidInputError('IMAGE_FETCH_FAILED', `Could not download the image (HTTP ${response.status}).`);
            }
            const declaredLength = Number(response.headers.get('content-length') ?? 0);
            if (declaredLength > this.config.upload.maxBytes) {
                throw new domain_error_1.InvalidInputError('IMAGE_TOO_LARGE', `Remote image is ${declaredLength} bytes; the limit is ${this.config.upload.maxBytes}.`);
            }
            const bytes = Buffer.from(await response.arrayBuffer());
            return this.fromBytes(bytes);
        }
        catch (error) {
            if (error instanceof domain_error_1.InvalidInputError)
                throw error;
            const aborted = error instanceof Error && error.name === 'AbortError';
            throw new domain_error_1.InvalidInputError('IMAGE_FETCH_FAILED', aborted
                ? 'Timed out downloading the image.'
                : 'Could not download the image from the supplied URL.');
        }
        finally {
            clearTimeout(timeout);
        }
    }
    parseUrl(rawUrl) {
        let url;
        try {
            url = new URL(rawUrl);
        }
        catch {
            throw new domain_error_1.InvalidInputError('INVALID_IMAGE_URL', 'imageUrl is not a valid URL.');
        }
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            throw new domain_error_1.InvalidInputError('INVALID_IMAGE_URL', 'imageUrl must use http or https.');
        }
        return url;
    }
    async assertPublicAddress(hostname) {
        // URL.hostname keeps the brackets on IPv6 literals ("[::1]"), which isIP()
        // does not recognise. Without stripping them, an IPv6 literal would skip
        // the address check entirely and fall through to a DNS lookup.
        const host = hostname.startsWith('[') && hostname.endsWith(']')
            ? hostname.slice(1, -1)
            : hostname;
        const addresses = (0, node_net_1.isIP)(host)
            ? [host]
            : await (0, promises_1.lookup)(host, { all: true })
                .then((entries) => entries.map((entry) => entry.address))
                .catch(() => {
                throw new domain_error_1.InvalidInputError('INVALID_IMAGE_URL', `Could not resolve the host "${host}".`);
            });
        if (addresses.length === 0 || addresses.some(isPrivateAddress)) {
            throw new domain_error_1.InvalidInputError('BLOCKED_IMAGE_URL', 'imageUrl must point at a public address. Private, loopback and link-local ranges are refused.');
        }
    }
};
exports.ImageSourceResolver = ImageSourceResolver;
exports.ImageSourceResolver = ImageSourceResolver = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(app_config_1.APP_CONFIG)),
    __metadata("design:paramtypes", [Object])
], ImageSourceResolver);
function isPrivateAddress(address) {
    if ((0, node_net_1.isIP)(address) === 6) {
        const normalised = address.toLowerCase();
        // ::1 loopback, fc00::/7 unique-local, fe80::/10 link-local.
        if (normalised === '::1' || normalised === '::')
            return true;
        if (/^f[cd]/.test(normalised))
            return true;
        if (/^fe[89ab]/.test(normalised))
            return true;
        // IPv4-mapped, e.g. ::ffff:127.0.0.1
        const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(normalised);
        return mapped?.[1] ? isPrivateAddress(mapped[1]) : false;
    }
    const octets = address.split('.').map(Number);
    if (octets.length !== 4 || octets.some((o) => !Number.isInteger(o))) {
        return true;
    }
    const [a = 0, b = 0] = octets;
    return (a === 0 || // 0.0.0.0/8
        a === 10 || // private
        a === 127 || // loopback
        (a === 169 && b === 254) || // link-local, includes cloud metadata 169.254.169.254
        (a === 172 && b >= 16 && b <= 31) || // private
        (a === 192 && b === 168) || // private
        (a === 100 && b >= 64 && b <= 127) || // carrier-grade NAT
        a >= 224 // multicast and reserved
    );
}
//# sourceMappingURL=image-source.resolver.js.map
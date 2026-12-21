import { readdirSync } from 'node:fs';
import { isIP } from 'node:net';
import { join } from 'node:path';
import type { Connect, Plugin } from 'vite';

const contentPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "script-src-attr 'none'",
  // Framer Motion and React use style attributes for the existing animations.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "style-src-elem 'self' https://fonts.googleapis.com",
  "style-src-attr 'unsafe-inline'",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
  'frame-src https://maps.google.com https://www.google.com',
  "object-src 'none'",
  "worker-src 'none'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

export const previewSecurityHeaders = {
  'Content-Security-Policy': contentPolicy,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '0',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), clipboard-read=(), clipboard-write=(self)',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
};

const productionHeaders = {
  ...previewSecurityHeaders,
  'Content-Security-Policy': `${contentPolicy}; upgrade-insecure-requests`,
  'Strict-Transport-Security': 'max-age=31536000',
};

export const privateDevFiles = [
  '.env', '.env.*', '.dev.vars', '.dev.vars.*', '**/.wrangler/**', '*.{crt,pem,key,p12,pfx,jks,keystore}', '**/.git/**',
  '**/.aws/**', '**/.ssh/**', '**/.secrets/**', '**/.codex/**', '**/.agents/**',
  '**/.npmrc', '**/credentials.json', '**/*.log', '**/*.tsbuildinfo', '**/node_modules/.cache/**',
];

function localNetwork(address?: string) {
  const ip = address?.replace(/^::ffff:/i, '').split('%')[0] ?? '';
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    return a === 127 || a === 10 || (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254) ||
      (a === 100 && b >= 64 && b <= 127);
  }
  return isIP(ip) === 6 && (ip === '::1' || /^(?:fc|fd|fe[89ab])/i.test(ip));
}

const localReadOnly: Connect.NextHandleFunction = (request, response, next) => {
  if (!localNetwork(request.socket.remoteAddress)) {
    response.statusCode = 403;
    response.end('Local network preview only.');
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.statusCode = 405;
    response.setHeader('Allow', 'GET, HEAD');
    response.end('Read-only website preview.');
    return;
  }
  let path: string;
  try { path = decodeURIComponent((request.url ?? '').split('?')[0]); }
  catch {
    response.statusCode = 400;
    response.end('Invalid request path.');
    return;
  }
  if (path === '/__open-in-editor' || path.startsWith('/__open-in-editor/')) {
    response.statusCode = 403;
    response.end('Editor access is disabled.');
    return;
  }
  next();
};

function assertPublicAssetsSafe(directory: string) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isSymbolicLink() || /^(?:\.env(?:\.|$)|\.dev\.vars(?:\.|$)|\.wrangler$|\.npmrc$|\.git$|\.aws$|\.ssh$|\.secrets$|credentials\.json$|id_(?:rsa|ed25519|ecdsa|dsa)$)/i.test(entry.name) || /\.(?:pem|key|p12|pfx|jks|keystore)$/i.test(entry.name)) {
      throw new Error(`Private or linked file in the deployment's public assets: ${path}`);
    }
    if (entry.isDirectory()) assertPublicAssetsSafe(path);
  }
}

export function siteSecurity(): Plugin {
  let publicDirectory = '';
  return {
    name: 'chai-chapter-security',
    enforce: 'pre',
    configResolved(config) { publicDirectory = config.publicDir; },
    configureServer(server) { server.middlewares.use(localReadOnly); },
    configurePreviewServer(server) { server.middlewares.use(localReadOnly); },
    buildStart() { if (publicDirectory) assertPublicAssetsSafe(publicDirectory); },
    generateBundle() {
      // Cloudflare Pages reads this file from the production build directory.
      const rules = [
        '/*',
        ...Object.entries(productionHeaders).map(([name, value]) => `  ${name}: ${value}`),
        '',
        '/assets/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '',
        'https://:project.pages.dev/*',
        '  X-Robots-Tag: noindex',
        '',
        'https://:version.:project.pages.dev/*',
        '  X-Robots-Tag: noindex',
        '',
      ];
      this.emitFile({ type: 'asset', fileName: '_headers', source: rules.join('\n') });
    },
  };
}

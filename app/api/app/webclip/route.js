import fs from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-dynamic';

const TOP_UUID = '6F1C2D3A-4B5C-4D6E-8F90-1234567890AB';
const CLIP_UUID = '7A2D3E4B-5C6D-4E7F-9A01-234567890ABC';

function firstHeader(value) {
  return String(value || '').split(',')[0].trim();
}

function requestOrigin(req) {
  let fallback = '';
  try {
    fallback = new URL(req.url).origin;
  } catch {}

  const proto = firstHeader(req.headers.get('x-forwarded-proto')).toLowerCase();
  const host = firstHeader(req.headers.get('x-forwarded-host')) || firstHeader(req.headers.get('host'));
  const safeProto = proto === 'http' || proto === 'https' ? proto : '';
  const safeHost = host.length <= 255 && /^[a-z0-9.\-:[\]]+$/i.test(host) ? host : '';

  if (safeProto && safeHost) return `${safeProto}://${safeHost}`;
  return fallback || String(process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '') || 'https://clocklify.site';
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readIcon() {
  const candidates = [
    path.join(process.cwd(), 'public', 'brand', 'emotradex-webclip-180.png'),
    path.join(process.cwd(), '.next', 'standalone', 'public', 'brand', 'emotradex-webclip-180.png'),
  ];
  for (const file of candidates) {
    try {
      if (fs.existsSync(file)) return fs.readFileSync(file).toString('base64');
    } catch {}
  }
  return '';
}

function buildProfile(url, icon) {
  const iconEntry = icon
    ? `\n\t\t\t<key>Icon</key>\n\t\t\t<data>${icon}</data>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>PayloadContent</key>
\t<array>
\t\t<dict>
\t\t\t<key>PayloadType</key>
\t\t\t<string>com.apple.webClip.managed</string>
\t\t\t<key>PayloadIdentifier</key>
\t\t\t<string>com.emotradex.webclip.profile</string>
\t\t\t<key>PayloadUUID</key>
\t\t\t<string>${CLIP_UUID}</string>
\t\t\t<key>PayloadVersion</key>
\t\t\t<integer>1</integer>
\t\t\t<key>PayloadDisplayName</key>
\t\t\t<string>EmotradeX</string>
\t\t\t<key>PayloadOrganization</key>
\t\t\t<string>EmotradeX</string>
\t\t\t<key>URL</key>
\t\t\t<string>${xmlEscape(url)}</string>
\t\t\t<key>Label</key>
\t\t\t<string>EmotradeX</string>
\t\t\t<key>IsFullScreen</key>
\t\t\t<true/>
\t\t\t<key>Precomposed</key>
\t\t\t<true/>${iconEntry}
\t\t</dict>
\t</array>
\t<key>PayloadDescription</key>
\t<string>Adds the EmotradeX app to your Home Screen.</string>
\t<key>PayloadDisplayName</key>
\t<string>EmotradeX</string>
\t<key>PayloadIdentifier</key>
\t<string>com.emotradex.webclip</string>
\t<key>PayloadOrganization</key>
\t<string>EmotradeX</string>
\t<key>PayloadType</key>
\t<string>Configuration</string>
\t<key>PayloadUUID</key>
\t<string>${TOP_UUID}</string>
\t<key>PayloadVersion</key>
\t<integer>1</integer>
</dict>
</plist>
`;
}

export async function GET(req) {
  const origin = requestOrigin(req);
  const profile = buildProfile(`${origin}/app`, readIcon());

  return new Response(profile, {
    status: 200,
    headers: {
      'Content-Type': 'application/x-apple-aspen-config',
      'Content-Disposition': 'attachment; filename="EmotradeX-webclip.mobileconfig"',
      'Content-Length': String(Buffer.byteLength(profile)),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

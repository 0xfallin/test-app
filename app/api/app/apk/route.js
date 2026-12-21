import fs from 'node:fs';
import path from 'node:path';
import { handle } from '../../../../lib/http.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const candidates = [
      path.join(process.cwd(), 'public', 'downloads', 'EmotradeX-1.0.1.apk'),
      path.join(process.cwd(), '.next', 'standalone', 'public', 'downloads', 'EmotradeX-1.0.1.apk'),
    ];
    const file = candidates.find((p) => fs.existsSync(p));
    if (!file) return new Response(JSON.stringify({ error: 'Installer is not available right now.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
    const buf = fs.readFileSync(file);
    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="EmotradeX-1.0.1.apk"',
        'Content-Length': String(buf.length),
        'Cache-Control': 'no-store',
      },
    });
  });
}

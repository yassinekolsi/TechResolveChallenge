const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

function readEnvValue(filePath, key) {
  const text = fs.readFileSync(filePath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.trim().startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx < 0) continue;
    const k = line.slice(0, idx).trim();
    let v = line.slice(idx + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (k === key) return v;
  }
  return '';
}

async function main() {
  const envPath = path.join(process.cwd(), '.env');
  const dbUrl = readEnvValue(envPath, 'DATABASE_URL');
  if (!dbUrl) {
    console.log('SMOKE_ERR=DATABASE_URL missing in .env');
    return;
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrl } },
  });
  try {
    const device = await prisma.device.findFirst({ select: { id: true } });
    if (!device) {
      console.log('NO_DEVICE');
      return;
    }

    console.log(`DEVICE_ID=${device.id}`);

    const port = process.env.NEXT_PORT || '3001';
    const url = `http://localhost:${port}/api/alerts`;
    const payload = {
      type: 'SAFETY',
      severity: 'CRITICAL',
      location: 'SmokeTest Camera',
      confidence: 0.92,
      timestamp: new Date().toISOString(),
      deviceId: device.id,
      description: 'Smoke test insert from script',
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const body = await response.text();
    console.log(`API_STATUS=${response.status}`);
    console.log(`API_BODY=${body}`);
  } catch (err) {
    console.log(`SMOKE_ERR=${err.message}`);
  } finally {
    await prisma.$disconnect();
  }
}

main();

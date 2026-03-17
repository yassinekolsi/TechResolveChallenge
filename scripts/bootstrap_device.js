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
  if (!fs.existsSync(envPath)) {
    console.log('ERR_MISSING_ENV');
    process.exit(1);
  }

  const dbUrl = readEnvValue(envPath, 'DATABASE_URL');
  if (!dbUrl) {
    console.log('ERR_MISSING_DATABASE_URL');
    process.exit(1);
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrl } },
  });

  try {
    let device = await prisma.device.findFirst({ select: { id: true } });
    if (!device) {
      const location = await prisma.location.create({
        data: {
          name: 'Auto Seeded Location',
          zone_type: 'INDOOR',
        },
      });

      device = await prisma.device.create({
        data: {
          location_id: location.id,
          ip_address: 'local-camera',
          is_active: true,
        },
        select: { id: true },
      });
      console.log('CREATED_DEVICE=' + device.id);
    } else {
      console.log('FOUND_DEVICE=' + device.id);
    }
  } catch (err) {
    console.log('ERR_DB=' + err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

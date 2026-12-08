import { hashPassword } from '../api/_lib/auth.js';
import { getDbAdapter } from '../api/_lib/db/index.js';

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@indoluxsupply.id';
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Administrator IndoLux';

  const db = getDbAdapter();
  await db.ensureSchema();
  const { seededProducts } = await db.seedInitialData();
  console.log(`Schema siap. Produk awal ditambahkan: ${seededProducts}`);

  const adminCount = await db.countAdmins();
  if (adminCount === 0) {
    if (!password || password.length < 8) {
      console.log('Lewati pembuatan admin: set ADMIN_PASSWORD (min 8 karakter) untuk membuat akun admin pertama.');
    } else {
      const passwordHash = hashPassword(password);
      const admin = await db.createAdmin({ name, email, passwordHash, role: 'superadmin' });
      console.log(`Akun admin pertama dibuat: ${admin.email}`);
    }
  } else {
    console.log(`Sudah terdapat ${adminCount} akun admin di database.`);
  }
}

main().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});

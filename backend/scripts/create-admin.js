// Creates or updates an admin account that signs in with a username.
// The password is read from the NEW_ADMIN_PASSWORD environment variable
// (never from argv, so it does not end up in shell history or `ps`).
//
//   NEW_ADMIN_PASSWORD='...' node scripts/create-admin.js --username axmadjonov [--name "Ism"] [--email a@b.uz]
import bcrypt from 'bcryptjs';
import pool from '../src/db/pool.js';
import {migrate} from '../src/db/migrate.js';
const USERNAME_RE = /^[a-zA-Z0-9_.]{3,30}$/;  // same rule as routes/auth.js

const arg = name => {
  const i = process.argv.indexOf('--' + name);
  return i > -1 ? process.argv[i + 1] : undefined;
};

const username = arg('username');
const name = arg('name') || username;
const email = (arg('email') || `${username}@admin.lingualevel.local`).toLowerCase();
const password = process.env.NEW_ADMIN_PASSWORD || '';

if (!username || !USERNAME_RE.test(username)) {
  console.error('--username kerak: 3-30 belgi, faqat harf, raqam, "_" va "."');
  process.exit(1);
}
if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
  console.error('NEW_ADMIN_PASSWORD: kamida 8 belgi, kichik va katta harf hamda raqam bo\'lishi kerak');
  process.exit(1);
}

try {
  await migrate();
  const hash = await bcrypt.hash(password, 12);
  const existing = await pool.query('SELECT id FROM users WHERE LOWER(username)=LOWER($1)', [username]);
  if (existing.rows.length) {
    await pool.query("UPDATE users SET password=$1, role='admin', updated_at=NOW() WHERE id=$2", [hash, existing.rows[0].id]);
    console.log(`Admin yangilandi: ${username} (id ${existing.rows[0].id})`);
  } else {
    const {rows} = await pool.query(
      "INSERT INTO users(email,username,password,name,role) VALUES($1,$2,$3,$4,'admin') RETURNING id",
      [email, username, hash, name]
    );
    console.log(`Admin yaratildi: ${username} (id ${rows[0].id})`);
  }
  await pool.end();
} catch (e) {
  console.error('Xatolik:', e.message);
  process.exit(1);
}

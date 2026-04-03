/**
 * Ensures default admin user exists (admin@admin.com / admin).
 * Called on server startup so admin can log in directly.
 */

import User from '../models/User.js';

const DEFAULT_ADMIN_EMAIL = 'admin@admin.com';
const DEFAULT_ADMIN_PASSWORD = 'admin';
const DEFAULT_ADMIN_NAME = 'Admin';

export async function ensureAdminUser() {
  try {
    const existing = await User.findOne({ email: DEFAULT_ADMIN_EMAIL });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
      }
      return;
    }
    await User.create({
      name: DEFAULT_ADMIN_NAME,
      email: DEFAULT_ADMIN_EMAIL,
      password: DEFAULT_ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log(`✅ Default admin created: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}`);
  } catch (err) {
    console.warn('⚠️ Could not ensure admin user:', err.message);
  }
}

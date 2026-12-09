/* eslint-disable no-console */
import config from '../config';
import { USER_ROLE } from '../modules/user/user.constant';
import { User } from '../modules/user/user.model';

const seedAdmin = async () => {
  // Synchronize Mongoose schema indexes (removes stale legacy indexes like id_1, phone_1)
  try {
    await User.syncIndexes();
  } catch {
    // Collection may not exist yet on a brand-new database
  }

  const adminEmail = config.super_admin.email?.toLowerCase().trim();
  const adminPassword = config.super_admin.password;

  if (!adminEmail || !adminPassword) {
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: config.super_admin.name || 'Electro Super Admin',
      email: adminEmail,
      password: adminPassword,
      role: USER_ROLE.admin,
      authProvider: 'local',
      status: 'active',
      isEmailVerified: true,
    });
    console.log(`Super Admin seeded successfully: ${adminEmail}`);
  } else if (existingAdmin.role !== USER_ROLE.admin) {
    await User.findByIdAndUpdate(existingAdmin._id, {
      role: USER_ROLE.admin,
      isEmailVerified: true,
    });
  }
};

export default seedAdmin;

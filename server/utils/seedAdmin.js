import User from "../models/User.js";

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    return;
  }

  await User.create({
    name: "DevLog Admin",
    username: "devlog-admin",
    email: adminEmail,
    password: adminPassword,
    role: "admin",
    bio: "Platform administrator for DevLog.",
  });
};

export default seedAdmin;

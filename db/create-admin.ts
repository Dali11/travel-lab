import { getDb } from "./index";
import { users } from "./schema";
import { hashPassword } from "../lib/password";

/**
 * Creates the admin account, or resets its password if it exists.
 *   ADMIN_PASSWORD="a long password" npm run admin:create -- yourname
 */
async function main() {
  const username = process.argv[2] ?? "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("Set ADMIN_PASSWORD to the password you want, then run this again.");
  const passwordHash = hashPassword(password);
  await getDb()
    .insert(users)
    .values({ username, passwordHash, role: "admin" })
    .onConflictDoUpdate({ target: users.username, set: { passwordHash, role: "admin", updatedAt: new Date() } });
  console.log(`Admin account "${username}" is ready. Sign in at /admin/login.`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);

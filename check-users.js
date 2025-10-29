// Quick script to check user data
import { db } from "./server/db.ts";
import { users } from "./shared/schema.ts";
import { eq } from "drizzle-orm";

async function checkUsers() {
  try {
    const allUsers = await db.select().from(users).limit(5);
    console.log("Users in database:");
    allUsers.forEach(user => {
      console.log({
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive
      });
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    process.exit(0);
  }
}

checkUsers();

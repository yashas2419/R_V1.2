// Add this temporary endpoint to your server routes
// Remove after running the migration!

import { sql } from "drizzle-orm";
import { altDb } from './alt-db.js';
import { altStorage } from './alt-storage.js';

export function registerTempMigrationRoutes(app: any) {
  app.get('/migrate-staff-role', async (req: any, res: any) => {
    try {
      // Add 'staff' to the role enum
      await altDb.execute(sql`ALTER TYPE role ADD VALUE IF NOT EXISTS 'staff'`);

      // Update existing non-teaching staff users
      const result = await altDb.execute(sql`
        UPDATE users
        SET role = 'staff'
        WHERE id IN (
          SELECT u.id
          FROM users u
          INNER JOIN non_teaching_staff nts ON u.id = nts.user_id
          WHERE u.role = 'admin'
        )
      `);

      res.json({
        success: true,
        message: `Migration completed! Updated ${result.rowCount || 0} users.`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
}

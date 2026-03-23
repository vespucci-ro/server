import { sequelize } from './src/server/database/index';

async function fix() {
    try {
        await sequelize.query('ALTER TABLE "phone_settings" ADD COLUMN IF NOT EXISTS "scale" INTEGER NOT NULL DEFAULT 100;');
        console.log("Column added successfully!");
    } catch (e) {
        console.error("Error:", e);
    } finally {
        process.exit(0);
    }
}
fix();

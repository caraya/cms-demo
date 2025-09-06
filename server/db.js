// ========== File: server/db.js (Updated) ==========
import pg from 'pg';
const { Pool } = pg;

// Export the pool directly for transaction management
export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  connectionTimeoutMillis: 5000,
});

// Export a query function for simple, single queries
export const query = (text, params) => pool.query(text, params);

// Export the connection test function
export const testConnection = async () => {
    let client;
    try {
        client = await pool.connect();
        console.log('✅ Database connection successful.');
        if (client) {
          client.release();
        }
    } catch (err) {
        console.error('❌ Database connection failed. Please check your .env file and ensure your PostgreSQL server is running.');
        console.error(err.stack);
        process.exit(1);
    }
};
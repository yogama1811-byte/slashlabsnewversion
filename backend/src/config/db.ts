import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || '192.168.31.184',
    user: process.env.DB_USER || 'company_site',
    password: process.env.DB_PASSWORD || 'Company@123',
    database: process.env.DB_NAME || 'company_site',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'tzb',
  password: process.env.DB_PASSWORD || 'tzb123456',
  database: process.env.DB_NAME || 'tzb_care',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true,
  // MySQL 8 默认 caching_sha2_password，容器网络内非 TLS 连接需要允许获取服务端公钥
  allowPublicKeyRetrieval: true
});

/**
 * 启动时等待数据库就绪（compose 里虽然有 healthcheck，这里再兜底一次）
 */
async function waitForDb(retries = 30, delayMs = 2000) {
  for (let i = 1; i <= retries; i++) {
    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      return true;
    } catch (err) {
      console.log(`[db] 等待数据库就绪 ${i}/${retries}: ${err.code || err.message}`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  throw new Error('数据库连接失败，请检查 DB_HOST / DB_PORT / 账号配置');
}

module.exports = { pool, waitForDb };

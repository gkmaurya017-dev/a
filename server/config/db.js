import mysql from 'mysql2/promise';

let pool = null;

export async function getPool() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'gk$123',
    database: process.env.MYSQL_DATABASE || 'stockriskai',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

  return pool;
}

export async function initializeDatabase() {
  // First create database if not exists
  const tempPool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'gk$123',
    waitForConnections: true,
    connectionLimit: 2,
  });

  const conn = await tempPool.getConnection();
  try {
    await conn.query('CREATE DATABASE IF NOT EXISTS stockriskai');
    await conn.query('USE stockriskai');

    // Create tables
    await conn.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ticker VARCHAR(10) NOT NULL UNIQUE,
        name VARCHAR(255),
        sector VARCHAR(100),
        industry VARCHAR(200),
        exchange_name VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_ticker (ticker)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS risk_assessments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_id INT,
        ticker VARCHAR(10) NOT NULL,
        company_name VARCHAR(255),
        user_id VARCHAR(128),
        risk_score INT NOT NULL,
        risk_class VARCHAR(20) NOT NULL,
        factors_json JSON,
        ratios_json JSON,
        recommendations_json JSON,
        model_version VARCHAR(20) DEFAULT 'v1.0',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ticker (ticker),
        INDEX idx_user (user_id),
        INDEX idx_created (created_at),
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS watchlist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        ticker VARCHAR(10) NOT NULL,
        company_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_ticker (user_id, ticker),
        INDEX idx_user (user_id)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS financial_cache (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ticker VARCHAR(10) NOT NULL,
        data_type VARCHAR(50) NOT NULL,
        data_json JSON,
        fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP,
        UNIQUE KEY unique_ticker_type (ticker, data_type),
        INDEX idx_expires (expires_at)
      )
    `);

    console.log('   Tables: companies, risk_assessments, watchlist, financial_cache');
  } finally {
    conn.release();
    await tempPool.end();
  }

  // Initialize the main pool
  await getPool();
}

export async function query(sql, params = []) {
  const p = await getPool();
  const [rows] = await p.execute(sql, params);
  return rows;
}

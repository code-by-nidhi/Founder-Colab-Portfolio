import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

// Call requests in MySQL. Connection details come from .env.local (see .env.example).
// The database and the table are created automatically the first time they are needed.
export type Enquiry = { name: string; phone: string; topic: string; message: string; createdAt: Date };
export type SavedEnquiry = Enquiry & { id: number };

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS call_requests (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    created_at DATETIME NOT NULL,
    name VARCHAR(80) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    topic VARCHAR(100) NOT NULL,
    message VARCHAR(500) NOT NULL DEFAULT '',
    in_excel TINYINT(1) NOT NULL DEFAULT 0
  ) CHARACTER SET utf8mb4`;

const errorCode = (e: unknown) => (e as { code?: string } | null)?.code;

// Kept on globalThis so hot reloads in development reuse the same connections.
const store = globalThis as unknown as { bookCallPool?: Promise<Pool> };

async function connect(): Promise<Pool> {
  const database = process.env.MYSQL_DATABASE || "founder_portfolio";
  if (!/^\w+$/.test(database)) throw new Error("MYSQL_DATABASE may only contain letters, numbers and _");
  const server = {
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    connectTimeout: 5000,
    charset: "utf8mb4",
    timezone: "+05:30", // dates are stored in Indian time
  };

  const pool = mysql.createPool({ ...server, database, connectionLimit: 5 });
  try {
    try {
      await pool.query(CREATE_TABLE);
    } catch (e) {
      if (errorCode(e) !== "ER_BAD_DB_ERROR") throw e;
      const admin = await mysql.createConnection(server);
      try {
        await admin.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4`);
      } finally {
        await admin.end();
      }
      await pool.query(CREATE_TABLE);
    }
    return pool;
  } catch (e) {
    await pool.end().catch(() => {});
    throw e;
  }
}

function getPool() {
  store.bookCallPool ??= connect().catch((e) => {
    store.bookCallPool = undefined; // try again on the next request
    throw e;
  });
  return store.bookCallPool;
}

/** Runs a query, recreating the database or table first if someone deleted it while the site was running. */
async function withPool<T>(run: (pool: Pool) => Promise<T>): Promise<T> {
  const pool = await getPool();
  try {
    return await run(pool);
  } catch (e) {
    if (!["ER_NO_SUCH_TABLE", "ER_BAD_DB_ERROR"].includes(errorCode(e) ?? "")) throw e;
    store.bookCallPool = undefined;
    pool.end().catch(() => {});
    return run(await getPool());
  }
}

export const insertEnquiry = (e: Enquiry) =>
  withPool(async (pool) => {
    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO call_requests (created_at, name, phone, topic, message) VALUES (?, ?, ?, ?, ?)",
      [e.createdAt, e.name, e.phone, e.topic, e.message]
    );
    return result.insertId;
  });

/** Requests that have not been written to the Excel sheet yet. */
export const enquiriesNotInExcel = () =>
  withPool(async (pool) => {
    const [rows] = await pool.query<(RowDataPacket & SavedEnquiry)[]>(
      "SELECT id, created_at AS createdAt, name, phone, topic, message FROM call_requests WHERE in_excel = 0 ORDER BY id"
    );
    return rows;
  });

export const markInExcel = (ids: number[]) =>
  withPool((pool) => pool.query("UPDATE call_requests SET in_excel = 1 WHERE id IN (?)", [ids]));

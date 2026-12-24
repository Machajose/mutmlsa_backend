// models/Update.js — Trends (diagnostics & medicine) and Opportunities.
import pool from "../config/db.js";

let ready = null;
function ensureTable() {
  if (!ready) {
    ready = pool
      .query(
        `CREATE TABLE IF NOT EXISTS updates (
          id SERIAL PRIMARY KEY,
          kind TEXT NOT NULL,              -- 'trend' | 'opportunity'
          category TEXT,
          title TEXT NOT NULL,
          summary TEXT,
          link TEXT,
          source TEXT,
          deadline DATE,                   -- opportunities only (optional)
          pinned BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`
      )
      .catch((e) => {
        ready = null;
        throw e;
      });
  }
  return ready;
}

const TODAY = `(now() AT TIME ZONE 'Africa/Nairobi')::date`;

// Public: hides opportunities whose deadline has passed.
export async function listPublic() {
  await ensureTable();
  const r = await pool.query(
    `SELECT id, kind, category, title, summary, link, source,
            to_char(deadline, 'YYYY-MM-DD') AS deadline, pinned, created_at
     FROM updates
     WHERE kind = 'trend' OR deadline IS NULL OR deadline >= ${TODAY}
     ORDER BY pinned DESC, created_at DESC`
  );
  return r.rows;
}

// Admin: everything, including expired.
export async function listAll() {
  await ensureTable();
  const r = await pool.query(
    `SELECT id, kind, category, title, summary, link, source,
            to_char(deadline, 'YYYY-MM-DD') AS deadline, pinned, created_at
     FROM updates ORDER BY created_at DESC`
  );
  return r.rows;
}

export async function create(d) {
  await ensureTable();
  const r = await pool.query(
    `INSERT INTO updates (kind, category, title, summary, link, source, deadline, pinned)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [d.kind, d.category, d.title, d.summary, d.link, d.source, d.deadline, d.pinned]
  );
  return r.rows[0];
}

export async function update(id, d) {
  await ensureTable();
  const r = await pool.query(
    `UPDATE updates SET kind=$2, category=$3, title=$4, summary=$5, link=$6,
            source=$7, deadline=$8, pinned=$9 WHERE id=$1 RETURNING *`,
    [id, d.kind, d.category, d.title, d.summary, d.link, d.source, d.deadline, d.pinned]
  );
  return r.rows[0];
}

export async function remove(id) {
  await ensureTable();
  await pool.query(`DELETE FROM updates WHERE id = $1`, [id]);
}

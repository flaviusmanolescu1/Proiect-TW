import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaTranzactie } from "../validation.js";

const router = Router();

const SELECT_TRANZACTIE = `
  SELECT t.id, t.titlu, t.achitat, t.tip, t.categorie_id,
         c.nume AS categorie_nume, t.created_at
  FROM tranzactii t
  LEFT JOIN categorii c ON c.id = t.categorie_id
`;

function mapTranzactie(row) {
  return { ...row, achitat: Boolean(row.achitat) };
}

async function getTranzactie(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_TRANZACTIE} WHERE t.id = ? AND t.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapTranzactie(rows[0]) : null;
}

async function loadTranzactie(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const tranzactie = await getTranzactie(id, req.user.id);
  if (!tranzactie) {
    res.status(404).json({ error: "Tranzacția nu există" });
    return null;
  }
  return tranzactie;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_TRANZACTIE} WHERE t.user_id = ? ORDER BY t.achitat ASC, t.created_at DESC, t.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapTranzactie));
});

router.get("/:id", async (req, res) => {
  const tranzactie = await loadTranzactie(req, res);
  if (tranzactie) res.json(tranzactie);
});

router.post("/", async (req, res) => {
  const { erori, date } = valideazaTranzactie(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const [result] = await pool.query(
    `INSERT INTO tranzactii (user_id, categorie_id, titlu, achitat, tip)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, date.categorie_id, date.titlu, date.achitat, date.tip]
  );

  res.status(201).json(await getTranzactie(result.insertId, req.user.id));
});

router.patch("/:id", async (req, res) => {
  const tranzactie = await loadTranzactie(req, res);
  if (!tranzactie) return;

  const { erori, date } = valideazaTranzactie(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date);
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE tranzactii SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), tranzactie.id, req.user.id]
  );

  res.json(await getTranzactie(tranzactie.id, req.user.id));
});

router.delete("/:id", async (req, res) => {
  const tranzactie = await loadTranzactie(req, res);
  if (!tranzactie) return;

  await pool.query("DELETE FROM tranzactii WHERE id = ? AND user_id = ?", [
    tranzactie.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
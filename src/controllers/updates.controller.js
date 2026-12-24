// controllers/updates.controller.js
import * as Updates from "../models/Update.js";

function clean(body = {}) {
  const kind = body.kind === "opportunity" ? "opportunity" : "trend";
  const title = String(body.title || "").trim().slice(0, 200);
  if (!title) return { error: "Title is required." };
  let link = String(body.link || "").trim();
  if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(body.deadline || "") ? body.deadline : null;
  return {
    data: {
      kind,
      category: String(body.category || "").trim().slice(0, 40) || null,
      title,
      summary: String(body.summary || "").trim().slice(0, 1200) || null,
      link: link || null,
      source: String(body.source || "").trim().slice(0, 120) || null,
      deadline: kind === "opportunity" ? deadline : null,
      pinned: !!body.pinned,
    },
  };
}

export async function listPublic(req, res) {
  try {
    res.json({ items: await Updates.listPublic() });
  } catch (e) {
    console.error("updates list:", e);
    res.status(500).json({ error: "Could not load updates." });
  }
}

export async function adminList(req, res) {
  try {
    res.json({ items: await Updates.listAll() });
  } catch (e) {
    console.error("updates admin list:", e);
    res.status(500).json({ error: "Could not load updates." });
  }
}

export async function adminCreate(req, res) {
  const { data, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  try {
    res.status(201).json({ item: await Updates.create(data) });
  } catch (e) {
    console.error("updates create:", e);
    res.status(500).json({ error: "Could not save." });
  }
}

export async function adminUpdate(req, res) {
  const { data, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const item = await Updates.update(req.params.id, data);
    if (!item) return res.status(404).json({ error: "Not found." });
    res.json({ item });
  } catch (e) {
    console.error("updates update:", e);
    res.status(500).json({ error: "Could not save." });
  }
}

export async function adminDelete(req, res) {
  try {
    await Updates.remove(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    console.error("updates delete:", e);
    res.status(500).json({ error: "Could not delete." });
  }
}

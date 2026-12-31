import express, { Router, type Request, type Response, type NextFunction } from "express";
import { CARDS } from "../cards.js";
import { Catalog, FILES, cardFile, uploadedFile, productId, productInput, publicProduct, saveCardFile, sniff, type FileKind, type Product } from "../products.js";
import { isAdmin, limit } from "./insights.js";

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

/** Public catalog for the website, and admin > Products (add, edit, hide cards, upload their files). */
export function products(catalog: Catalog) {
  const r = Router();

  r.get("/products", wrap(async (_req, res) => {
    res.set("cache-control", "public, max-age=30");
    res.json({ products: (await catalog.live()).map(publicProduct) });
  }));

  r.get("/admin/products", wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    const all = await catalog.all();
    res.set("cache-control", "no-store");
    res.json({
      products: all.map((p) => ({
        ...p,
        files: Object.fromEntries((Object.keys(FILES) as FileKind[]).map((k) => [k, !!cardFile(p.id, k)])),
      })),
    });
  }));

  /** Set the order cards show on the site: ids top to bottom. Sort becomes 10, 20, 30… */
  r.post("/admin/products/order", limit(30, 60_000), express.json(), wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as unknown[]).map(String) : [];
    const all = await catalog.all();
    const known = new Set(all.map((p) => p.id));
    if (!ids.length || ids.some((id) => !known.has(id))) return res.status(400).json({ error: "Unknown card in the list." });
    const rest = all.filter((p) => !ids.includes(p.id)).map((p) => p.id);
    const order = [...new Set([...ids, ...rest])];
    await catalog.reorder(order);
    res.json({ ok: true, order });
  }));

  /** Create or update a card. */
  r.put("/admin/products/:id", limit(60, 60_000), wrap(async (req, res) => {
    if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
    const id = productId.parse(String(req.params.id));
    const b = productInput.parse(req.body);
    const old = await catalog.get(id);
    if (!old && req.query.create !== "1") return res.status(404).json({ error: "No such card." });
    if (old && req.query.create === "1") return res.status(409).json({ error: "A card with that id already exists." });
    if (b.status === "live" && !cardFile(id, "html")) return res.status(400).json({ error: "Upload the card file before making it live." });
    if (b.status === "live" && !cardFile(id, "thumb")) return res.status(400).json({ error: "Upload the thumbnail before making it live." });
    const now = new Date().toISOString();
    const prices: Product["prices"] = {};
    if (b.priceName) prices.name = b.priceName;
    if (b.photo && b.pricePhoto) prices.photo = b.pricePhoto;
    const p: Product = {
      id, name: b.name, occasion: b.occasion, reveal: b.reveal, message: b.message, photo: b.photo, prices, status: b.status, sort: b.sort,
      ...(old?.photoSince ? { photoSince: old.photoSince } : {}),
      createdAt: old?.createdAt ?? now, updatedAt: now,
    };
    await catalog.save(p);
    res.status(old ? 200 : 201).json({ product: p });
  }));

  /** Upload one of a card's files: html (the card), thumb (JPG 540x960), download (PNG 1080x1920). Raw bytes in the body. */
  r.post(
    "/admin/products/:id/files/:kind",
    limit(30, 60_000),
    express.raw({ type: "*/*", limit: "16mb" }),
    wrap(async (req, res) => {
      if (!isAdmin(req)) return res.status(401).json({ error: "Sign in first." });
      const id = productId.parse(String(req.params.id));
      const kind = String(req.params.kind) as FileKind;
      if (!(kind in FILES)) return res.status(400).json({ error: "Unknown file slot." });
      if (!Object.hasOwn(CARDS, id)) return res.status(404).json({ error: "Save the card details first." });
      const body = req.body as Buffer;
      if (!Buffer.isBuffer(body) || !body.length) return res.status(400).json({ error: "Empty file." });
      if (body.length > FILES[kind].max) return res.status(413).json({ error: "File too big." });
      if (!sniff(kind, body)) return res.status(400).json({ error: kind === "html" ? "That isn't an HTML card file." : kind === "thumb" ? "Thumbnail must be a JPG." : "Download image must be a PNG." });
      await saveCardFile(id, kind, body);
      res.json({ ok: true });
    }),
  );

  return r;
}

/**
 * Serves /play/<id>.html, /play/thumbs/<id>.jpg and /play/download/<id>.png from uploads first
 * (so a card added or replaced in admin works with no deploy), else falls through to the built-in files.
 */
export function playFiles() {
  const r = Router();
  const send = (kind: FileKind) => (req: Request, res: Response, next: NextFunction) => {
    const id = String(req.params.id);
    if (!productId.safeParse(id).success) return next();
    const f = uploadedFile(id, kind);
    if (!f) return next(); // built-in: Next serves it from public/
    res.set("cache-control", "public, max-age=600");
    res.sendFile(f);
  };
  r.get("/play/thumbs/:id.jpg", send("thumb"));
  r.get("/play/download/:id.png", send("download"));
  r.get("/play/:id.html", send("html"));
  return r;
}

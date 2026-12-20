import express from "express";
import path from "node:path";
import { config } from "./config.js";
import { createEmailProvider } from "./providers/email.js";
import { createPaymentProvider } from "./providers/payment.js";
import { DiskPhotoStorage } from "./providers/photos.js";
import { paidCard, routes } from "./routes/index.js";
import { Catalog, publicProduct, type Product } from "./products.js";
import { EventLog } from "./store/eventLog.js";
import { JsonStore } from "./store/jsonStore.js";
import type { Favourite, Order, Rating, Signup } from "./types.js";

/** The /api router, used by the standalone dev API and by the one-process production server. */
export function createApi() {
  const payments = createPaymentProvider(config.paymentProvider, config.razorpay);
  console.log(`[api] payments: ${payments.name}${payments.isTestMode ? " (test mode)" : ""}, email: ${config.email.kind}, data: ${config.dataDir}`);
  const orders = new JsonStore<Order>(config.dataDir, "orders");
  // Cards for sale (admin > Products). Seeded with the 10 launch cards the first time.
  const catalog = new Catalog(new JsonStore<Product>(config.dataDir, "products"));
  catalog.init().catch((e) => console.error("[products] load failed", e));
  (globalThis as { swCatalog?: () => Promise<unknown[]> }).swCatalog = () => catalog.live().then((l) => l.map(publicProduct));
  // Lets server-rendered pages in the same process read a paid card without an HTTP call.
  (globalThis as { swPaidCard?: (id: string) => ReturnType<typeof paidCard> }).swPaidCard = (id) => paidCard(orders, id);
  return routes({
    signups: new JsonStore<Signup>(config.dataDir, "signups"),
    orders,
    email: createEmailProvider(config.email),
    payments,
    photos: new DiskPhotoStorage(path.join(config.dataDir, "photos")),
    events: new EventLog(path.join(config.dataDir, "events")),
    ratings: new JsonStore<Rating>(config.dataDir, "ratings"),
    favourites: new JsonStore<Favourite>(config.dataDir, "favourites"),
    catalog,
  });
}

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use("/api", createApi());
  return app;
}

import express from "express";
import path from "node:path";
import { config } from "./config.js";
import { createEmailProvider } from "./providers/email.js";
import { createPaymentProvider } from "./providers/payment.js";
import { DiskPhotoStorage } from "./providers/photos.js";
import { paidCard, routes } from "./routes/index.js";
import { startBackups } from "./store/backup.js";
import { openStore, storageKind } from "./store/store.js";
import type { Order, Signup } from "./types.js";

/** The /api router, used by the standalone dev API and by the one-process production server. */
export function createApi() {
  const payments = createPaymentProvider(config.paymentProvider, config.razorpay);
  console.log(`[api] payments: ${payments.name}${payments.isTestMode ? " (test mode)" : ""}, email: ${config.email.kind}, storage: ${storageKind()}, data: ${config.dataDir}`);
  const orders = openStore<Order>("orders");
  startBackups(config.dataDir);
  // Lets server-rendered pages in the same process read a paid card without an HTTP call.
  (globalThis as { swPaidCard?: (id: string) => ReturnType<typeof paidCard> }).swPaidCard = (id) => paidCard(orders, id);
  return routes({
    signups: openStore<Signup>("signups"),
    orders,
    email: createEmailProvider(config.email),
    payments,
    photos: new DiskPhotoStorage(path.join(config.dataDir, "photos")),
  });
}

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use("/api", createApi());
  return app;
}

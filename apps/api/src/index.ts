import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { createEmailProvider } from "./providers/email.js";
import { createPaymentProvider } from "./providers/payment.js";
import { DisabledPhotoStorage } from "./providers/photos.js";
import { routes } from "./routes/index.js";
import { JsonStore } from "./store/jsonStore.js";
import type { Order, Share, Signup } from "./types.js";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.webOrigin }));
app.use(express.json({ limit: "32kb" }));

app.use(
  "/api",
  routes({
    signups: new JsonStore<Signup>(config.dataDir, "signups"),
    orders: new JsonStore<Order>(config.dataDir, "orders"),
    shares: new JsonStore<Share>(config.dataDir, "shares"),
    email: createEmailProvider(config.emailProvider),
    payments: createPaymentProvider(config.paymentProvider),
    photos: new DisabledPhotoStorage(),
  }),
);

app.listen(config.port, () => {
  console.log(`API on http://localhost:${config.port} (payments: ${config.paymentProvider}, email: ${config.emailProvider})`);
});

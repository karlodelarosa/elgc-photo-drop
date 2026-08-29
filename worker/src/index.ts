import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./types";
import { handleUpload } from "./routes/upload";
import { listPublicPhotos, serveImage } from "./routes/photos";
import { adminLogin, deletePhoto, listAdminPhotos, requireAdmin } from "./routes/admin";

const app = new Hono<{ Bindings: Env }>();

app.use(
  "/api/*",
  cors({
    origin: (_origin, c) => c.env.ALLOWED_ORIGIN || "*",
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

app.post("/api/upload", handleUpload);
app.get("/api/photos", listPublicPhotos);
app.get("/api/image/:id/:variant", serveImage);

app.post("/api/admin/login", adminLogin);
app.get("/api/admin/photos", requireAdmin, listAdminPhotos);
app.delete("/api/admin/photos/:id", requireAdmin, deletePhoto);

// An /api/* path that didn't match any route above (typo, wrong method, etc).
app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));

// Anything else falls through to here only if the platform's static-asset
// layer didn't already serve it (see wrangler.toml's not_found_handling =
// "single-page-application" for the common case of a browser navigating
// straight to e.g. /gallery). This is a defensive fallback so the SPA
// shell is still served even if that layer is bypassed.
app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;

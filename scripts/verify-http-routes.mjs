const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";

const paths = [
  "/",
  "/business",
  "/businesses",
  "/news",
  "/community",
  "/whats-on",
  "/events",
  "/offers",
  "/property",
  "/jobs",
  "/services",
  "/places",
  "/food-drink",
  "/for-businesses",
  "/login",
  "/sign-in",
  "/admin",
];

let failed = false;
for (const path of paths) {
  try {
    const res = await fetch(base + path, { redirect: "manual" });
    const ok =
      res.status === 200 ||
      res.status === 307 ||
      res.status === 308 ||
      res.status === 302;
    if (!ok) {
      console.error(`FAIL ${path} → ${res.status}`);
      failed = true;
    } else {
      console.log(`OK ${path} → ${res.status}`);
    }
  } catch (e) {
    console.error(`FAIL ${path}`, e.message);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
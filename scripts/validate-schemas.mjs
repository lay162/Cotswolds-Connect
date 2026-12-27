import { z } from "zod";

const email = z.string().email();
const ok = email.safeParse("test@cotswoldsconnect.example").success;
const bad = !email.safeParse("not-an-email").success;

if (!ok || !bad) {
  console.error("Validation self-check failed");
  process.exit(1);
}
console.log("Acquisition schema primitives OK");
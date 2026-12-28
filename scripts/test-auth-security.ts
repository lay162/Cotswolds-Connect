/**
 * Auth & session security checks (npm run test:auth-security)
 */
import { readLocalStore, resetLocalStore } from "../lib/platform/local/store";
import {
  issueSessionToken,
  parseSessionToken,
  isSessionExpired,
  SESSION_MAX_AGE_SECONDS,
} from "../lib/platform/session-token";
import { hashPassword, verifyPassword, LOCAL_DEMO_PASSWORD } from "../lib/security/password";
import { toSessionUser } from "../lib/security/public-user";
import {
  checkLoginAllowed,
  recordLoginFailure,
  resetLoginRateLimitsForTests,
} from "../lib/security/login-rate-limit";
import {
  changeOwnPassword,
  findUserByEmail,
  recordPasswordResetRequest,
  registerResident,
  updateOwnProfile,
} from "../lib/repositories/users";
import { listMessagesInThread } from "../lib/repositories/messages";
import { markNotificationRead } from "../lib/repositories/notifications";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

async function main() {
  resetLocalStore();
  resetLoginRateLimitsForTests();

  const h1 = hashPassword("TestPasswordLong1");
  const h2 = hashPassword("TestPasswordLong1");
  assert(h1 !== h2, "Salts must be unique per hash");
  assert(verifyPassword("TestPasswordLong1", h1), "Password verify round-trip");
  assert(!verifyPassword("wrong", h1), "Wrong password rejected");

  const token = issueSessionToken({
    userId: "usr-admin",
    issuedAt: new Date().toISOString(),
  });
  assert(!!token, "Issue session token in dev");
  assert(!!parseSessionToken(token!), "Parse valid token");
  const [, payloadB64, sigB64] = token!.split(".");
  const badPayload = `${payloadB64.slice(0, -1)}${payloadB64.endsWith("A") ? "B" : "A"}`;
  const tampered = `v1.${badPayload}.${sigB64}`;
  assert(!parseSessionToken(tampered), "Tampered payload rejected with original signature");

  const expired = issueSessionToken({
    userId: "usr-admin",
    issuedAt: new Date(Date.now() - (SESSION_MAX_AGE_SECONDS + 60) * 1000).toISOString(),
  });
  assert(!!expired && !parseSessionToken(expired!), "Expired session rejected");
  assert(
    isSessionExpired({
      userId: "u",
      issuedAt: new Date(Date.now() - (SESSION_MAX_AGE_SECONDS + 1) * 1000).toISOString(),
    }),
    "isSessionExpired helper",
  );

  const admin = readLocalStore().users.find((u) => u.id === "usr-admin")!;
  assert(!!admin.passwordHash, "Seed user has password hash");
  assert(
    verifyPassword(LOCAL_DEMO_PASSWORD, admin.passwordHash!),
    "Demo password works on seed hash",
  );
  const safe = toSessionUser(admin);
  assert(!("passwordHash" in safe), "toSessionUser strips passwordHash");

  const email = "Audit.User@Example.local";
  const norm = email.trim().toLowerCase();
  await registerResident({
    email,
    displayName: "Audit",
    password: "AuditPassWord99",
    homeTownSlug: "stow-on-the-wold",
    interestSlugs: [],
    newsletterOptIn: false,
    consentVersion: "1",
  });
  assert(!!findUserByEmail(norm), "Email normalised on register");
  try {
    await registerResident({
      email: "audit.user@example.local",
      displayName: "Dup",
      password: "AuditPassWord99",
      homeTownSlug: "stow-on-the-wold",
      interestSlugs: [],
      newsletterOptIn: false,
      consentVersion: "1",
    });
    throw new Error("Duplicate email should fail");
  } catch (e) {
    assert(e instanceof Error && e.message.includes("already exists"), "Duplicate case email");
  }

  const resident = findUserByEmail(norm)!;
  await updateOwnProfile(resident.id, resident.id, { displayName: "Still Resident" });
  const after = readLocalStore().users.find((u) => u.id === resident.id)!;
  assert(after.role === "resident", "Profile edit cannot change role");
  assert(!after.businessId, "Resident has no businessId");
  try {
    await updateOwnProfile(resident.id, "usr-admin", { displayName: "Hack" });
    throw new Error("Cross-user profile edit should fail");
  } catch (e) {
    assert(e instanceof Error && e.message.includes("Forbidden"), "Cross-user profile");
  }

  const emailLimit = "ratelimit@example.local";
  for (let i = 0; i < 8; i++) recordLoginFailure(emailLimit);
  assert(!!checkLoginAllowed(emailLimit), "Rate limit engages after failures");

  const epochBefore =
    readLocalStore().users.find((u) => u.id === resident.id)!.sessionEpoch ?? 0;
  await changeOwnPassword(resident.id, "AuditPassWord99", "AuditPassWord100");
  const reloaded = readLocalStore().users.find((u) => u.id === resident.id)!;
  assert(verifyPassword("AuditPassWord100", reloaded.passwordHash!), "Password change applied");
  assert(
    (reloaded.sessionEpoch ?? 0) === epochBefore + 1,
    "Password change bumps session epoch",
  );
  assert(!verifyPassword("AuditPassWord99", reloaded.passwordHash!), "Old password invalid");
  try {
    await changeOwnPassword(resident.id, "wrong-old", "AnotherPassWord11");
    throw new Error("Wrong current password should fail");
  } catch (e) {
    assert(
      e instanceof Error && e.message.includes("incorrect"),
      "Wrong current password rejected",
    );
  }

  await recordPasswordResetRequest("missing@example.local");
  await recordPasswordResetRequest(norm);
  const auditAfter = readLocalStore().auditLog.filter((a) => a.action === "password_reset_requested");
  assert(auditAfter.length >= 2, "Password reset requests audited");

  console.log("All auth security checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
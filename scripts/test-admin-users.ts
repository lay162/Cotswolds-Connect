import { resetLocalStore } from "../lib/platform/local/store";
import { listUsersForAdmin } from "../lib/repositories/users";

resetLocalStore();
const users = listUsersForAdmin();
if (users.some((u) => "passwordHash" in u)) {
  throw new Error("listUsersForAdmin must strip password hashes");
}
if (users.length < 5) throw new Error("Expected demo users in seed");
console.log("PASS test:admin-users");
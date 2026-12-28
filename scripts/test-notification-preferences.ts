import { resetLocalStore } from "../lib/platform/local/store";
import { createNotification } from "../lib/repositories/notifications";
import { updateNotificationPreferences } from "../lib/repositories/users";

async function main() {
  resetLocalStore();
  const userId = "usr-resident";

  await updateNotificationPreferences(userId, userId, { messages: false });
  const skipped = await createNotification({
    userId,
    title: "Should skip",
    body: "Muted",
    category: "message",
    preferenceKey: "messages",
  });
  if (skipped) throw new Error("Notification should respect muted preference");

  await updateNotificationPreferences(userId, userId, { messages: true });
  const created = await createNotification({
    userId,
    title: "Should deliver",
    body: "Unmuted",
    category: "message",
    preferenceKey: "messages",
  });
  if (!created) throw new Error("Notification should be created when enabled");

  console.log("All notification preference checks passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
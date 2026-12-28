import type {
  NotificationPreferenceKey,
  NotificationPreferences,
  PlatformUser,
} from "@/lib/platform/local/types";

const DEFAULT_ON: NotificationPreferenceKey[] = [
  "messages",
  "enquiry_updates",
  "job_updates",
  "review_moderation",
  "founding",
  "community",
];

export function defaultNotificationPreferences(): NotificationPreferences {
  return Object.fromEntries(DEFAULT_ON.map((k) => [k, true])) as NotificationPreferences;
}

export function isNotificationPreferenceEnabled(
  user: Pick<PlatformUser, "notificationPreferences"> | undefined,
  key: NotificationPreferenceKey,
): boolean {
  const prefs = user?.notificationPreferences;
  if (!prefs || prefs[key] === undefined) return true;
  return Boolean(prefs[key]);
}

export const NOTIFICATION_PREFERENCE_META: {
  key: NotificationPreferenceKey;
  label: string;
  description: string;
}[] = [
  {
    key: "messages",
    label: "Messages",
    description: "New conversations and replies",
  },
  {
    key: "enquiry_updates",
    label: "Service enquiries",
    description: "Updates on enquiries you submitted",
  },
  {
    key: "job_updates",
    label: "Job vacancies",
    description: "Approval or rejection of your job posts",
  },
  {
    key: "review_moderation",
    label: "Review responses",
    description: "When your review responses are published or declined",
  },
  {
    key: "founding",
    label: "Founding programme",
    description: "Outcomes for founding business applications",
  },
  {
    key: "community",
    label: "Community",
    description: "Community moderation and activity alerts",
  },
];
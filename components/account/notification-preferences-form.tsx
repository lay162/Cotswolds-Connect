"use client";

import { updateNotificationPreferencesAction } from "@/app/actions/notifications";
import { NOTIFICATION_PREFERENCE_META } from "@/lib/repositories/notification-preferences";
import type { NotificationPreferences } from "@/lib/platform/local/types";
import { Button } from "@/components/ui/button";

export function NotificationPreferencesForm({
  preferences,
}: {
  preferences: NotificationPreferences | undefined;
}) {
  return (
    <form action={updateNotificationPreferencesAction} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">Notification preferences</h2>
      <p className="text-sm text-muted-foreground">
        Control which in-app alerts you receive. Email and SMS are not used in local development.
      </p>
      <ul className="space-y-3 text-sm">
        {NOTIFICATION_PREFERENCE_META.map((meta) => (
          <li key={meta.key}>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                name={`pref_${meta.key}`}
                defaultChecked={preferences?.[meta.key] !== false}
                className="mt-1 size-4 rounded border"
              />
              <span>
                <span className="font-medium">{meta.label}</span>
                <span className="block text-muted-foreground">{meta.description}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <Button type="submit" size="sm">
        Save preferences
      </Button>
    </form>
  );
}
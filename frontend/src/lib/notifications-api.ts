import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type NotificationGroup = "teams" | "price" | "reminders" | "promos";

export interface NotificationPref {
  group: NotificationGroup;
  email: boolean;
  push: boolean;
  sms: boolean;
}

export interface UpdateNotificationPrefRequest {
  email: boolean;
  push: boolean;
  sms: boolean;
}

async function listNotifications(): Promise<NotificationPref[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<NotificationPref[]>("/me/notifications", { accessToken: token });
}

async function updateNotificationGroup(
  group: NotificationGroup,
  data: UpdateNotificationPrefRequest,
): Promise<NotificationPref> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<NotificationPref>(`/me/notifications/${group}`, {
    method: "PUT",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

export function useNotificationPrefs() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["notification-prefs"],
    queryFn: listNotifications,
    enabled: Boolean(token),
  });
}

export function useUpdateNotificationGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ group, data }: { group: NotificationGroup; data: UpdateNotificationPrefRequest }) =>
      updateNotificationGroup(group, data),
    onSuccess: (updated) => {
      qc.setQueryData<NotificationPref[]>(["notification-prefs"], (prev) => {
        if (!prev) return [updated];
        return prev.map((p) => (p.group === updated.group ? updated : p));
      });
    },
  });
}

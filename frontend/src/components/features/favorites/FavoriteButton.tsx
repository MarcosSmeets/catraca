"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useMemo } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  useFavorites,
  useAddFavorite,
  useRemoveFavorite,
  type FavoriteEntityKind,
} from "@/lib/favorites-api";
import { useAuthStore } from "@/store/auth";

export function FavoriteButton({
  entityKind,
  entityId,
  size = 20,
}: {
  entityKind: FavoriteEntityKind;
  entityId: string;
  size?: number;
}) {
  const { m } = useTranslations();
  const user = useAuthStore((s) => s.user);
  const { data: favorites = [] } = useFavorites();
  const add = useAddFavorite();
  const remove = useRemoveFavorite();

  const favorite = useMemo(
    () => favorites.find((f) => f.entityKind === entityKind && f.entityId === entityId),
    [favorites, entityKind, entityId],
  );

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast("Entre para favoritar.");
      return;
    }
    try {
      if (favorite) {
        await remove.mutateAsync(favorite.id);
        toast.success(m.common.favoriteRemovedToast);
      } else {
        await add.mutateAsync({ entityKind, entityId });
        toast.success(m.common.favoriteAdded);
      }
    } catch {
      toast.error(m.common.favoriteUpdateFailed);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={favorite ? m.discovery.removeFavorite : m.common.addFavorite}
      aria-pressed={Boolean(favorite)}
      style={{
        width: size + 16,
        height: size + 16,
        display: "grid",
        placeItems: "center",
        borderRadius: 999,
        background: favorite ? "var(--brand-magenta)" : "var(--bg-3)",
        color: favorite ? "white" : "var(--fg-2)",
        border: "1px solid var(--line)",
        cursor: "pointer",
        transition: "background 0.15s, color 0.15s",
      }}
    >
      <Icon.heart size={size} stroke={favorite ? 0 : 2} style={{ fill: favorite ? "currentColor" : "none" }} />
    </button>
  );
}

export interface ShareData {
  title?: string;
  text?: string;
  url?: string;
}

export async function share(data: ShareData): Promise<"shared" | "copied" | "failed"> {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share(data);
      return "shared";
    } catch {
      return "failed";
    }
  }
  if (typeof navigator !== "undefined" && navigator.clipboard && data.url) {
    try {
      await navigator.clipboard.writeText(`${data.text ?? ""} ${data.url}`.trim());
      return "copied";
    } catch {
      return "failed";
    }
  }
  return "failed";
}

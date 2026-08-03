/** Component drawer preview — single URL (legacy) or a list of URLs. */
export type PreviewImageValue = string | string[];

/** Normalize `previewImage` to a clean URL list. Empty / invalid entries are dropped. */
export const normalizePreviewImages = (
  value?: PreviewImageValue | null
): string[] => {
  if (!value) {
    return [];
  }

  const list = Array.isArray(value) ? value : [value];

  return list.filter(
    (url): url is string => typeof url === "string" && url.trim().length > 0
  );
};

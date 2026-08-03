import { normalizePreviewImages } from "../normalize-preview-images";

describe("normalizePreviewImages", () => {
  it("keeps a single string as one image", () => {
    expect(normalizePreviewImages("https://cdn.example/a.png")).toEqual([
      "https://cdn.example/a.png",
    ]);
  });

  it("keeps a string array", () => {
    expect(
      normalizePreviewImages([
        "https://cdn.example/a.png",
        "https://cdn.example/b.png",
      ])
    ).toEqual(["https://cdn.example/a.png", "https://cdn.example/b.png"]);
  });

  it("drops empty values so legacy / bad data stays safe", () => {
    expect(normalizePreviewImages(["", "  ", "https://cdn.example/a.png"])).toEqual([
      "https://cdn.example/a.png",
    ]);
    expect(normalizePreviewImages(undefined)).toEqual([]);
    expect(normalizePreviewImages([])).toEqual([]);
  });
});

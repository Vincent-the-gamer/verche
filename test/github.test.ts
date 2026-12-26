import { expect, test } from "vitest";
import { parseLatestReleaseVersion } from "../src/utils/github";

test("parseLatestReleaseVersion prefers release tag over title", () => {
  const html = `
    <html>
      <head>
        <title>Release Bun v1.5 · oven-sh/bun · GitHub</title>
        <meta property="og:url" content="/oven-sh/bun/releases/tag/bun-v1.5.0">
      </head>
    </html>
  `;

  expect(parseLatestReleaseVersion(html)).toBe("1.5.0");
});

test("parseLatestReleaseVersion falls back to title", () => {
  const html = `
    <html>
      <head>
        <title>Release v2.3.4 · owner/repo · GitHub</title>
      </head>
    </html>
  `;

  expect(parseLatestReleaseVersion(html)).toBe("2.3.4");
  expect(parseLatestReleaseVersion("<html><head><title>No version</title></head></html>")).toBeNull();
});

import { load } from "cheerio/slim";
import axios from "./axios";

const semverRegex = /\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?/;

export function parseLatestReleaseVersion(html: string): string | null {
  const $ = load(html);

  // Prefer the release tag: some repos' release titles omit version parts
  // (e.g. Bun's latest release title is "Release Bun v1.5" while its tag is "bun-v1.5.0").
  const releaseUrl = $('meta[property="og:url"]').attr('content') ?? '';
  const tag = releaseUrl.split('/releases/tag/')[1];
  if (tag) {
    const tagMatch = decodeURIComponent(tag).match(semverRegex);
    if (tagMatch) {
      return tagMatch[0];
    }
  }

  const titleText = $('title').text().trim();
  return titleText.match(semverRegex)?.[0] ?? null;
}

export async function getGitHubRepoLatestVersion(author: string, repo: string): Promise<string | null> {
  const { data } = await axios.get(`https://github.com/${author}/${repo}/releases/latest`);

  if (!data) {
    return null
  }

  return parseLatestReleaseVersion(String(data));
}
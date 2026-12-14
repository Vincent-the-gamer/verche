import { exec } from "node:child_process";
import { SupportedTools, Versions } from "../types";
import axios from "../utils/axios";
import { logger } from "../utils/logger";
import { load } from 'cheerio/slim';

async function getCurrentNodeVersion(): Promise<string | null> {
  const viaPath = await new Promise<string | null>((resolve) => {
    exec('node --version', (err, stdout) => {
      if (err) {
        resolve(null)
        return
      }
      // match node version num
      const regex = /\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?/;
      resolve(stdout.trim().match(regex)?.[0] ?? null)
    })
  })

  if (viaPath) {
    return viaPath
  }

  // `process.version` describes the runtime executing verche, not the installed node.
  // Bun reports a node-compat version there, so only trust it when running on real node.
  if (!process.versions.bun) {
    return process.version
  }

  return null
}

export async function getNodeVersions(): Promise<Versions | null> {
  const currentVersion = await getCurrentNodeVersion();

  if (!currentVersion) {
    logger.error(`You are not using ${SupportedTools.Node}.`)
    return null
  }

  const { data } = await axios.get('https://nodejs.org/zh-cn');
  const $ = load(data);
  const releaseLinks = $('a[href*="release"]');

  const versions: Versions = {
    current: currentVersion,
    latest: '',
    latestLTS: '',
  };

  releaseLinks.each((i, el) => {
    let spanText = $(el).find('span').text().trim();
    if(spanText.includes('LTS')) {
      spanText = spanText.replace('Latest LTS', '').trim();
      versions.latestLTS = spanText;
    } else if(spanText.includes('Release')) {
      spanText = spanText.replace('Latest Release', '').trim();
      versions.latest = spanText;
    }
  });

  return versions;
}

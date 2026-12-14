import { exec } from "node:child_process"
import { logger } from "../utils/logger"
import { SupportedTools, Versions } from "../types"
import { getGitHubRepoLatestVersion } from "../utils/github"

async function getCurrentBunVersion(): Promise<string> {
  return new Promise((resolve, reject) => {
    exec('bun --version', (err, stdout, stderr) => {
      if (err) {
        logger.error(stderr)
        reject(err)
        return
      }
      const version = stdout.trim()
      // match bun version num
      const regex = /\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?/;
      const match = version.match(regex);
      resolve(match?.[0] as string)
    })
  })
}

export async function getBunVersions(): Promise<Versions | null> {
  const currentVersion = await getCurrentBunVersion().catch(err => {
    logger.error(err)
    return null
  });

  if (!currentVersion) {
    logger.error(`You are not using ${SupportedTools.Bun}.`)
    return null
  }

  const latestVersion = await getGitHubRepoLatestVersion('oven-sh', 'bun').catch(err => {
    logger.error(err)
    return null
  });

  if (!latestVersion) {
    return null
  }

  const versions: Versions = {
    current: currentVersion,
    latest: latestVersion,
  };

  return versions;
}

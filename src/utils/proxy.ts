import { execFile } from "node:child_process"
import process from "node:process"

const envProxyKeys = [
  "HTTPS_PROXY",
  "https_proxy",
  "HTTP_PROXY",
  "http_proxy",
  "ALL_PROXY",
  "all_proxy",
]

const supportedProtocols = ["http:", "https:"]

export interface SystemProxy {
  /** Proxy URL, e.g. `http://127.0.0.1:7890`. */
  url: string
  /** Where the proxy setting came from, used for logging. */
  source: string
}

/**
 * Normalize a user supplied or system proxy value into a URL string.
 * Accepts `host:port`, `http://host:port`, `socks5://host:port`, etc.
 */
export function normalizeProxyUrl(value: string): string | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  const hasProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
  const candidate = hasProtocol ? trimmed : `http://${trimmed}`

  try {
    const url = new URL(candidate)

    if (!url.hostname) {
      return null
    }

    return url.toString()
  } catch {
    return null
  }
}

export function isSupportedProxyUrl(url: string): boolean {
  try {
    return supportedProtocols.includes(new URL(url).protocol)
  } catch {
    return false
  }
}

/**
 * Read the proxy from the usual proxy environment variables.
 * SOCKS proxies are skipped since axios cannot tunnel them without an extra agent.
 */
export function getProxyFromEnv(env: NodeJS.ProcessEnv = process.env): string | null {
  for (const key of envProxyKeys) {
    const value = env[key]

    if (!value) {
      continue
    }

    const url = normalizeProxyUrl(value)

    if (url && isSupportedProxyUrl(url)) {
      return url
    }
  }

  return null
}

/**
 * Parse `scutil --proxy` output on macOS into a proxy URL.
 */
export function parseMacProxyOutput(output: string): string | null {
  const read = (key: string): string | undefined =>
    output.match(new RegExp(`^\\s*${key}\\s*:\\s*(\\S+)\\s*$`, "m"))?.[1]

  const enabled = (key: string): boolean => read(key) === "1"

  if (enabled("HTTPSEnable")) {
    const host = read("HTTPSProxy")
    const port = read("HTTPSPort")

    if (host && port) {
      return normalizeProxyUrl(`${host}:${port}`)
    }
  }

  if (enabled("HTTPEnable")) {
    const host = read("HTTPProxy")
    const port = read("HTTPPort")

    if (host && port) {
      return normalizeProxyUrl(`${host}:${port}`)
    }
  }

  return null
}

/**
 * Parse `reg query ...\Internet Settings` output on Windows into a proxy URL.
 * The ProxyServer value is either `host:port` or `http=host:port;https=host:port`.
 */
export function parseWindowsProxyOutput(output: string): string | null {
  const proxyEnable = output.match(/ProxyEnable\s+REG_DWORD\s+0x([0-9a-f]+)/i)?.[1]

  if (!proxyEnable || Number.parseInt(proxyEnable, 16) !== 1) {
    return null
  }

  const proxyServer = output.match(/ProxyServer\s+REG_SZ\s+(.+)/)?.[1]?.trim()

  if (!proxyServer) {
    return null
  }

  const entries: Record<string, string> = {}

  for (const item of proxyServer.split(";")) {
    const separator = item.indexOf("=")
    const scheme = separator === -1 ? "" : item.slice(0, separator).trim().toLowerCase()
    const address = (separator === -1 ? item : item.slice(separator + 1)).trim()

    if (address) {
      entries[scheme] = address
    }
  }

  const target = entries.https || entries.http || entries[""]

  return target ? normalizeProxyUrl(target) : null
}

function run(file: string, args: string[]): Promise<string | null> {
  return new Promise((resolve) => {
    execFile(file, args, { windowsHide: true }, (err, stdout) => {
      if (err) {
        resolve(null)
        return
      }

      resolve(stdout.toString())
    })
  })
}

async function getMacSystemProxy(): Promise<string | null> {
  const output = await run("scutil", ["--proxy"])

  return output ? parseMacProxyOutput(output) : null
}

async function getWindowsSystemProxy(): Promise<string | null> {
  const output = await run("reg", [
    "query",
    "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings",
  ])

  return output ? parseWindowsProxyOutput(output) : null
}

/**
 * Detect the proxy configured on the machine: environment variables first,
 * then the OS network settings on macOS / Windows.
 */
export async function detectSystemProxy(): Promise<SystemProxy | null> {
  const envProxy = getProxyFromEnv()

  if (envProxy) {
    return { url: envProxy, source: "environment variables" }
  }

  switch (process.platform) {
    case "darwin": {
      const url = await getMacSystemProxy()

      return url ? { url, source: "macOS network settings" } : null
    }
    case "win32": {
      const url = await getWindowsSystemProxy()

      return url ? { url, source: "Windows internet settings" } : null
    }
    default:
      return null
  }
}

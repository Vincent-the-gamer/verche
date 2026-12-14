import { expect, test } from "vitest";
import {
  getProxyFromEnv,
  normalizeProxyUrl,
  parseMacProxyOutput,
  parseWindowsProxyOutput,
} from "../src/utils/proxy";

test("normalizeProxyUrl", () => {
  expect(normalizeProxyUrl("127.0.0.1:7890")).toBe("http://127.0.0.1:7890/")
  expect(normalizeProxyUrl("http://127.0.0.1:7890")).toBe("http://127.0.0.1:7890/")
  expect(normalizeProxyUrl(" http://user:pass@127.0.0.1:7890 ")).toBe("http://user:pass@127.0.0.1:7890/")
  expect(normalizeProxyUrl("")).toBeNull()
  expect(normalizeProxyUrl("http://")).toBeNull()
})

test("getProxyFromEnv prefers https proxy and skips socks", () => {
  expect(getProxyFromEnv({ HTTP_PROXY: "127.0.0.1:1080", HTTPS_PROXY: "127.0.0.1:7890" }))
    .toBe("http://127.0.0.1:7890/")
  expect(getProxyFromEnv({ ALL_PROXY: "socks5://127.0.0.1:7891" })).toBeNull()
  expect(getProxyFromEnv({})).toBeNull()
})

test("parseMacProxyOutput", () => {
  const output = `<dictionary> {
  HTTPEnable : 1
  HTTPPort : 7890
  HTTPProxy : 127.0.0.1
  HTTPSEnable : 1
  HTTPSPort : 7890
  HTTPSProxy : 127.0.0.1
  ProxyAutoConfigEnable : 0
  SOCKSEnable : 1
  SOCKSPort : 7890
  SOCKSProxy : 127.0.0.1
}`

  expect(parseMacProxyOutput(output)).toBe("http://127.0.0.1:7890/")
  expect(parseMacProxyOutput("HTTPEnable : 0")).toBeNull()
})

test("parseWindowsProxyOutput", () => {
  const output = `
HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings
    ProxyEnable    REG_DWORD    0x1
    ProxyServer    REG_SZ    http=127.0.0.1:1080;https=127.0.0.1:7890
`

  expect(parseWindowsProxyOutput(output)).toBe("http://127.0.0.1:7890/")
  expect(parseWindowsProxyOutput(output.replace("0x1", "0x0"))).toBeNull()
  expect(parseWindowsProxyOutput("ProxyEnable    REG_DWORD    0x1\n    ProxyServer    REG_SZ    127.0.0.1:7890"))
    .toBe("http://127.0.0.1:7890/")
})

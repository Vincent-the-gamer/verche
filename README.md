# verche

verche: ***Ver***sion ***Che***cker

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]

Quickly check versions of your toolchains.

## Why verche?

I think I'm a little obsessive-compulsive about keeping my dev toolchains and productivity tools newest(or at latest LTS version), like node, uv, git and etc. I'm always checking versions from the official sites of them.

So, why not to check them together?

## Usage

> [!IMPORTANT]
> Currently support: node, bun, rust, git, uv, brew, kitty.
>
> Platform-specific tools: localsend (macOS / Windows).
>
> If you have connection issue, use proxy with `--proxy`.

No need to install, run it with npx.

See `npx verche --help` for usage.

Example:

```bash
# list all supported tools for the current platform
# alias for list: ls
npx verche list

# list tools for a specific platform
npx verche list --platform windows

# check all supported tools for the current platform.
# alias for check: chk
npx verche check

# check specific tool, -n: --name
npx verche check -n rust

# check a platform-specific tool. The platform is detected automatically.
npx verche check -n localsend

# check tools for a specific platform, -p: --platform
# supported platforms: macos, windows
npx verche check -p macos
npx verche check -p windows

# only print errors, suppress the rest of the output
npx verche check --silent

# use the system proxy (environment variables, macOS or Windows network settings)
npx verche check --proxy

# or pass a proxy explicitly
npx verche check --proxy http://127.0.0.1:7890
```

https://github.com/user-attachments/assets/72e30149-125e-4634-8e54-cdf79bb3bca4

### Use as a library

You can also use it as a library:

```bash
npm i verche
```

```ts
import { getGitVersions, getNodeVersions, getBunVersions, getRustVersions, getKittyVersions, mac, windows, ... } from "verche";

// get value: { current: 'xxx', latest: 'xxx', latestLTS(if exists): 'xxx' }
const gitVersions = await getGitVersions()
const nodeVersions = await getNodeVersions()
const bunVersions = await getBunVersions()
const rustVersions = await getRustVersions()
const kittyVersions = await getKittyVersions()
...

// platform-specific tools are namespaced
const macLocalSendVersions = await mac.getLocalSendVersions()
const windowsLocalSendVersions = await windows.getLocalSendVersions()
```

## License

[MIT](./LICENSE) License © 2026-PRESENT [Vincent-the-gamer](https://github.com/Vincent-the-gamer)

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/verche?style=flat&colorA=080f12&colorB=1fa669
[npm-version-href]: https://npmjs.com/package/verche
[npm-downloads-src]: https://img.shields.io/npm/dm/verche?style=flat&colorA=080f12&colorB=1fa669
[npm-downloads-href]: https://npmjs.com/package/verche
[license-src]: https://img.shields.io/github/license/Vincent-the-gamer/verche.svg?style=flat&colorA=080f12&colorB=1fa669
[license-href]: https://github.com/Vincent-the-gamer/verche/blob/main/LICENSE

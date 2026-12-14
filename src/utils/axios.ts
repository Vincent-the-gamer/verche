import axios from 'axios';

export const httpClient = axios.create({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3',
  }
});

/**
 * Route every request of the shared client through the given proxy.
 * Passing `null` restores axios' default behavior (which honors proxy env vars).
 */
export function setProxy(url: string | null): void {
  httpClient.defaults.proxy = url ? new URL(url) : undefined
}

export default httpClient;

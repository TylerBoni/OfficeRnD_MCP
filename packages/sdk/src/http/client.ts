import pino from 'pino';
import type { TokenManager } from '../auth/token-manager.js';
import type { OfficeRnDConfig } from '../types.js';

const BASE_URL_V1 = 'https://app.officernd.com/api/v1/organizations';
const BASE_URL_V2 = 'https://app.officernd.com/api/v2/organizations';
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;

export class HttpClient {
  private readonly config: OfficeRnDConfig;
  private readonly tokenManager: TokenManager;
  private readonly logger: pino.Logger;

  constructor(config: OfficeRnDConfig, tokenManager: TokenManager, logger?: pino.Logger) {
    this.config = config;
    this.tokenManager = tokenManager;
    this.logger =
      logger ??
      pino({
        level: config.logLevel ?? 'info',
        transport: { target: 'pino/file', options: { destination: 2 } },
      });
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    let url = `${this.getBaseUrl()}${path}`;

    if (params) {
      const qs = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          qs.set(key, String(value));
        }
      }
      const queryString = qs.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }

    const readOnly = method.toUpperCase() === 'GET';
    let refreshed = false;
    for (let attempt = 0; ; attempt += 1) {
      const token = await this.tokenManager.getToken();
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      };
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const payload = body === undefined ? undefined : JSON.stringify(body);
      this.logger.debug({ method, path, attempt }, 'HTTP request');
      let response: Response;
      try {
        response = await fetch(url, { method, headers, body: payload, redirect: 'error' });
      } catch (error) {
        // A timeout can follow a successful payment or booking. Never replay a write.
        if (!readOnly || attempt >= MAX_RETRIES) throw error;
        await this.sleep(BASE_DELAY_MS * 2 ** attempt);
        continue;
      }
      if (response.status === 401) {
        this.tokenManager.invalidate();
        if (readOnly && !refreshed && attempt < MAX_RETRIES) {
          refreshed = true;
          await response.body?.cancel();
          continue;
        }
      }
      if (readOnly && attempt < MAX_RETRIES && [429, 502, 503, 504].includes(response.status)) {
        const after = response.headers.get('Retry-After');
        const delay =
          after === null
            ? BASE_DELAY_MS * 2 ** attempt
            : /^\d+$/.test(after)
              ? Number(after) * 1000
              : Date.parse(after) - Date.now();
        // Let the caller handle long server-mandated backoffs rather than retrying early.
        if (Number.isFinite(delay) && delay <= 30_000) {
          await response.body?.cancel();
          await this.sleep(Math.max(0, delay));
          continue;
        }
      }
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`HTTP ${response.status}: ${text}`.trim());
      }
      if (response.status === 204 || response.status === 205) return undefined as T;
      const text = await response.text();
      return text.length ? (JSON.parse(text) as T) : (undefined as T);
    }
  }

  async get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    return this.request<T>('GET', path, undefined, params);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>('POST', path, body);
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>('PUT', path, body);
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>('PATCH', path, body);
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path);
  }

  private getBaseUrl(): string {
    if (this.config.baseUrl) {
      return this.config.baseUrl;
    }

    const version = this.config.apiVersion ?? 'v2';
    const baseUrl = version === 'v2' ? BASE_URL_V2 : BASE_URL_V1;
    if (this.config.organizationSlug) {
      return `${baseUrl}/${encodeURIComponent(this.config.organizationSlug)}`;
    }

    return baseUrl;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

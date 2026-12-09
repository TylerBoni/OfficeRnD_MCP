import pino from 'pino';
import { TokenManager } from './auth/token-manager.js';
import { HttpClient } from './http/client.js';
import { fetchAllPages } from './http/pagination.js';
import type { OfficeRnDConfig } from './types.js';

function itemPath(path: string, id: string): string {
  if (!id || id === '.' || id === '..') throw new Error('Expected a resource ID');
  return `${path}/${encodeURIComponent(id)}`;
}

export class OfficeRnDClient {
  readonly http: HttpClient;
  readonly tokenManager: TokenManager;
  readonly logger: pino.Logger;
  readonly config: OfficeRnDConfig;

  constructor(config: OfficeRnDConfig) {
    this.config = config;
    this.logger = pino({
      level: config.logLevel ?? 'info',
      transport: { target: 'pino/file', options: { destination: 2 } },
    });
    this.tokenManager = new TokenManager(config, this.logger);
    this.http = new HttpClient(config, this.tokenManager, this.logger);
  }

  async list<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T[]> {
    const result = await fetchAllPages<T>(this.http, path, params);
    return result.data;
  }

  async get<T>(path: string, id: string): Promise<T> {
    return this.http.get<T>(itemPath(path, id));
  }

  async create<T>(path: string, data: unknown): Promise<T> {
    return this.http.post<T>(path, data);
  }

  async update<T>(path: string, id: string, data: unknown): Promise<T> {
    const target = itemPath(path, id);
    return this.config.apiVersion === 'v1'
      ? this.http.patch<T>(target, data)
      : this.http.put<T>(target, data);
  }

  async delete(path: string, id: string): Promise<void> {
    await this.http.delete(itemPath(path, id));
  }

  async count(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<number> {
    const result = await this.http.get<{ total?: number; count?: number } | number>(
      `${path}/count`,
      params,
    );
    const total = typeof result === 'number' ? result : (result?.total ?? result?.count);
    if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < 0) {
      throw new Error(`Unexpected count response for ${path}`);
    }
    return total;
  }
}

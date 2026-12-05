// Minimal DB facade used across the service.
export interface Db {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
  save(table: string, row: Record<string, unknown>): Promise<void>;
}
export declare const db: Db;

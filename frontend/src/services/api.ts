export const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3010';

export const CLIENT_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3010';

export interface ApiFetchOptions {
  method?: string;
  body?: unknown;
  token?: string;
  cache?: RequestCache;
  revalidate?: number;
  isClient?: boolean;
}

export class ApiError extends Error {
  status: number;
  conflictingSeats?: string[];

  constructor(message: string, status: number, conflictingSeats?: string[]) {
    super(message);
    this.status = status;
    this.conflictingSeats = conflictingSeats;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const baseUrl = options.isClient ? CLIENT_API_URL : BACKEND_BASE_URL;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  options.token && (headers.Authorization = `Bearer ${options.token}`);

  const fetchInit: RequestInit & { next?: { revalidate: number } } = {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  };

  switch (true) {
    case options.cache !== undefined:
      fetchInit.cache = options.cache;
      break;
    case options.revalidate !== undefined:
      fetchInit.next = { revalidate: options.revalidate };
      break;
    default:
      fetchInit.cache = 'no-store';
      break;
  }

  const response = await fetch(`${baseUrl}${path}`, fetchInit);
  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = {};
  }

  switch (response.ok) {
    case false: {
      const msg = String(parsed.error ?? parsed.message ?? `Ошибка сервера (${response.status})`);
      const conflicts = Array.isArray(parsed.conflictingSeats)
        ? (parsed.conflictingSeats as string[])
        : undefined;
      throw new ApiError(msg, response.status, conflicts);
    }
    default:
      return parsed as unknown as T;
  }
}

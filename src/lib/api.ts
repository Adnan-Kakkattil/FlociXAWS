export type ApiErrorCode =
  | 'UNREACHABLE'
  | 'UNCONFIGURED'
  | 'UNSUPPORTED'
  | 'VALIDATION'
  | 'ACCESS_DENIED'
  | 'NOT_FOUND'
  | 'BACKEND';

export class ApiError extends Error {
  code: ApiErrorCode;
  status: number;
  details?: unknown;

  constructor(message: string, code: ApiErrorCode, status = 500, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError('The local backend adapter is not responding.', 'UNREACHABLE', 0);
  }

  const body = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: ApiErrorCode;
    details?: unknown;
  };

  if (!res.ok) {
    throw new ApiError(
      body.error ?? `Request failed (${res.status})`,
      body.code ?? 'BACKEND',
      res.status,
      body.details,
    );
  }
  return body as T;
}

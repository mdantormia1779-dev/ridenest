const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export interface ApiFieldError {
  path?: string;
  message: string;
}

export interface ApiErrorResponse {
  success?: false;
  message?: string;
  errors?: ApiFieldError[] | null;
}

export class ApiError extends Error {
  status: number;
  errors: ApiFieldError[] | null;

  constructor(message: string, status: number, errors: ApiFieldError[] | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  token?: string;
  body?: unknown;
}

export async function apiRequest<TResponse>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<TResponse> {
  const { token, headers, body, ...rest } = options;

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined
      ? { body: typeof body === "string" ? body : JSON.stringify(body) }
      : {}),
  });

  const data = (await res.json().catch(() => ({}))) as TResponse & ApiErrorResponse;

  if (!res.ok) {
    throw new ApiError(
      data?.message || "Request failed",
      res.status,
      data?.errors ?? null
    );
  }

  return data;
}
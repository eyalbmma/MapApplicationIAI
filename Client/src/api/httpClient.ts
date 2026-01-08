const baseUrl = import.meta.env.VITE_API_BASE_URL;

if (!baseUrl) {
  throw new Error('VITE_API_BASE_URL is not defined. Create Client/.env with VITE_API_BASE_URL=https://localhost:7076 and restart Vite.');
}


export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: Response,
    public errorBody?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    // Try to parse JSON error body if available
    let errorBody: string | undefined = errorText;
    try {
      const parsed = JSON.parse(errorText);
      if (typeof parsed === 'string') {
        errorBody = parsed;
      } else if (typeof parsed === 'object' && parsed !== null) {
        const p = parsed as Record<string, unknown>;
        const candidate =
          p.message ?? p.error ?? p.detail ?? p.title ?? p.Message ?? p.Error;
        if (typeof candidate === 'string' && candidate.trim().length > 0) {
          errorBody = candidate;
        } else {
          errorBody = errorText;
        }
      }
    } catch {
      // Not JSON, use text as-is
      errorBody = errorText;
    }
    throw new ApiError(
      `API Error: ${response.status} ${response.statusText}. ${errorText}`,
      response.status,
      response,
      errorBody
    );
  }

  // Handle NoContent (204) responses
  if (response.status === 204) {
    return undefined as T;
  }

  // Try to parse JSON, but handle empty responses
  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch (e) {
    return undefined as T;
  }
}

export async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return handleResponse<T>(response);
}

export async function post<TBody, TResp>(
  path: string,
  body: TBody
): Promise<TResp> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  return handleResponse<TResp>(response);
}

export async function del(path: string): Promise<void> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return handleResponse<void>(response);
}

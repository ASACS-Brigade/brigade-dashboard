export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:4000/api/v1";

type ApiEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  error?:
    | string
    | {
        message?: string | string[];
      };
};

export type Paginated<T> = {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("brigade_admin_access_token");
}

export function getStoredRefreshToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("brigade_admin_refresh_token");
}

export function setStoredAuth(tokens: {
  accessToken: string;
  refreshToken: string;
}) {
  window.localStorage.setItem("brigade_admin_access_token", tokens.accessToken);
  window.localStorage.setItem("brigade_admin_refresh_token", tokens.refreshToken);
}

export function clearStoredAuth() {
  window.localStorage.removeItem("brigade_admin_access_token");
  window.localStorage.removeItem("brigade_admin_refresh_token");
}

async function refreshStoredAuth() {
  const refreshToken = getStoredRefreshToken();

  if (!refreshToken) {
    return false;
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<{ tokens: { accessToken: string; refreshToken: string } }>
    | null;

  if (!response.ok || !payload?.data?.tokens) {
    clearStoredAuth();
    return false;
  }

  setStoredAuth(payload.data.tokens);
  return true;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth, headers, ...init } = options;
  const token = auth ? getStoredToken() : null;
  const requestInit: RequestInit = {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };
  let response = await fetch(`${API_BASE_URL}${path}`, requestInit);

  if (auth && response.status === 401 && (await refreshStoredAuth())) {
    const refreshedToken = getStoredToken();
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(refreshedToken ? { Authorization: `Bearer ${refreshedToken}` } : {}),
        ...headers,
      },
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok) {
    const errorMessage =
      typeof payload?.error === "object"
        ? Array.isArray(payload.error.message)
          ? payload.error.message.join(", ")
          : payload.error.message
        : payload?.error;

    throw new ApiError(
      payload?.message ?? errorMessage ?? "The request could not be completed.",
      response.status,
    );
  }

  return (payload?.data ?? payload) as T;
}

async function uploadFile(file: File, endpoint: "image" | "video") {
  const formData = new FormData();
  formData.append("file", file);

  const makeRequest = () => {
    const token = getStoredToken();
    return fetch(`${API_BASE_URL}/uploads/${endpoint}`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
  };

  let response = await makeRequest();

  if (response.status === 401 && (await refreshStoredAuth())) {
    response = await makeRequest();
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<UploadAsset>
    | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `The ${endpoint} could not be uploaded.`,
      response.status,
    );
  }

  return (payload?.data ?? payload) as UploadAsset;
}

export async function uploadImage(file: File) {
  return uploadFile(file, "image");
}

export async function uploadVideo(file: File) {
  return uploadFile(file, "video");
}

export function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type UploadAsset = {
  id: string;
  url: string;
  publicId?: string | null;
  folder?: string | null;
  width?: number | null;
  height?: number | null;
  format?: string | null;
  bytes?: number | null;
};


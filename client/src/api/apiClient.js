import axios from "axios";

const DEFAULT_TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor({
    code = "NETWORK_ERROR",
    message,
    status = 0,
    details = {},
    requestId,
    retryable = false,
    cause,
  }) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.requestId = requestId;
    this.retryable = retryable;
    this.cause = cause;
  }
}

const http = axios.create({
  baseURL: "/",
  timeout: DEFAULT_TIMEOUT_MS,
  headers: { Accept: "application/json" },
});

function delay(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function normalizeAxiosError(error) {
  if (axios.isCancel(error)) {
    return new ApiError({
      code: "REQUEST_ABORTED",
      message: "This request was cancelled.",
      retryable: false,
      cause: error,
    });
  }

  if (error.code === "ECONNABORTED") {
    return new ApiError({
      code: "REQUEST_TIMEOUT",
      message: "The library took too long to respond.",
      retryable: true,
      cause: error,
    });
  }

  const response = error.response;
  const payload = response?.data;
  const errorPayload = payload?.error;
  const status = response?.status || 0;

  return new ApiError({
    code: errorPayload?.code || (response ? `HTTP_${status}` : "NETWORK_ERROR"),
    message:
      errorPayload?.message ||
      (response
        ? "The library could not complete that request."
        : "Check your connection and try again."),
    status,
    details: errorPayload?.details || {},
    requestId:
      errorPayload?.requestId ||
      response?.headers?.["x-request-id"] ||
      undefined,
    retryable: !response || status === 429 || status >= 500,
    cause: error,
  });
}

export async function apiRequest(
  path,
  {
    method = "GET",
    headers,
    body,
    signal,
    timeout = DEFAULT_TIMEOUT_MS,
    retries = 1,
  } = {},
) {
  const upperMethod = method.toUpperCase();
  const retryCount = upperMethod === "GET" ? Math.max(0, retries) : 0;

  for (let attempt = 0; attempt <= retryCount; attempt += 1) {
    try {
      const response = await http.request({
        url: path,
        method: upperMethod,
        headers,
        data: body,
        signal,
        timeout,
      });
      return response.data;
    } catch (error) {
      const normalized = normalizeAxiosError(error);
      if (attempt < retryCount && normalized.retryable) {
        await delay(250 * 2 ** attempt);
        continue;
      }
      throw normalized;
    }
  }

  throw new ApiError({
    code: "NETWORK_ERROR",
    message: "Request failed.",
    retryable: true,
  });
}

export const apiClient = {
  get: (path, options) => apiRequest(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    apiRequest(path, { ...options, method: "POST", body }),
  patch: (path, body, options) =>
    apiRequest(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => apiRequest(path, { ...options, method: "DELETE" }),
};

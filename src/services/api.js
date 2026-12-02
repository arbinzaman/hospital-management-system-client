import {
  DEMO_ACCOUNTS,
  handleDemoRequest,
  isDemoMode,
  resetDemoDatabase,
} from "./demoApi";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://hms-server-uniceh.vercel.app/api/v1";

export { DEMO_ACCOUNTS, isDemoMode, resetDemoDatabase };

export const apiFetch = async (path, options = {}) => {
  const token = localStorage.getItem("LoginToken");
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData && options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (isDemoMode()) {
    return handleDemoRequest(path, { ...options, headers });
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  });
  return response.json();
};

export const apiDownload = async (path, fallbackFilename) => {
  const token = localStorage.getItem("LoginToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  let blob;
  let filename = fallbackFilename;

  if (isDemoMode()) {
    const result = await handleDemoRequest(path, { method: "GET", headers });
    if (!result?.__isBlob || !result.blob) {
      throw new Error(result?.error || "Unable to export report");
    }
    blob = result.blob;
    filename = fallbackFilename.replace(/\.xlsx$/i, ".csv");
  } else {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const response = await fetch(`${API_BASE_URL}${normalizedPath}`, { headers });
    if (!response.ok) throw new Error("Failed to download report");
    blob = await response.blob();
  }

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

import axios from "axios";

export function logFailure(source: string, error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const message = error instanceof Error ? error.message : "Unknown error";
  console.warn(`${source} failed${status ? ` (${status})` : ""}: ${message}`);
}

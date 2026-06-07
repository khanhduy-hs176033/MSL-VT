/** URL gốc backend, ví dụ: http://localhost:8080 */
export const API_HOST = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** URL base cho tất cả API endpoint, ví dụ: http://localhost:8080/api */
export const API_BASE = `${API_HOST}/api`;

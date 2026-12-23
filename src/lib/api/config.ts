export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000';

/** The API gives a path on itself, or a full address when files are on a CDN. */
export const fileUrl = (url: string) => (/^https?:/.test(url) ? url : `${API_URL}${url}`);

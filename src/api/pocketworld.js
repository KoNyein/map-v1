const BASE_URL = 'https://pocketworld.org';

const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000;

export async function fetchAPI(endpoint, cacheDuration = CACHE_DURATION) {
  const url = `${BASE_URL}${endpoint}`;
  const now = Date.now();
  const cached = cache.get(url);

  if (cached && now - cached.time < cacheDuration) {
    return cached.data;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    cache.set(url, { data, time: now });
    return data;
  } catch (error) {
    if (cached) return cached.data;
    throw error;
  }
}

export function clearCache() {
  cache.clear();
}

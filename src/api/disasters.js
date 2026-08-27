import { fetchAPI } from './pocketworld';

const FIVE_MIN = 5 * 60 * 1000;
const TEN_MIN = 10 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

export async function getEarthquakes() {
  return fetchAPI('/api/quakes', FIVE_MIN);
}

export async function getVolcanoes() {
  return fetchAPI('/api/volcanoes', HOUR);
}

export async function getStorms() {
  return fetchAPI('/api/storms', TEN_MIN);
}

export async function getWildfires() {
  return fetchAPI('/api/wildfires', TEN_MIN);
}

export async function getFloods() {
  return fetchAPI('/api/floods', TEN_MIN);
}

export async function getDrought() {
  return fetchAPI('/api/drought', HOUR);
}

export async function getTsunamis() {
  return fetchAPI('/api/tsunamis', FIVE_MIN);
}

export async function getDisasterNews(query = '', type = '', limit = 5) {
  let endpoint = `/api/disaster-news?limit=${limit}`;
  if (query) endpoint += `&q=${encodeURIComponent(query)}`;
  if (type) endpoint += `&type=${type}`;
  return fetchAPI(endpoint, TEN_MIN);
}

// api.js: every network call lives here.
const BASE = 'https://api.example.com'; // CodeLab mock API (practice data)

export async function searchCountries(name, region) {
  const params = new URLSearchParams();
  if (name) params.set('name', name);
  if (region) params.set('region', region);
  const response = await fetch(`${BASE}/countries?${params}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

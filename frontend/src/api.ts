import type { JobPosting, SavedJob, SearchFilters, SearchResponse } from "./types";

// Requests go to /api which Vite proxies to the FastAPI backend in dev.
const BASE = "/api";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function searchJobs(filters: SearchFilters): Promise<SearchResponse> {
  const params = new URLSearchParams({
    title: filters.title,
    distance: String(filters.distance),
    results_wanted: String(filters.results_wanted),
    is_remote: String(filters.is_remote),
  });
  if (filters.location.trim()) params.set("location", filters.location.trim());
  if (filters.job_type) params.set("job_type", filters.job_type);

  const res = await fetch(`${BASE}/search?${params.toString()}`);
  return handle<SearchResponse>(res);
}

export async function getSavedJobs(): Promise<SavedJob[]> {
  return handle<SavedJob[]>(await fetch(`${BASE}/saved`));
}

export async function saveJob(job: JobPosting): Promise<SavedJob> {
  const res = await fetch(`${BASE}/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job),
  });
  return handle<SavedJob>(res);
}

export async function deleteSavedJob(id: number): Promise<void> {
  return handle<void>(await fetch(`${BASE}/saved/${id}`, { method: "DELETE" }));
}

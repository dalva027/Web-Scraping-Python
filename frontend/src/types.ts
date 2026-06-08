export interface JobPosting {
  source_id: string | null;
  site: string | null;
  job_url: string;
  title: string;
  company: string | null;
  location: string | null;
  job_type: string | null;
  is_remote: boolean | null;
  description: string | null;
  min_amount: number | null;
  max_amount: number | null;
  currency: string | null;
  salary_interval: string | null;
  date_posted: string | null;
}

export interface SavedJob extends JobPosting {
  id: number;
  saved_at: string;
}

export interface SearchResponse {
  count: number;
  results: JobPosting[];
}

export interface SearchFilters {
  title: string;
  location: string;
  distance: number;
  job_type: string;
  results_wanted: number;
  is_remote: boolean;
}

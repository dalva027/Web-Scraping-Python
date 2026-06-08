import { useEffect, useMemo, useState } from "react";
import SearchForm from "./components/SearchForm";
import JobCard from "./components/JobCard";
import { deleteSavedJob, getSavedJobs, saveJob, searchJobs } from "./api";
import type { JobPosting, SavedJob, SearchFilters } from "./types";

type Tab = "search" | "saved";

export default function App() {
  const [tab, setTab] = useState<Tab>("search");

  const [results, setResults] = useState<JobPosting[]>([]);
  const [saved, setSaved] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyUrl, setBusyUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  // Set of saved job URLs so search results know what's already saved.
  const savedUrls = useMemo(() => new Set(saved.map((j) => j.job_url)), [saved]);

  useEffect(() => {
    refreshSaved();
  }, []);

  async function refreshSaved() {
    try {
      setSaved(await getSavedJobs());
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleSearch(filters: SearchFilters) {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await searchJobs(filters);
      setResults(res.results);
    } catch (e) {
      setError((e as Error).message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(job: JobPosting) {
    setBusyUrl(job.job_url);
    setError(null);
    try {
      const created = await saveJob(job);
      setSaved((prev) => [created, ...prev]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyUrl(null);
    }
  }

  async function handleRemove(id: number) {
    setError(null);
    try {
      await deleteSavedJob(id);
      setSaved((prev) => prev.filter((j) => j.id !== id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Entry-Level Job Scraper</h1>
        <p>Find entry-level software engineering & QA roles, then save the ones you want.</p>
        <nav className="tabs">
          <button
            className={tab === "search" ? "tab tab--active" : "tab"}
            onClick={() => setTab("search")}
          >
            Search
          </button>
          <button
            className={tab === "saved" ? "tab tab--active" : "tab"}
            onClick={() => setTab("saved")}
          >
            Saved ({saved.length})
          </button>
        </nav>
      </header>

      {error && <div className="alert">{error}</div>}

      {tab === "search" ? (
        <main className="layout">
          <aside className="sidebar">
            <SearchForm onSearch={handleSearch} loading={loading} />
          </aside>
          <section className="results">
            {loading && <p className="muted">Scraping job boards… this can take a moment.</p>}
            {!loading && searched && results.length === 0 && (
              <p className="muted">No postings found. Try widening the range or location.</p>
            )}
            {!loading && !searched && (
              <p className="muted">Set your filters and hit “Search jobs”.</p>
            )}
            <div className="grid">
              {results.map((job) => (
                <JobCard
                  key={job.job_url}
                  job={job}
                  mode="save"
                  onSave={handleSave}
                  isSaved={savedUrls.has(job.job_url)}
                  busy={busyUrl === job.job_url}
                />
              ))}
            </div>
          </section>
        </main>
      ) : (
        <main className="results results--full">
          {saved.length === 0 ? (
            <p className="muted">No saved postings yet. Save some from the Search tab.</p>
          ) : (
            <div className="grid">
              {saved.map((job) => (
                <JobCard key={job.id} job={job} mode="saved" onRemove={handleRemove} />
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  );
}

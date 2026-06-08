import type { JobPosting, SavedJob } from "../types";

interface Props {
  job: JobPosting | SavedJob;
  // "save" mode shows a Save button; "saved" mode shows a Remove button.
  mode: "save" | "saved";
  onSave?: (job: JobPosting) => void;
  onRemove?: (id: number) => void;
  isSaved?: boolean;
  busy?: boolean;
}

function formatSalary(job: JobPosting): string | null {
  if (job.min_amount == null && job.max_amount == null) return null;
  const currency = job.currency ?? "USD";
  const interval = job.salary_interval ? `/${job.salary_interval}` : "";
  const fmt = (n: number) => `${currency} ${Math.round(n).toLocaleString()}`;
  if (job.min_amount != null && job.max_amount != null) {
    return `${fmt(job.min_amount)} – ${fmt(job.max_amount)}${interval}`;
  }
  return `${fmt((job.min_amount ?? job.max_amount) as number)}${interval}`;
}

export default function JobCard({ job, mode, onSave, onRemove, isSaved, busy }: Props) {
  const salary = formatSalary(job);

  return (
    <article className="job-card">
      <div className="job-card__head">
        <h3 className="job-card__title">
          <a href={job.job_url} target="_blank" rel="noreferrer">
            {job.title}
          </a>
        </h3>
        {job.site && <span className="badge">{job.site}</span>}
      </div>

      <p className="job-card__meta">
        {job.company && <strong>{job.company}</strong>}
        {job.location && <span> · {job.location}</span>}
        {job.is_remote && <span className="badge badge--remote">Remote</span>}
      </p>

      <p className="job-card__sub">
        {job.job_type && <span>{job.job_type}</span>}
        {job.date_posted && <span> · posted {job.date_posted}</span>}
        {salary && <span> · {salary}</span>}
      </p>

      <div className="job-card__actions">
        {mode === "save" ? (
          <button
            className="btn btn--secondary"
            disabled={isSaved || busy}
            onClick={() => onSave?.(job)}
          >
            {isSaved ? "Saved ✓" : "Save"}
          </button>
        ) : (
          <button
            className="btn btn--danger"
            disabled={busy}
            onClick={() => onRemove?.((job as SavedJob).id)}
          >
            Remove
          </button>
        )}
      </div>
    </article>
  );
}

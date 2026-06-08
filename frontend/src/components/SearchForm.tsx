import { useState } from "react";
import type { SearchFilters } from "../types";

interface Props {
  onSearch: (filters: SearchFilters) => void;
  loading: boolean;
}

// Preset keys match JOB_PRESETS on the backend.
const TITLE_PRESETS = [
  { value: "software-engineer", label: "Software Engineer (entry level)" },
  { value: "qa-engineer", label: "QA Engineer (entry level)" },
];

const JOB_TYPES = [
  { value: "", label: "Any type" },
  { value: "fulltime", label: "Full-time" },
  { value: "parttime", label: "Part-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
];

export default function SearchForm({ onSearch, loading }: Props) {
  const [preset, setPreset] = useState("software-engineer");
  const [customTitle, setCustomTitle] = useState("");
  const [location, setLocation] = useState("");
  const [distance, setDistance] = useState(25);
  const [jobType, setJobType] = useState("");
  const [resultsWanted, setResultsWanted] = useState(25);
  const [isRemote, setIsRemote] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const title = customTitle.trim() || preset;
    onSearch({
      title,
      location,
      distance,
      job_type: jobType,
      results_wanted: resultsWanted,
      is_remote: isRemote,
    });
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="preset">Job title</label>
        <select id="preset" value={preset} onChange={(e) => setPreset(e.target.value)}>
          {TITLE_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="customTitle">Custom title (optional)</label>
        <input
          id="customTitle"
          type="text"
          placeholder="e.g. junior backend developer"
          value={customTitle}
          onChange={(e) => setCustomTitle(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="location">Location</label>
        <input
          id="location"
          type="text"
          placeholder="City, State"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="distance">Range: {distance} mi</label>
        <input
          id="distance"
          type="range"
          min={0}
          max={100}
          step={5}
          value={distance}
          onChange={(e) => setDistance(Number(e.target.value))}
        />
      </div>

      <div className="field">
        <label htmlFor="jobType">Job type</label>
        <select id="jobType" value={jobType} onChange={(e) => setJobType(e.target.value)}>
          {JOB_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="results">Max results: {resultsWanted}</label>
        <input
          id="results"
          type="range"
          min={10}
          max={100}
          step={5}
          value={resultsWanted}
          onChange={(e) => setResultsWanted(Number(e.target.value))}
        />
      </div>

      <div className="field field--checkbox">
        <label>
          <input
            type="checkbox"
            checked={isRemote}
            onChange={(e) => setIsRemote(e.target.checked)}
          />
          Remote only
        </label>
      </div>

      <button type="submit" className="btn btn--primary" disabled={loading}>
        {loading ? "Searching…" : "Search jobs"}
      </button>
    </form>
  );
}

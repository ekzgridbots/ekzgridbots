"use client";

import { useState } from "react";
import type { ReceptionistBuild } from "@/lib/types";

export function IngestForm() {
  const [url, setUrl] = useState("https://nationsecurity.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [build, setBuild] = useState<ReceptionistBuild | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = (await response.json()) as { build?: ReceptionistBuild; error?: string };
      if (!response.ok || !json.build) {
        throw new Error(json.error || "Ingest failed");
      }
      setBuild(json.build);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ingest failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <form className="ingest" onSubmit={onSubmit}>
        <label className="meta" htmlFor="source-url">
          Google Business Profile or website URL
        </label>
        <input
          id="source-url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://maps.google.com/… or https://yourbusiness.com"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Reading the business…" : "Build the $297 receptionist"}
        </button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {build ? <BuildPreview build={build} /> : null}
    </div>
  );
}

function BuildPreview({ build }: { build: ReceptionistBuild }) {
  return (
    <div style={{ marginTop: 20 }}>
      <p className="ok">
        Built {build.profile.name} from {build.profile.sourceKind === "website" ? "website" : "Google Business Profile"}.
      </p>
      <p className="meta">
        {build.profile.phone ?? "No phone published"} · {build.profile.email ?? "No email published"} ·{" "}
        {build.retellAgentId ? `Retell ${build.retellAgentId}` : build.retellError}
      </p>
      <div className="split" style={{ marginTop: 16 }}>
        <div>
          <h3>Services</h3>
          <ul className="list">
            {build.profile.services.slice(0, 8).map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Never claim</h3>
          <ul className="list">
            {build.profile.neverClaim.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>
      <h3>Agent opening</h3>
      <p className="meta">{build.beginMessage}</p>
      <h3>Prompt</h3>
      <pre>{build.prompt}</pre>
    </div>
  );
}

import { listBuilds, listLeads } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [builds, leads] = await Promise.all([listBuilds(), listLeads()]);
  const latest = builds[0];

  return (
    <main className="shell">
      <nav className="nav">
        <div className="brand">EKZ Grid · Command center</div>
        <div>
          <a href="/">New receptionist</a>
        </div>
      </nav>
      <h1>Live desk</h1>
      <p className="lede">
        {latest
          ? `${latest.profile.name} · $${latest.priceUsdPerMonth}/mo · 24/7`
          : "No receptionist built yet. Paste a site or Google Business Profile on the home page."}
      </p>

      <div className="grid" style={{ marginTop: 28 }}>
        <section className="card">
          <h2>Leads</h2>
          {leads.length === 0 ? (
            <p className="meta">Waiting for the first Retell post-call webhook.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Service</th>
                  <th>Urgency</th>
                  <th>HubSpot</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>{new Date(lead.createdAt).toLocaleString()}</td>
                    <td>{lead.name ?? "—"}</td>
                    <td>{lead.phone ?? "—"}</td>
                    <td>{lead.service ?? "—"}</td>
                    <td>{lead.urgency ?? "—"}</td>
                    <td>{lead.hubspotContactId ?? "local only"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Builds</h2>
          {builds.length === 0 ? (
            <p className="meta">None yet.</p>
          ) : (
            <ul className="list">
              {builds.map((build) => (
                <li key={build.id}>
                  {build.profile.name} — {build.profile.sourceUrl} —{" "}
                  {build.retellAgentId ?? "prompt only"}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

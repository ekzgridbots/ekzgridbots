import { IngestForm } from "@/components/IngestForm";

export default function HomePage() {
  return (
    <main className="shell">
      <nav className="nav">
        <div className="brand">EKZ Grid · ClaudeFO</div>
        <div>
          <a href="/dashboard">Command center</a>
        </div>
      </nav>
      <section className="hero">
        <div>
          <p className="pill">24/7 voice · EN/ES · CRM handoff</p>
          <h1>A receptionist that never sleeps. $297 a month.</h1>
          <p className="lede">
            Paste a Google Business Profile or website. We pull services, hours, and FAQs,
            write the Retell agent, and send every captured lead to HubSpot.
          </p>
          <div className="price-row">
            <div className="price">
              $297<span>/month</span>
            </div>
            <span className="meta">Paid 30-day pilot, then keep 24/7 coverage.</span>
          </div>
          <ul className="list">
            <li>AI-honest greeting. One question per turn. Spanish locks once it starts.</li>
            <li>Lead fields: name, phone, email, service, urgency, reason, summary.</li>
            <li>Never fakes a booking or text. Offers a callback instead.</li>
          </ul>
        </div>
        <IngestForm />
      </section>
    </main>
  );
}

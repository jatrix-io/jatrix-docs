import type { ReactNode } from "react";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import Layout from "@theme/Layout";
import UserMatrix from "@site/src/components/UserMatrix";
import styles from "./index.module.css";

const SPEC_URL = "https://github.com/jatrix-io/jatrix-spec";
const GITHUB_URL = "https://github.com/jatrix-io";

const DECISIONS: { id: string; title: string; status: "accepted" | "proposed" | "decision"; area: string }[] = [
  { id: "ADR-0012", title: "Control-plane authorization", status: "accepted", area: "governance" },
  { id: "ADR-0008", title: "Service-to-service authorization with a delegated subject", status: "accepted", area: "security" },
  { id: "ADR-0007", title: "Asymmetric JWT signing and JWKS", status: "proposed", area: "identity" },
  { id: "ADR-0004", title: "Billing and subscriptions with Wompi in Colombia", status: "proposed", area: "billing" },
  { id: "ADR-0003", title: "Why v1 does not use row-level security", status: "decision", area: "data" },
  { id: "ADR-0001", title: "One shared schema, isolated by org and tenant", status: "decision", area: "data" },
];

const FEATURES = [
  { k: "identity", title: "One identity across products", body: "RS256-signed JWTs carry organization, tenant and product context. One login layer for every product you ship." },
  { k: "tenant_id", title: "Isolation by default", body: "Every query filters by organization and tenant. Context comes from the token, never from the request body." },
  { k: "product_id", title: "Roles scoped per product", body: "Admin in the CRM, read-only in the WMS. No inheritance, no global roles, no surprises." },
  { k: "audit_log", title: "Audit in the same transaction", body: "Every state change writes its audit row in the same database transaction. Nothing drifts." },
  { k: "entitlements", title: "Feature control per tenant", body: "Turn product capabilities on or off for each tenant without redeploying your app." },
  { k: "/v1 → /v2", title: "Nothing breaks quietly", body: "A breaking change is a new API version. Your integration keeps working." },
];

const WAYS = [
  { k: "read", title: "Learn from the decisions", body: "Each ADR explains the problem, the options, and why we chose one.", cta: "Read the ADRs ↗", href: `${SPEC_URL}/tree/main/decisions` },
  { k: "ask", title: "Start a discussion", body: "Questions, ideas, or a better way to do it. We answer in public so it helps others too.", cta: "GitHub ↗", href: GITHUB_URL },
  { k: "contribute", title: "Send your first change", body: "Pick an issue labeled good first issue and sign off your commits with git commit -s.", cta: "See issues ↗", href: GITHUB_URL },
  { k: "sustain", title: "Sponsor the work", body: "Your support pays for maintainer time, CI, and security audits.", cta: "Sponsor ↗", href: "https://github.com/sponsors/procode-ind" },
];

const STEPS = [
  { n: "01", title: "Model your organization", body: "Register your company, define products (CRM, WMS…), and their roles and permissions." },
  { n: "02", title: "Onboard tenants and users", body: "Add each customer as a tenant, invite users, and assign roles per product. All over the API." },
  { n: "03", title: "Consume the token", body: "Your app verifies the JWT and asks JATRIX who can do what. JATRIX keeps the record." },
];

export default function Home(): ReactNode {
  useBrokenLinks().collectAnchor("community");
  return (
    <Layout
      title="JATRIX — open-source governance for multi-tenant SaaS"
      description="Identity, tenants, product-scoped roles and audit in one open-source service. Spec, decisions and code in the open."
    >
      <main className={styles.page}>
        {/* ── hero ─────────────────────────────────────────── */}
        <section className={styles.hero}>
          <div className={`${styles.wrap} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <span className={styles.label}>
                <b>jatrix@github</b>:<i>~</i>$ # open-source governance for multi-tenant SaaS
              </span>
              <h1>
                Who can do what, in every tenant, <span>decided in one place.</span>
              </h1>
              <p className={styles.lede}>
                <strong>JATRIX</strong> handles identity, organizations, tenants, per-product roles and
                entitlements in one service. Your product keeps its business logic. It is{" "}
                <strong>open source</strong>: the specification, every decision and the code are public, so
                you can read it, run it and make it better.
              </p>
              <div className={styles.row}>
                <a className={`${styles.btn} ${styles.primary}`} href="/docs/intro">
                  Get started
                </a>
                <a className={styles.btn} href={GITHUB_URL} target="_blank" rel="noopener">
                  GitHub ↗
                </a>
                <a className={styles.btn} href={SPEC_URL} target="_blank" rel="noopener">
                  Read the spec ↗
                </a>
              </div>
              <p className={styles.note}>
                <a className={styles.license} href={`${GITHUB_URL}/jatrix/blob/main/LICENSE`} target="_blank" rel="noopener">
                  Apache-2.0
                </a>{" "}
                Go · PostgreSQL · OpenAPI v1 · built in the open by ProCode Ind
              </p>
            </div>

            <UserMatrix />
          </div>
        </section>

        {/* ── decisions ────────────────────────────────────── */}
        <section className={styles.block}>
          <div className={styles.wrap}>
            <div className={styles.secHead}>
              <span className={styles.label}>
                <i>~/decisions</i>$ ls -t
              </span>
              <div>
                <h2>Written down before it is built.</h2>
                <p>
                  Every structural change starts as an Architecture Decision Record: the problem, the options,
                  and why we chose one. Mistakes included.
                </p>
              </div>
            </div>
        <aside className={styles.notebook} aria-labelledby="nb-title">
          <div className={styles.nbHead}>
            <span className={styles.nbT} id="nb-title">~/jatrix/decisions</span>
            <span className={styles.nbC}>ls -t</span>
          </div>
          <ul className={styles.nbList}>
            {DECISIONS.map((d) => (
              <li key={d.id}>
                <span className={styles.nbId}>{d.id}</span>
                <span className={styles.nbTitle}>{d.title}</span>
                <span className={`${styles.nbSt} ${d.status === "accepted" ? styles.acc : d.status === "proposed" ? styles.pro : ""}`}>
                  {d.status}
                </span>
                <span className={styles.nbArea}>
                  <span>jatrix</span> · {d.area}
                </span>
              </li>
            ))}
          </ul>
          <a className={styles.nbFoot} href={`${SPEC_URL}/tree/main/decisions`} target="_blank" rel="noopener">
            Every structural change starts as an ADR. Read them on GitHub ↗
          </a>
        </aside>
          </div>
        </section>

        {/* ── features ─────────────────────────────────────── */}
        <section className={styles.block}>
          <div className={styles.wrap}>
            <div className={styles.secHead}>
              <span className={styles.label}>
                <i>~/features</i>$ ls
              </span>
              <div>
                <h2>Everything your SaaS needs to govern access.</h2>
                <p>Stop rebuilding auth for every product. One control plane, the same rules for all of them.</p>
              </div>
            </div>
            <div className={styles.cells}>
              {FEATURES.map((f) => (
                <div className={styles.cell} key={f.k}>
                  <span className={styles.k}>{f.k}</span>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── api ──────────────────────────────────────────── */}
        <section className={styles.block}>
          <div className={styles.wrap}>
            <div className={styles.secHead}>
              <span className={styles.label}>
                <i>~/api</i>$ cat quickstart.sh
              </span>
              <div>
                <h2>Plain REST. Versioned. Documented end to end.</h2>
                <p>No SDK lock-in and no bespoke middleware. Your app calls the API and reads the token.</p>
              </div>
            </div>
            <div className={styles.split}>
              <div className={styles.code}>
                <div className={styles.codeHead}>
                  <span>quickstart.sh</span>
                  <span>/v1</span>
                </div>
                <pre>
                  <span className={styles.cm}># 1 · create a tenant for a new customer</span>
                  {"\n"}
                  <span className={styles.kw}>POST</span> /v1/organizations/{"{orgId}"}/tenants
                  {"\n"}
                  {"{ "}
                  <span className={styles.s}>"name"</span>: <span className={styles.s}>"Acme Corp"</span>, <span className={styles.s}>"slug"</span>: <span className={styles.s}>"acme"</span>, <span className={styles.s}>"status"</span>: <span className={styles.s}>"active"</span>
                  {" }"}
                  {"\n\n"}
                  <span className={styles.cm}># 2 · give a user a role, scoped to tenant + product</span>
                  {"\n"}
                  <span className={styles.kw}>POST</span> /v1/organizations/{"{orgId}"}/role-assignments
                  {"\n"}
                  {"{ "}
                  <span className={styles.s}>"tenant_id"</span>, <span className={styles.s}>"product_id"</span>, <span className={styles.s}>"user_id"</span>, <span className={styles.s}>"role_id"</span>
                  {" }"}
                  {"\n\n"}
                  <span className={styles.cm}># 3 · who in this tenant can create orders?</span>
                  {"\n"}
                  <span className={styles.kw}>GET</span> /v1/organizations/{"{orgId}"}/tenants/{"{tenantId}"}/users/by-permission
                  {"\n"}
                  {"    "}?permission=orders:create&amp;product_id=…
                </pre>
              </div>
              <ol className={styles.steps}>
                {STEPS.map((s) => (
                  <li key={s.n}>
                    <span className={styles.k}>step {s.n}</span>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── community ────────────────────────────────────── */}
        <section className={styles.block} id="community">
          <div className={styles.wrap}>
            <div className={styles.secHead}>
              <span className={styles.label}>
                <i>~/community</i>$ cat CONTRIBUTING.md
              </span>
              <div>
                <h2>There is room for you, whether you know a lot or are just starting.</h2>
                <p>
                  Conversations happen in public, in English or Spanish. The rules for taking part are written
                  down and the same for everyone.
                </p>
              </div>
            </div>
            <div className={styles.ways}>
              {WAYS.map((w) => (
                <div className={styles.way} key={w.k}>
                  <span className={styles.wayK}>{w.k}</span>
                  <h3>{w.title}</h3>
                  <p>{w.body}</p>
                  <a href={w.href} {...(w.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                    {w.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── contact ──────────────────────────────────────── */}
        <section className={styles.contact}>
          <div className={`${styles.wrap} ${styles.contactIn}`}>
            <div>
              <span className={styles.label}>
                <i>~/contact</i>$ mail
              </span>
              <h2>Questions before you integrate?</h2>
              <p>Open a discussion on GitHub so the answer helps others too, or write to us directly.</p>
            </div>
            <div>
              <div className={styles.copyrow}>
                <code>jespinel@procodeind.com</code>
                <a href="mailto:jespinel@procodeind.com">Mail</a>
              </div>
              <p className={styles.smallNote}>Security reports: same address, with [SECURITY] in the subject.</p>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}

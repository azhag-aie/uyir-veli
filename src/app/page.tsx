import { HomeRouteClient } from '../ui/screens/HomeRouteClient.tsx';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

export default function HomePage() {
  return (
    <>
      <HomeRouteClient />
      <noscript>
        <section aria-label="Uyir Veli Zero-JS Knowledge Summary">
          <h1>உயிர் வேலி (Uyir Veli)</h1>
          <p>
            Zero-backend, offline-first Tamil &amp; English Ainthinai Bio-Fencing
            Knowledge Base &amp; Bill of Materials (BOM) Recommendation Engine
            for Tamil Nadu Agroecology (31 verified species).
          </p>
          <dl>
            <dt>Outer Defense Layer (வெளிப்புற அடுக்கு, 4–8 ft)</dt>
            <dd>
              Thorny, xerophytic, and deterrent species protecting crops from
              elephants, wild boar, cattle, and trespassers.
            </dd>
            <dt>Core Structural Layer (நடு அடுக்கு, 15–30 ft)</dt>
            <dd>
              Deep-rooted windbreak, timber, and nitrogen-fixing trees
              stabilizing farm microclimates.
            </dd>
            <dt>Inner Functional Layer (உட்புற அடுக்கு, 2–6 ft)</dt>
            <dd>
              Pest-repellent, medicinal, fodder, green-manure, and pollinator
              shrubs along the crop-facing edge.
            </dd>
          </dl>
          <h2>AI &amp; Markdown Documentation Mirrors</h2>
          <ul>
            <li><a href={`${basePath}/llms.txt`}>llms.txt (AI Index)</a></li>
            <li><a href={`${basePath}/llms-full.txt`}>llms-full.txt (Full Corpus)</a></li>
            <li><a href={`${basePath}/book/00-INDEX-AND-PREFACE.md`}>00: Preface &amp; Contents</a></li>
            <li><a href={`${basePath}/book/01-THE-PROBLEM.md`}>01: The Problem</a></li>
            <li><a href={`${basePath}/book/02-SANGAM-AND-ITTERI.md`}>02: Sangam &amp; Itteri</a></li>
            <li><a href={`${basePath}/book/03-AINTHINAI-ECOLOGY.md`}>03: Ainthinai Ecology</a></li>
            <li><a href={`${basePath}/book/04-LIVING-PHARMACY-AND-ECOSYSTEM.md`}>04: Living Pharmacy</a></li>
            <li><a href={`${basePath}/book/05-CHALLENGES-AND-MITIGATION.md`}>05: Challenges &amp; Mitigation</a></li>
            <li><a href={`${basePath}/book/06-ANALYSIS-AND-COMPARISON.md`}>06: Analysis &amp; Comparison</a></li>
            <li><a href={`${basePath}/book/07-CONCLUSION.md`}>07: Conclusion</a></li>
          </ul>
        </section>
      </noscript>
    </>
  );
}

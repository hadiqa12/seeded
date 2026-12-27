import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <p className="eyebrow">Seeded</p>
      <h1>Plant not found</h1>
      <p className="lede">That plant is not in the Seeded catalog.</p>
      <p>
        <Link className="text-link" href="/">
          Back to Seeded
        </Link>
      </p>
    </main>
  );
}

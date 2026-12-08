export default function Placeholder({ title }: { title: string }) {
  return (
    <section className="page">
      <h1>{title}</h1>
      <div className="well muted">Coming soon.</div>
    </section>
  );
}
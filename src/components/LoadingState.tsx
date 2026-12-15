export function LoadingState() {
  return (
    <section className="card" aria-labelledby="loading-heading" aria-busy="true">
      <h2 id="loading-heading">Loading the suggestion</h2>
      <p role="status">Loading the suggestion. The recorded lines will appear when the file is ready.</p>
    </section>
  )
}

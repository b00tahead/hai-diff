export function OversightLegend() {
  return (
    <section className="card" aria-labelledby="oversight-heading">
      <h2 id="oversight-heading">Who decides</h2>
      <div className="oversight-grid">
        <div className="stack">
          <h3>The suggestion may</h3>
          <ul className="list">
            <li>Propose replacement text for one named line of interface copy.</li>
            <li>Include one sentence on why that wording was proposed.</li>
          </ul>
          <h3>The suggestion may not</h3>
          <ul className="list">
            <li>Change the current copy.</li>
            <li>Bypass a failed wording check.</li>
            <li>Pick the winning line.</li>
            <li>Write the reason stored on the decision record.</li>
          </ul>
        </div>
        <div className="stack">
          <h3>You decide</h3>
          <ul className="list">
            <li>Choose the screen to review.</li>
            <li>Keep the current copy, take the suggestion, or rewrite the line.</li>
            <li>Give a reason when you keep or rewrite instead of a suggestion that passed the check.</li>
            <li>Seal the record only after every line has a decision and the chosen text passes.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

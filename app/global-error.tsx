"use client";

/** Shown when the root layout itself fails, so it cannot rely on the site's styles, fonts or components. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const button = { font: "inherit", cursor: "pointer", border: 0, borderRadius: 999, padding: "1rem 1.75rem", background: "#141210", color: "#f5f3ee" };
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", alignContent: "center", padding: "2rem clamp(1.25rem, 4vw, 4rem)", boxSizing: "border-box", background: "#f5f3ee", color: "#141210", font: "400 1.125rem/1.6 system-ui, sans-serif" }}>
        <title>Something went wrong | Swarajya Industries</title>
        <main>
          <h1 style={{ margin: 0, maxWidth: "14ch", font: "400 clamp(2.75rem, 7vw, 6rem)/1 Georgia, serif", letterSpacing: "-0.03em" }}>The site did not load properly.</h1>
          <p style={{ maxWidth: "46ch", margin: "2rem 0" }}>The fault is on our side. Try again in a moment.</p>
          <button type="button" onClick={() => retry()} style={button}>Try again</button>
        </main>
      </body>
    </html>
  );
}

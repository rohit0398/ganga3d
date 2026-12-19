'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="container">
      <div className="success-panel">
        <p className="eyebrow">SOMETHING DID NOT LOAD</p>
        <h1>Let’s try that again.</h1>
        <p>Please reload this section or call +91 78372 18919 if you need help.</p>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </section>
  );
}

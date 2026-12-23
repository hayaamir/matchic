"use client";

const ErrorPage = ({ reset }: { reset: () => void }) => {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl">משהו השתבש אצלנו</h1>
      <p className="mt-2 text-ink-soft">הנתונים שלך שמורים. אפשר לנסות שוב.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">לנסות שוב</button>
    </div>
  );
};

export default ErrorPage;

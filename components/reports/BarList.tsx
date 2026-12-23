type BarListProps = { title: string; note?: string; items: { label: string; count: number }[] };

export const BarList = ({ title, note, items }: BarListProps) => {
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <section className="break-inside-avoid">
      <h2 className="text-2xl">{title}</h2>
      {note && <p className="text-sm text-ink-muted">{note}</p>}
      {items.every((i) => i.count === 0) ? (
        <p className="mt-3 text-ink-muted">עוד אין נתונים.</p>
      ) : (
        <dl className="mt-4 space-y-2.5">
          {items.map((item) => (
            <div key={item.label} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-[15px]">
              <dt className="truncate" title={item.label}>{item.label}</dt>
              <dd className="contents">
                <span aria-hidden="true" className="h-5">
                  {item.count > 0 && <span className="block h-full rounded-e-md bg-accent [print-color-adjust:exact]" style={{ width: `${(item.count / max) * 100}%` }} />}
                </span>
                <span className="font-medium">{item.count}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
};

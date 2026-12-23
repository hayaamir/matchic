type PageHeaderProps = { title: string; text?: React.ReactNode; children?: React.ReactNode };

export const PageHeader = ({ title, text, children }: PageHeaderProps) => {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-ink-soft">{text}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap gap-2">{children}</div>}
    </div>
  );
};

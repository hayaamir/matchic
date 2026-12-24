import { Still } from "./Still";

type EmptyStateProps = { title: string; text: string; children?: React.ReactNode };

export const EmptyState = ({ title, text, children }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-paper px-6 py-10 text-center">
      <Still name="cards" className="mb-5 h-auto w-40" />
      <h2 className="text-3xl">{title}</h2>
      <p className="mt-2 max-w-md text-ink-soft">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
};

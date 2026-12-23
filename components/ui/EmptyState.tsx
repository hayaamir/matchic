import { Ribbon } from "./Ribbon";

type EmptyStateProps = { title: string; text: string; children?: React.ReactNode };

export const EmptyState = ({ title, text, children }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-paper px-6 py-12 text-center">
      <Ribbon className="mb-5 w-24" />
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 max-w-md text-ink-soft">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
};

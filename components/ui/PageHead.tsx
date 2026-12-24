export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-10 pb-8 md:pt-14">
      <h1 className="title-1 max-w-[18ch]">{title}</h1>
      {children && <div className="mt-4 max-w-[62ch] text-lg">{children}</div>}
    </div>
  );
}

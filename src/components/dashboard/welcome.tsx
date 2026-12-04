export function Welcome({ eyebrow, name, children }: { eyebrow: string; name: string | null; children?: React.ReactNode }) {
  return (
    <div className="animate-rise space-y-2">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-berry-600">{eyebrow}</p>
      <h1 className="text-balance text-4xl font-medium sm:text-5xl">
        Welcome{name ? <>, <em className="italic text-primary">{name.split(" ")[0]}</em></> : null}.
      </h1>
      {children && <p className="max-w-2xl text-muted-foreground">{children}</p>}
    </div>
  );
}

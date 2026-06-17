interface HeaderProps {
  room: string;
}

export function Header({ room }: HeaderProps) {
  return (
    <header className="px-5 pt-7 pb-5 flex items-center justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-[0.12em] text-ink/40 font-medium mb-0.5">
          Welcome to
        </p>
        <h1 className="font-display font-semibold text-2xl text-ink leading-none">
          The Gadag House
        </h1>
      </div>
      <div className="bg-brass/15 border border-brass/30 rounded-full px-4 py-2 flex flex-col items-center">
        <span className="text-[9px] uppercase tracking-wide text-brass font-semibold leading-none">
          Room
        </span>
        <span className="font-display font-semibold text-lg text-ink leading-tight">
          {room}
        </span>
      </div>
    </header>
  );
}

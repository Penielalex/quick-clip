import Link from "next/link";

type HeaderProps = {
  roomName?: string;
};

export default function Header({ roomName }: HeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-zinc-100 transition-colors hover:text-blue-400"
        >
          QuickClip
        </Link>
        {roomName ? (
          <span className="truncate rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1 font-mono text-sm text-zinc-300">
            {roomName}
          </span>
        ) : null}
      </div>
    </header>
  );
}

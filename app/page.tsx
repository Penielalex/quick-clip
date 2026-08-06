"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";

export default function HomePage() {
  const router = useRouter();
  const [room, setRoom] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    const trimmed = room.trim();

    if (!trimmed) {
      setError("Please enter a room name.");
      return;
    }

    // Avoid path-breaking characters while keeping URLs readable
    if (!/^[\w .-]+$/.test(trimmed)) {
      setError("Use letters, numbers, spaces, dots, hyphens, or underscores.");
      return;
    }

    setError(null);
    router.push(`/room/${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-xl shadow-black/40">
          <h1 className="text-center text-3xl font-semibold tracking-tight text-zinc-50">
            QuickClip
          </h1>
          <p className="mt-2 text-center text-sm text-zinc-400">
            Temporary shared clipboard for your devices
          </p>

          <form onSubmit={handleJoin} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="room"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Room
              </label>
              <input
                id="room"
                type="text"
                value={room}
                onChange={(e) => {
                  setRoom(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. laptop-phone"
                autoFocus
                autoComplete="off"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {error ? (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
            >
              Join
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

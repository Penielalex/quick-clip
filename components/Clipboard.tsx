"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "./Toast";

type RoomPayload = {
  text: string;
  updatedAt: number;
};

type ClipboardProps = {
  room: string;
};

function formatTime(timestamp: number | null): string {
  if (!timestamp) return "—";
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function Clipboard({ room }: ClipboardProps) {
  const [text, setText] = useState("");
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading" | "synced" | "saving" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const textRef = useRef(text);
  const updatedAtRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  textRef.current = text;
  updatedAtRef.current = updatedAt;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 1600);
  }, []);

  const save = useCallback(
    async (value: string) => {
      if (savingRef.current) return;
      savingRef.current = true;
      setStatus("saving");
      setErrorMessage(null);

      try {
        const res = await fetch(`/api/room/${encodeURIComponent(room)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: value }),
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error ?? "Failed to save.");
        }

        const data = (await res.json()) as RoomPayload;
        dirtyRef.current = false;
        setUpdatedAt(data.updatedAt);
        updatedAtRef.current = data.updatedAt;
        setStatus("synced");
      } catch (err) {
        setStatus("error");
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to save. Check your connection.",
        );
      } finally {
        savingRef.current = false;
      }
    },
    [room],
  );

  const scheduleSave = useCallback(
    (value: string) => {
      dirtyRef.current = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void save(value);
      }, 500);
    },
    [save],
  );

  // Initial load
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/room/${encodeURIComponent(room)}`);
        if (!res.ok) {
          throw new Error("Could not load room.");
        }
        const data = (await res.json()) as RoomPayload;
        if (cancelled) return;
        setText(data.text);
        setUpdatedAt(data.updatedAt);
        updatedAtRef.current = data.updatedAt;
        setStatus("synced");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setErrorMessage("Network error while loading the room.");
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [room]);

  // Poll every 1s for remote changes
  useEffect(() => {
    const id = setInterval(async () => {
      if (dirtyRef.current || savingRef.current) return;

      try {
        const res = await fetch(`/api/room/${encodeURIComponent(room)}`);
        if (!res.ok) return;
        const data = (await res.json()) as RoomPayload;

        if (
          updatedAtRef.current !== null &&
          data.updatedAt > updatedAtRef.current
        ) {
          setText(data.text);
          setUpdatedAt(data.updatedAt);
          updatedAtRef.current = data.updatedAt;
          setStatus("synced");
          setErrorMessage(null);
        }
      } catch {
        // Soft-fail polling; keep last known state
      }
    }, 1000);

    return () => clearInterval(id);
  }, [room]);

  // Auto-focus textarea
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // Ctrl/Cmd + S
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (debounceRef.current) clearTimeout(debounceRef.current);
        dirtyRef.current = true;
        void save(textRef.current);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [save]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function handleChange(value: string) {
    setText(value);
    scheduleSave(value);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied!");
    } catch {
      setErrorMessage("Could not copy to clipboard.");
      setStatus("error");
    }
  }

  function handleClear() {
    setText("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    dirtyRef.current = true;
    void save("");
  }

  async function handleCopyRoomUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Room URL copied!");
    } catch {
      setErrorMessage("Could not copy room URL.");
      setStatus("error");
    }
  }

  const statusLabel = {
    loading: "Loading…",
    synced: "Synced",
    saving: "Saving…",
    error: "Error",
  }[status];

  const statusColor = {
    loading: "bg-zinc-500",
    synced: "bg-emerald-500",
    saving: "bg-blue-500",
    error: "bg-red-500",
  }[status];

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          <span>{statusLabel}</span>
          {status === "saving" ? (
            <span
              className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-600 border-t-blue-400"
              aria-hidden
            />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          <span>{text.length.toLocaleString()} characters</span>
          <span>Updated {formatTime(updatedAt)}</span>
        </div>
      </div>

      {errorMessage ? (
        <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300">
          {errorMessage}
        </p>
      ) : null}

      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Paste or type something to share…"
        spellCheck={false}
        className="min-h-[50vh] w-full flex-1 resize-y rounded-xl border border-zinc-800 bg-zinc-900 p-4 font-mono text-sm leading-relaxed text-zinc-100 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
            dirtyRef.current = true;
            void save(text);
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
        >
          Copy
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => void handleCopyRoomUrl()}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
        >
          Copy room URL
        </button>
      </div>

      <p className="text-xs text-zinc-600">
        Autosaves after you stop typing ·{" "}
        <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
          Ctrl
        </kbd>
        +
        <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
          S
        </kbd>{" "}
        to save now · Polls every 1s
      </p>

      <Toast message={toastMessage} visible={toastVisible} />
    </div>
  );
}

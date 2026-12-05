"use client";

import { useRef, useState } from "react";

export function PhotoField({
  name,
  label,
  hint,
}: {
  name: string;
  label: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setFiles([]);
  }

  return (
    <div className="block text-sm">
      <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</span>
      {hint ? <p className="mt-1 text-sm text-[var(--muted)]">{hint}</p> : null}
      <input
        ref={inputRef}
        data-photo-field={name}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        className="mt-2 block w-full text-sm"
      />
      {files.length ? (
        <div className="mt-2 text-sm">
          <p>
            {files.length} photo{files.length === 1 ? "" : "s"} queued — only these upload when you save.
          </p>
          <ul className="mt-1 list-disc pl-5 text-[var(--muted)]">
            {files.map((f) => (
              <li key={`${f.name}-${f.size}-${f.lastModified}`}>{f.name}</li>
            ))}
          </ul>
          <button type="button" onClick={clear} className="mt-1 underline">
            Clear queued photos
          </button>
        </div>
      ) : (
        <p className="mt-1 text-sm text-[var(--muted)]">Leave empty to keep current photos.</p>
      )}
    </div>
  );
}

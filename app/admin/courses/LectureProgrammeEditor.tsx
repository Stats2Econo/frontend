"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import type { LectureTopic } from "@/lib/types";

interface Row {
  key: number;
  title: string;
  points: { key: number; text: string }[];
}

// React list keys for rows and sub-points (only need to be unique on the page).
let lastKey = 0;
const key = () => ++lastKey;

/**
 * Editor for a course's lecture programme: a list of points, each with optional
 * sub-points. Posts the result as JSON in a hidden `syllabus` field.
 */
export default function LectureProgrammeEditor({ initial }: { initial: LectureTopic[] }) {
  const [rows, setRows] = useState<Row[]>(() =>
    initial.map((t) => ({ key: key(), title: t.title, points: t.points.map((text) => ({ key: key(), text })) })),
  );
  // Input to focus after the next render (a newly added point or sub-point).
  const focusId = useRef<string | null>(null);

  const value: LectureTopic[] = rows.map((r) => ({ title: r.title, points: r.points.map((p) => p.text) }));

  const update = (rowKey: number, fn: (row: Row) => Row) =>
    setRows((rs) => rs.map((r) => (r.key === rowKey ? fn(r) : r)));

  function addRow() {
    const k = key();
    focusId.current = `lp-${k}`;
    setRows((rs) => [...rs, { key: k, title: "", points: [] }]);
  }

  function addPoint(rowKey: number, after?: number) {
    const k = key();
    focusId.current = `lp-${rowKey}-${k}`;
    update(rowKey, (r) => {
      const points = [...r.points];
      const at = after === undefined ? points.length : points.findIndex((p) => p.key === after) + 1;
      points.splice(at, 0, { key: k, text: "" });
      return { ...r, points };
    });
  }

  function move(index: number, delta: number) {
    setRows((rs) => {
      const target = index + delta;
      if (target < 0 || target >= rs.length) return rs;
      const copy = [...rs];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  // Focuses the input registered in focusId once it is in the DOM.
  const focusRef = (id: string) => (el: HTMLInputElement | null) => {
    if (el && focusId.current === id) {
      focusId.current = null;
      el.focus();
    }
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name="syllabus" value={JSON.stringify(value)} />

      {rows.length === 0 && (
        <p className="rounded-md border border-dashed border-zinc-300 px-4 py-6 text-center text-xs text-zinc-500">
          No lecture programme yet. Add the first point below.
        </p>
      )}

      <ol className="space-y-3">
        {rows.map((row, i) => (
          <li key={row.key} className="rounded-md border border-zinc-200 bg-zinc-50/60 p-3">
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-xs font-semibold text-brand">WK {String(i + 1).padStart(2, "0")}</span>
              <input
                ref={focusRef(`lp-${row.key}`)}
                value={row.title}
                onChange={(e) => update(row.key, (r) => ({ ...r, title: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPoint(row.key, -1);
                  }
                }}
                placeholder="Point, e.g. Fixed effects and random effects"
                aria-label={`Point ${i + 1}`}
                className="input mt-0 font-medium"
              />
              <div className="flex shrink-0 items-center">
                <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton label="Remove point" onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))} danger>
                  <Trash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </div>

            <ul className="mt-2 space-y-1.5 pl-14">
              {row.points.map((point, j) => (
                <li key={point.key} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" aria-hidden />
                  <input
                    ref={focusRef(`lp-${row.key}-${point.key}`)}
                    value={point.text}
                    onChange={(e) =>
                      update(row.key, (r) => ({
                        ...r,
                        points: r.points.map((p) => (p.key === point.key ? { ...p, text: e.target.value } : p)),
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addPoint(row.key, point.key);
                      }
                    }}
                    placeholder="Sub-point"
                    aria-label={`Point ${i + 1}, sub-point ${j + 1}`}
                    className="input mt-0 py-1.5 text-xs"
                  />
                  <IconButton
                    label="Remove sub-point"
                    onClick={() => update(row.key, (r) => ({ ...r, points: r.points.filter((p) => p.key !== point.key) }))}
                    danger
                  >
                    <X className="h-3.5 w-3.5" />
                  </IconButton>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => addPoint(row.key)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-brand"
                >
                  <Plus className="h-3.5 w-3.5" /> Add sub-point
                </button>
              </li>
            </ul>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={addRow} className="btn-secondary inline-flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> Add point
        </button>
        <p className="text-xs text-zinc-500">Tip: press Enter in a field to add a sub-point below it.</p>
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`rounded p-1.5 text-zinc-400 transition disabled:opacity-30 ${
        danger ? "hover:bg-red-50 hover:text-red-700" : "hover:bg-zinc-200 hover:text-zinc-800"
      }`}
    >
      {children}
    </button>
  );
}

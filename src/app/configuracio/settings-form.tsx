"use client";

import { useState, useTransition } from "react";
import { deleteMyProgress, exportMyData, updateMasteryStreak } from "@/lib/actions/settings";

export function SettingsForm({ initialStreak }: { initialStreak: number }) {
  const [streak, setStreak] = useState(initialStreak);
  const [msg, setMsg] = useState<{ section: string; text: string; ok: boolean } | null>(null);
  const [confirm, setConfirm] = useState("");
  const [pending, start] = useTransition();

  const say = (section: string, text: string, ok: boolean) => setMsg({ section, text, ok });
  const note = (section: string) =>
    msg?.section === section ? (
      <p className={`mt-2 text-sm ${msg.ok ? "text-ok" : "text-bad"}`} role="status">
        {msg.text}
      </p>
    ) : null;

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="text-lg font-semibold">Fallades</h2>
        <p className="mt-1 text-sm text-muted">
          Quantes vegades seguides has d&apos;encertar un model fallat perquè surti de la llista.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="streak" className="text-sm">
            Encerts seguits
          </label>
          <input
            id="streak"
            type="number"
            min={1}
            max={10}
            value={streak}
            onChange={(e) => setStreak(Number(e.target.value))}
            className="w-20 rounded-lg border border-line bg-background px-3 py-2 tabular-nums"
          />
          <button
            type="button"
            disabled={pending}
            className="btn btn-primary"
            onClick={() =>
              start(async () => {
                const r = await updateMasteryStreak(streak);
                say("streak", r.ok ? "Desat." : r.message, r.ok);
              })
            }
          >
            Desa
          </button>
        </div>
        {note("streak")}
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Les teves dades</h2>
        <p className="mt-1 text-sm text-muted">
          Descarrega tot el que hi ha desat del teu compte en un fitxer JSON.
        </p>
        <button
          type="button"
          disabled={pending}
          className="btn btn-ghost mt-4"
          onClick={() =>
            start(async () => {
              const r = await exportMyData();
              if (!r.ok) return say("export", r.message, false);
              const url = URL.createObjectURL(new Blob([r.json], { type: "application/json" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = `plataforma-garnier-dades-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              say("export", "Fitxer descarregat.", true);
            })
          }
        >
          Exporta les meves dades
        </button>
        {note("export")}
      </section>

      <section className="card border-bad/40 p-6">
        <h2 className="text-lg font-semibold text-bad">Esborrar el progrés</h2>
        <p className="mt-1 text-sm text-muted">
          Esborra per sempre els exàmens, les sessions, les fallades i les rondes de classificació.
          No es pot desfer. El compte es manté.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="confirm" className="text-sm">
            Escriu <strong>ESBORRA</strong> per confirmar
          </label>
          <input
            id="confirm"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="off"
            className="w-40 rounded-lg border border-line bg-background px-3 py-2"
          />
          <button
            type="button"
            disabled={pending || confirm.trim().toUpperCase() !== "ESBORRA"}
            className="btn border border-bad bg-bad-bg text-bad"
            onClick={() =>
              start(async () => {
                const r = await deleteMyProgress(confirm);
                say("delete", r.ok ? "S'ha esborrat tot el progrés." : r.message, r.ok);
                if (r.ok) setConfirm("");
              })
            }
          >
            Esborra-ho tot
          </button>
        </div>
        {note("delete")}
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SaveResult } from "@/lib/actions/save";

/** Desa un cop (en muntar-se) i mostra l'estat. */
export function SaveStatus({ save }: { save: () => Promise<SaveResult> }) {
  const [state, setState] = useState<"saving" | SaveResult>("saving");
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    save()
      .then(setState)
      .catch(() => setState({ saved: false, reason: "error" }));
  }, [save]);

  if (state === "saving")
    return (
      <p className="text-sm text-muted" role="status">
        Desant…
      </p>
    );
  if (state.saved)
    return (
      <p className="text-sm text-ok" role="status">
        Desat al teu progrés.
      </p>
    );
  if (state.reason === "no-session")
    return (
      <p className="text-sm text-muted" role="status">
        No s&apos;ha desat:{" "}
        <Link href="/entrar" className="underline">
          entra
        </Link>{" "}
        per guardar fallades i estadístiques.
      </p>
    );
  return (
    <p className="text-sm text-bad" role="status">
      No s&apos;ha pogut desar el resultat.
    </p>
  );
}

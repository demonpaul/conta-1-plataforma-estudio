export interface Progress {
  fails: number;
  streak: number;
  mastered: boolean;
}

export const EMPTY_PROGRESS: Progress = { fails: 0, streak: 0, mastered: false };

/**
 * Actualitza el progrés d'un model després d'una resposta.
 * Fallar suma un error i reinicia la ratxa; un model fallat queda dominat amb `need` encerts seguits.
 * Un model que mai s'ha fallat no entra a les fallades.
 */
export function nextProgress(prev: Progress | undefined, correct: boolean, need: number): Progress {
  const p = prev ?? EMPTY_PROGRESS;
  if (!correct) return { fails: p.fails + 1, streak: 0, mastered: false };
  const streak = p.streak + 1;
  return { fails: p.fails, streak, mastered: p.fails === 0 ? true : p.mastered || streak >= need };
}

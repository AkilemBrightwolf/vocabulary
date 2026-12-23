/**
 * Bibliothèque de mots : chargée une fois depuis data/mots.json, jamais modifiée ensuite.
 * Le format d'une fiche est décrit dans docs/DONNEES.md.
 */

export const BANK = [];

/** Traduit les fiches de data/mots.json vers les noms courts utilisés dans le code. */
export function setBank(entries) {
  BANK.length = 0;
  for (const m of entries)
    BANK.push({
      id: m.id || m.mot,
      mot: m.mot,
      api: m.api,
      nat: m.nature,
      def: m.definition,
      ex: m.exemple,
      syn: m.synonymes || [],
      ori: m.origine || "",
      lvl: m.niveau,
      cat: m.theme,
      types: m.pieges || [],
      note: m.explicationPiege || "",
      emp: m.emploi || "",
      pro: m.exemplePro || "",
      ex2: m.autreExemple || "",
      con: m.concept || "",
      exs: m.exemplesConcept || [],
    });
}

export async function loadBank() {
  const response = await fetch(new URL("../data/mots.json", import.meta.url));
  if (!response.ok) throw new Error("data/mots.json : erreur " + response.status);
  setBank(await response.json());
}

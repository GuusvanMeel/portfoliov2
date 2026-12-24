export const maxVersionNameLength = 30;

export type NameProblem = "empty" | "tooLong" | "taken";

export const cleanVersionName = (name: string) => name.trim();

/**
 * One entry per name, in the same order; null when the name can be used. Capitals and spaces around
 * a name make no difference. The only version of a project needs no name.
 */
export function findNameProblems(names: string[]): (NameProblem | null)[] {
  const cleanNames = names.map(cleanVersionName);
  const compared = cleanNames.map((name) => name.toLowerCase());
  const isTaken = (name: string) => compared.indexOf(name) !== compared.lastIndexOf(name);

  return cleanNames.map((name, index) => {
    if (name === "") return names.length > 1 ? "empty" : null;
    if (name.length > maxVersionNameLength) return "tooLong";
    return isTaken(compared[index]) ? "taken" : null;
  });
}

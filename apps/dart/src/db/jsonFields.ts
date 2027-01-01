export const jsonFields = (columns: string) =>
  columns
    .split(", ")
    .map((column) => `value ->> '${column}'`)
    .join(", ");

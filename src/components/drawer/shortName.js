/* "3 · SALES" → "SALES" */
export const shortName = (group) => group.name.replace(/^\d · /, '')

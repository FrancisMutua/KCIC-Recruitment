// The declaration at the end of the KCIC application form: date and typed signature.

/** dd-mm-yyyy, as on the KCIC form. Accepts yyyy-mm-dd or a Date. */
export const formDate = (value) => {
  const iso = value instanceof Date
    ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
    : String(value || '');
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}-${m}-${y}` : '';
};
const words = (text) => String(text || '').trim().toUpperCase().split(/\s+/).filter(Boolean);
/** Same rule as the server: the signature contains the first and last names, in any order. */
export const signatureMatches = (signature, firstName, lastName) => {
  const typed = new Set(words(signature));
  const has = (name) => words(name).length > 0 && words(name).every((part) => typed.has(part));
  return has(firstName) && has(lastName);
};

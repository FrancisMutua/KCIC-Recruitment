import { isBlank } from "./applicationValidation.js";
import { validateDateRange } from "./dateValidation.js";

/**
 * Field configuration shared by the application steps:
 * { name, label, type: text|email|tel|number|date|textarea|select|yesno|checkbox|lookup,
 *   required, maxLength, options, lookupType, placeholder, hint, full, show(values) }
 */
export const inputClass = (error, extra = "bg-white") =>
  `mt-1 block w-full border ${error ? "border-red-500 focus:ring-red-500" : "border-slate-300"} rounded-lg shadow-sm px-3 py-2.5 ${extra}`;

export const isShown = (field, values) => !field.show || field.show(values);

/** Required-field and date-range errors for the visible fields. */
export function validateFields(fields, values, { dateRange } = {}) {
  const errors = {};
  for (const field of fields) {
    if (!isShown(field, values) || !field.required) continue;
    if (field.type === "checkbox" ? false : isBlank(values[field.name])) errors[field.name] = `${field.label} is required.`;
  }
  if (dateRange) {
    const rangeErrors = validateDateRange(values, { required: false, ...dateRange });
    for (const [key, message] of Object.entries(rangeErrors)) if (!errors[key]) errors[key] = message;
  }
  return errors;
}

/** A yes/no answer as a boolean: true, "true", "Yes" or 1 is yes; anything else (including blank) is no. */
export const isYes = (value) => value === true || /^(true|yes|1)$/i.test(String(value ?? "").trim());

/** The payload with every yes/no field of the sections sent as true/false, never "" or text. */
export function withYesNoAsBooleans(sections, payload) {
  const result = { ...payload };
  for (const field of sections.flatMap((section) => section.fields)) {
    if (field.type === "yesno" && field.name in result) result[field.name] = isYes(result[field.name]);
  }
  return result;
}

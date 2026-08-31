// Masks and check-digit validation for the fiscal documents the product asks
// for: a buyer's CPF and an organization's CNPJ. Kept in one place so the
// signup form and the organization form cannot drift apart on what counts as
// valid — the backend runs the same two algorithms.

export function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function validateCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(digits[10]);
}

export function formatCNPJ(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  return digits
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function validateCNPJ(cnpj: string): boolean {
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14 || /^(\d)\1+$/.test(digits)) return false;
  const digit = (weights: number[]) => {
    const sum = weights.reduce((acc, weight, i) => acc + parseInt(digits[i]) * weight, 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  return (
    digit([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === parseInt(digits[12]) &&
    digit([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === parseInt(digits[13])
  );
}

/** Applies the mask that matches the document type, leaving others untouched. */
export function formatDocument(documentType: string, value: string): string {
  if (documentType === "cnpj") return formatCNPJ(value);
  if (documentType === "cpf") return formatCPF(value);
  return value.toUpperCase().slice(0, 32);
}

/**
 * Validates a document against its type. Foreign registration numbers have no
 * shared check-digit scheme, so they are only checked for being present — the
 * payment provider verifies them at onboarding.
 */
export function validateDocument(documentType: string, value: string): boolean {
  if (documentType === "cnpj") return validateCNPJ(value);
  if (documentType === "cpf") return validateCPF(value);
  return value.replace(/[^0-9A-Za-z]/g, "").length >= 4;
}

const COMBINING_MARK_START = 0x300;
const COMBINING_MARK_END = 0x36f;

/**
 * Turns a name into the URL segment the organization will be reachable at,
 * matching entity.SlugFromName on the server so the preview shown while typing
 * is the address that actually gets reserved.
 */
export function slugFromName(name: string): string {
  const unaccented = Array.from(name.normalize("NFD"))
    .filter((char) => {
      const code = char.codePointAt(0) ?? 0;
      return code < COMBINING_MARK_START || code > COMBINING_MARK_END;
    })
    .join("");
  return unaccented
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

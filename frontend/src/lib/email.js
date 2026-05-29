// Strict email validator implementing the 10 documented rules.
// Returns { valid: boolean, error: string | null }.
export function validateEmail(raw) {
  const value = String(raw ?? "");

  if (!value) return { valid: false, error: "Email is required." };
  if (/\s/.test(value)) return { valid: false, error: "Spaces are not allowed." };
  if (value.length > 254) return { valid: false, error: "Email must be 254 characters or fewer." };

  // Rule 1: exactly one "@"
  const atCount = (value.match(/@/g) || []).length;
  if (atCount !== 1) return { valid: false, error: 'Email must contain exactly one "@" symbol.' };

  const [local, domain] = value.split("@");

  // Rule 8 + 10
  if (!local) return { valid: false, error: "Local part cannot be empty." };
  if (local.length > 64) return { valid: false, error: "Local part must be 64 characters or fewer." };
  if (!domain) return { valid: false, error: "Domain cannot be empty." };

  // Rule 6: local part allowed chars [A-Za-z0-9._+-]
  if (!/^[A-Za-z0-9._+\-]+$/.test(local)) {
    return { valid: false, error: "Local part contains forbidden characters (Latin letters, digits, . _ - + only)." };
  }
  if (local.startsWith(".") || local.endsWith(".")) {
    return { valid: false, error: "Local part cannot start or end with a dot." };
  }
  if (local.includes("..")) {
    return { valid: false, error: "Consecutive dots are not allowed in local part." };
  }

  // Rule 5: domain start/end and consecutive dots
  if (domain.startsWith(".") || domain.endsWith(".")) {
    return { valid: false, error: "Domain cannot start or end with a dot." };
  }
  if (domain.includes("..")) {
    return { valid: false, error: "Consecutive dots are not allowed in domain." };
  }

  // Split into labels for domain + TLD
  const labels = domain.split(".");
  if (labels.length < 2) {
    return { valid: false, error: "Domain must include a top-level domain (TLD)." };
  }

  // Rule 5: each label [A-Za-z0-9-], no leading/trailing hyphen, non-empty
  for (let i = 0; i < labels.length - 1; i++) {
    const lab = labels[i];
    if (!lab) return { valid: false, error: "Empty domain label is not allowed." };
    if (!/^[A-Za-z0-9-]+$/.test(lab)) {
      return { valid: false, error: "Domain may contain only Latin letters, digits and hyphens." };
    }
    if (lab.startsWith("-") || lab.endsWith("-")) {
      return { valid: false, error: "Domain label cannot start or end with a hyphen." };
    }
  }

  // Rule 4: TLD — Latin letters only, no digits, 2..24
  const tld = labels[labels.length - 1];
  if (!/^[A-Za-z]+$/.test(tld)) {
    return { valid: false, error: "TLD must contain Latin letters only — no digits or symbols." };
  }
  if (tld.length < 2 || tld.length > 24) {
    return { valid: false, error: "TLD length must be between 2 and 24 characters." };
  }

  return { valid: true, error: null };
}

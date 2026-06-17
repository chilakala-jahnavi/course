/**
 * Samcomm Platform — Frontend Validators
 *
 * These match the validation rules in spec §6.1 exactly.
 * They exist purely for UX — the backend re-validates everything.
 *
 * All functions return a string error message or null (no error).
 */

// ── Regex ──────────────────────────────────────────────────────────────────

const INSTITUTION_ID_RE = /^[A-Za-z0-9]+$/;
const MOBILE_RE = /^[0-9]{10,15}$/;
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const UPPERCASE_RE = /[A-Z]/;
const SPECIAL_CHAR_RE = /[!@#$%^&*()\-_=+\[\]{};':"\\|,.<>/?]/;

// ── Validators ────────────────────────────────────────────────────────────

export function validateInstitutionId(value) {
  if (!value?.trim()) return "Institution ID is required.";
  if (!INSTITUTION_ID_RE.test(value.trim()))
    return "Institution ID must be alphanumeric (letters and digits only).";
  return null;
}

export function validateInstitutionName(value) {
  if (!value?.trim()) return "Institution Name is required.";
  if (value.trim().length > 255) return "Institution Name must be 255 characters or fewer.";
  return null;
}

export function validateUserName(value) {
  if (!value?.trim()) return "User Name is required.";
  if (value.trim().length > 255) return "User Name must be 255 characters or fewer.";
  return null;
}

export function validateUserDesignation(value) {
  if (value && value.length > 100)
    return "Designation must be 100 characters or fewer.";
  return null;
}

export function validateMobile(value) {
  if (!value) return null; // Optional field
  if (!MOBILE_RE.test(value))
    return "Mobile number must be 10–15 digits with no spaces or symbols.";
  return null;
}

export function validateEmail(value) {
  if (!value?.trim()) return "Email ID is required.";
  if (!EMAIL_RE.test(value.trim())) return "Enter a valid email address.";
  return null;
}

export function validatePassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (value.length > 20) return "Password must be 20 characters or fewer.";
  if (!UPPERCASE_RE.test(value))
    return "Password must contain at least one uppercase letter.";
  if (!SPECIAL_CHAR_RE.test(value))
    return "Password must contain at least one special character (e.g. !@#$%).";
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password.";
  if (password !== confirmPassword) return "Passwords do not match.";
  return null;
}

/**
 * Validates the entire form and returns an errors object.
 * Keys match formData keys.
 */
export function validateSuperAdminForm(formData) {
  return {
    institutionId: validateInstitutionId(formData.institutionId),
    institutionName: validateInstitutionName(formData.institutionName),
    userName: validateUserName(formData.userName),
    userDesignation: validateUserDesignation(formData.userDesignation),
    mobileNumber: validateMobile(formData.mobileNumber),
    emailId: validateEmail(formData.emailId),
    password: validatePassword(formData.password),
    confirmPassword: validateConfirmPassword(formData.password, formData.confirmPassword),
  };
}

/** Returns true if all error values are null. */
export function isFormValid(errors) {
  return Object.values(errors).every((e) => e === null);
}

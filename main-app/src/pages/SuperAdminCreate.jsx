/**
 * Samcomm Platform — Super Admin Creation Page
 *
 * Implements the complete form from spec §5 including:
 *  - All field mappings from §5.1 UI Component table
 *  - State management from §5.2
 *  - Frontend validation from §6.1
 *  - Async Institution ID uniqueness check on blur
 *  - Disabled Save button until form is valid
 *  - Loading spinner during submission
 *  - Structured success/error feedback
 *
 * Security: Setup token is read from env at build time and
 * passed as a header — it never appears in visible UI state.
 */

import { useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";

import FormField from "../components/FormField";
import {
  validateInstitutionId,
  validateInstitutionName,
  validateUserName,
  validateUserDesignation,
  validateMobile,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateSuperAdminForm,
  isFormValid,
} from "../utils/validators";
import { createSuperAdmin, checkInstitutionId } from "../api/superAdmin";

import styles from "./SuperAdminCreate.module.css";

// ── Setup Token ────────────────────────────────────────────────────────────
// Read once at module load. VITE_SETUP_TOKEN is injected at build time
// and only ever lives in the installer's environment.
const SETUP_TOKEN = import.meta.env.VITE_SETUP_TOKEN || "";

// ── Initial State ──────────────────────────────────────────────────────────

const INITIAL_FORM = {
  institutionId: "",
  institutionName: "",
  userName: "",
  userDesignation: "",
  mobileNumber: "",
  emailId: "",
  password: "",
  confirmPassword: "",
};

const INITIAL_ERRORS = Object.fromEntries(
  Object.keys(INITIAL_FORM).map((k) => [k, null])
);

// ── Component ──────────────────────────────────────────────────────────────

export default function SuperAdminCreate() {
  const navigate = useNavigate();

  // §5.2 State Management
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [institutionIdStatus, setInstitutionIdStatus] = useState("idle");
  // "idle" | "checking" | "available" | "taken"

  const [submitResult, setSubmitResult] = useState(null);
  // { type: "success" | "error", message: string }

  // Debounce timer ref for Institution ID check
  const debounceRef = useRef(null);

  // ── Field Change Handler ─────────────────────────────────────────────────

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for the changed field
    setErrors((prev) => ({ ...prev, [name]: null }));

    // Reset async status if institution ID is changed
    if (name === "institutionId") {
      setInstitutionIdStatus("idle");
    }
  }, []);

  // ── Field Blur Handler ───────────────────────────────────────────────────

  const handleBlur = useCallback(
    async (e) => {
      const { name, value } = e.target;

      // Run field-specific validation
      let error = null;
      switch (name) {
        case "institutionId":
          error = validateInstitutionId(value);
          if (!error && value.trim()) {
            // Async uniqueness check — debounced 400ms
            clearTimeout(debounceRef.current);
            setInstitutionIdStatus("checking");
            debounceRef.current = setTimeout(async () => {
              try {
                const result = await checkInstitutionId(value.trim().toUpperCase());
                setInstitutionIdStatus(result.available ? "available" : "taken");
                if (!result.available) {
                  setErrors((prev) => ({
                    ...prev,
                    institutionId: "Institution ID already exists.",
                  }));
                }
              } catch {
                setInstitutionIdStatus("idle");
              }
            }, 400);
          }
          break;
        case "institutionName": error = validateInstitutionName(value); break;
        case "userName": error = validateUserName(value); break;
        case "userDesignation": error = validateUserDesignation(value); break;
        case "mobileNumber": error = validateMobile(value); break;
        case "emailId": error = validateEmail(value); break;
        case "password":
          error = validatePassword(value);
          // Re-validate confirmPassword if already touched
          if (formData.confirmPassword) {
            setErrors((prev) => ({
              ...prev,
              confirmPassword: validateConfirmPassword(value, formData.confirmPassword),
            }));
          }
          break;
        case "confirmPassword":
          error = validateConfirmPassword(formData.password, value);
          break;
        default: break;
      }

      setErrors((prev) => ({ ...prev, [name]: error }));
    },
    [formData.password, formData.confirmPassword]
  );

  // ── Cancel / Reset ───────────────────────────────────────────────────────

  const handleCancel = () => {
    setFormData(INITIAL_FORM);
    setErrors(INITIAL_ERRORS);
    setInstitutionIdStatus("idle");
    setSubmitResult(null);
  };

  // ── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Full form validation before submitting
    const allErrors = validateSuperAdminForm(formData);
    setErrors(allErrors);

    if (!isFormValid(allErrors) || institutionIdStatus === "taken") return;

    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const payload = {
        institution_id: formData.institutionId.trim().toUpperCase(),
        institution_name: formData.institutionName.trim(),
        user_name: formData.userName.trim(),
        user_designation: formData.userDesignation.trim(),
        mobile_number: formData.mobileNumber.trim(),
        email_id: formData.emailId.trim().toLowerCase(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
      };

      const result = await createSuperAdmin(payload, SETUP_TOKEN);

      setSubmitResult({
        type: "success",
        message: result.message || "Super Admin created successfully.",
        data: result.data,
      });

      // Redirect to login after short delay so user can read the message
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;

      if (apiErrors && Array.isArray(apiErrors)) {
        // Map API field errors back to form state
        const fieldErrors = {};
        apiErrors.forEach(({ field, message }) => {
          // Convert snake_case API fields to camelCase form keys
          const camelField = field.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
          fieldErrors[camelField] = message;
        });
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
      }

      setSubmitResult({
        type: "error",
        message:
          err.response?.data?.message ||
          "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Derived: is Save button enabled? ────────────────────────────────────
  // Disabled if any required field is empty, any error exists,
  // async check is in progress, or form is submitting.

  const requiredFilled =
    formData.institutionId.trim() &&
    formData.institutionName.trim() &&
    formData.userName.trim() &&
    formData.emailId.trim() &&
    formData.password &&
    formData.confirmPassword;

  const noErrors = isFormValid(errors);

  const isSaveEnabled =
    requiredFilled &&
    noErrors &&
    institutionIdStatus !== "checking" &&
    institutionIdStatus !== "taken" &&
    !isSubmitting;

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logoMark} aria-hidden="true">S</div>
          <div>
            <h1 className={styles.title}>Samcomm Platform</h1>
            <p className={styles.subtitle}>Super Admin Account Setup</p>
          </div>
        </div>

        <p className={styles.intro}>
          Create the first Super Admin account for your institution.
          This screen is only accessible during initial system setup.
        </p>

        {/* Submit result banner */}
        {submitResult && (
          <div
            className={
              submitResult.type === "success"
                ? styles.bannerSuccess
                : styles.bannerError
            }
            role="alert"
            aria-live="assertive"
          >
            {submitResult.message}
            {submitResult.type === "success" && (
              <span className={styles.redirect}> Redirecting to login…</span>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          aria-label="Super Admin creation form"
          className={styles.form}
        >
          {/* Section: Institution */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Institution Details</legend>

            <FormField
              label="Institution ID"
              name="institutionId"
              value={formData.institutionId}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.institutionId}
              required
              maxLength={50}
              placeholder="e.g. SAMCOMM001"
              asyncStatus={institutionIdStatus}
              hint="Alphanumeric only. Cannot be changed after creation."
            />

            <FormField
              label="Institution Name"
              name="institutionName"
              value={formData.institutionName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.institutionName}
              required
              maxLength={255}
              placeholder="e.g. Samcomm Technologies Pvt Ltd"
            />
          </fieldset>

          {/* Section: User */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>User Details</legend>

            <FormField
              label="User ID"
              name="userId"
              value="superadmin"
              readOnly
              disabled
              hint="System-defined. Cannot be changed."
            />

            <FormField
              label="User Name"
              name="userName"
              value={formData.userName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.userName}
              required
              maxLength={255}
              placeholder="Full name"
            />

            <FormField
              label="Designation"
              name="userDesignation"
              value={formData.userDesignation}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.userDesignation}
              maxLength={100}
              placeholder="e.g. System Administrator"
            />

            <div className={styles.twoCol}>
              <FormField
                label="Mobile Number"
                name="mobileNumber"
                type="tel"
                value={formData.mobileNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.mobileNumber}
                maxLength={15}
                placeholder="10–15 digits"
              />

              <FormField
                label="Email ID"
                name="emailId"
                type="email"
                value={formData.emailId}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.emailId}
                required
                maxLength={255}
                placeholder="admin@institution.com"
              />
            </div>
          </fieldset>

          {/* Section: Password */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Security</legend>

            <div className={styles.twoCol}>
              <FormField
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.password}
                required
                maxLength={20}
                hint="8–20 chars, 1 uppercase, 1 special character"
              />

              <FormField
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.confirmPassword}
                required
                maxLength={20}
              />
            </div>
          </fieldset>

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.saveBtn}
              disabled={!isSaveEnabled}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <span className={styles.spinner} aria-label="Saving…" />
              ) : (
                "Save"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import toast from "react-hot-toast";
import i18n from "../i18n";

/**
 * Centralized utility for consistent toast notifications
 */
export const toastUtils = {
  /**
   * Show a successes toast
   * @param {string} message
   */
  success: (message) => {
    toast.success(message);
  },

  /**
   * Show an error toast with centralized error handling
   * @param {any} error - The error object or string
   * @param {string} fallbackMessage - Fallback message if error doesn't have one
   */
  error: (error, fallbackMessage) => {
    console.error("Toast utility error:", error);

    let message = fallbackMessage || i18n.t("globalToasts.http.fallback");

    if (typeof error === "string") {
      message = error;
    } else if (error?.response?.data?.message) {
      message = error.response.data.message;
    } else if (error?.message) {
      message = error.message;
    }

    // Handle specific error cases (Thai language friendly)
    const msgLower = (message || "").toLowerCase();

    // Authentication & User Accounts
    if (
      msgLower.includes("user not found") ||
      msgLower.includes("wrong username") ||
      msgLower.includes("invalid user")
    ) {
      message = i18n.t("globalToasts.auth.userNotFound");
    } else if (
      msgLower.includes("incorrect password") ||
      msgLower.includes("wrong password") ||
      msgLower.includes("invalid password") ||
      msgLower.includes("invalid credentials")
    ) {
      message = i18n.t("globalToasts.auth.incorrectPassword");
    } else if (
      msgLower.includes("already exists") ||
      msgLower.includes("duplicate")
    ) {
      message = i18n.t("globalToasts.auth.alreadyExists");
    } else if (msgLower.includes("invalid email")) {
      message = i18n.t("globalToasts.auth.invalidEmail");
    } else if (
      msgLower.includes("weak password") ||
      msgLower.includes("password must be") ||
      msgLower.includes("password is too short")
    ) {
      message = i18n.t("globalToasts.auth.weakPassword");
    } else if (
      msgLower.includes("account locked") ||
      msgLower.includes("too many login attempts")
    ) {
      message = i18n.t("globalToasts.auth.accountLocked");
    } else if (
      msgLower.includes("jwt expired") ||
      msgLower.includes("token expired") ||
      msgLower.includes("invalid token") ||
      msgLower.includes("jwt malformed")
    ) {
      message = i18n.t("globalToasts.auth.sessionExpired");
    }
    // File Uploads & Document constraints
    else if (
      msgLower.includes("file too large") ||
      msgLower.includes("size limit") ||
      error?.response?.status === 413
    ) {
      message = i18n.t("globalToasts.file.tooLarge");
    } else if (
      msgLower.includes("unsupported file") ||
      msgLower.includes("invalid file type") ||
      msgLower.includes("mimetype")
    ) {
      message = i18n.t("globalToasts.file.unsupported");
    } else if (
      msgLower.includes("payload too large") ||
      msgLower.includes("too long")
    ) {
      message = i18n.t("globalToasts.file.payloadTooLarge");
    }
    // General Data Validation
    else if (
      msgLower.includes("validation failed") ||
      msgLower.includes("required") ||
      msgLower.includes("missing field")
    ) {
      message = i18n.t("globalToasts.validation.required");
    }
    // Subscriptions & Tokens
    else if (
      msgLower.includes("insufficient_tokens") ||
      msgLower.includes("โทเค็นไม่เพียงพอ") ||
      msgLower.includes("หมดแล้ว") ||
      msgLower.includes("ไม่เพียงพอ") ||
      msgLower.includes("insufficient token")
    ) {
      message = i18n.t("globalToasts.subscription.insufficientTokens");
    }
    // Network & API requests
    else if (
      msgLower.includes("network error") ||
      msgLower.includes("failed to fetch")
    ) {
      message = i18n.t("globalToasts.network.noConnection");
    } else if (msgLower.includes("timeout") || error?.code === "ECONNABORTED") {
      message = i18n.t("globalToasts.network.timeout");
    } else if (
      msgLower.includes("too many requests") ||
      error?.response?.status === 429
    ) {
      message = i18n.t("globalToasts.network.tooManyRequests");
    }
    // HTTP Status Fallbacks
    else if (error?.response?.status === 401) {
      message = i18n.t("globalToasts.http.401");
    } else if (error?.response?.status === 403) {
      message = i18n.t("globalToasts.http.403");
    } else if (
      error?.response?.status === 404 ||
      msgLower.includes("not found")
    ) {
      message = i18n.t("globalToasts.http.404");
    } else if (
      error?.response?.status >= 500 ||
      msgLower.includes("internal server error")
    ) {
      message = i18n.t("globalToasts.http.500");
    }

    toast.error(message);
  },

  /**
   * Show a loading toast that returns a promise/toastId
   * @param {string} message
   */
  loading: (message) => {
    return toast.loading(message);
  },

  /**
   * Show a promise-based toast
   * @param {Promise} promise
   * @param {object} messages
   */
  promise: (promise, messages) => {
    return toast.promise(promise, messages);
  },

  /**
   * Dismiss a toast by ID
   * @param {string} toastId
   */
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },
};

export default toastUtils;

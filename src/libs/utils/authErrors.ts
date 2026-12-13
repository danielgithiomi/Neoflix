import {AppwriteException} from "appwrite";

/* -------------------------------------------------------------------------------------------------
 * Auth Error Messages
 * -----------------------------------------------------------------------------------------------*/
export const AUTH_FALLBACK_ERROR: string = "Something went wrong. Please try again.";
export const AUTH_NETWORK_ERROR: string = "Couldn't reach Neoflix. Check your connection and try again.";

const EMAIL_TAKEN_ERROR: string = "An account with this email already exists. Try logging in instead.";

// Keyed by Appwrite's error type: https://appwrite.io/docs/advanced/platform/response-codes
const AUTH_ERRORS: Record<string, string> = {
	user_invalid_credentials: "That email or password is incorrect.",
	user_already_exists: EMAIL_TAKEN_ERROR,
	user_email_already_exists: EMAIL_TAKEN_ERROR,
	user_blocked: "This account has been blocked.",
	user_session_already_exists: "You're already logged in. Log out first to use a different account.",
	general_rate_limit_exceeded: "Too many attempts. Wait a few minutes and try again.",
    password_personal_data: "Your password can't contain your name or email.",
    password_recently_used: "You've used this password recently. Choose a different one.",
};

/* -------------------------------------------------------------------------------------------------
 * Field Errors
 * -----------------------------------------------------------------------------------------------*/
export type AuthErrorField = "name" | "email" | "password";

export interface AuthFieldError {
    field: AuthErrorField;
    message: string;
}

// Error types that are about one field, so the form can show them under that field instead of above the form
const FIELD_ERROR_TYPES: Record<string, AuthErrorField> = {
    user_already_exists: "email",
    user_email_already_exists: "email",
    password_personal_data: "password",
    password_recently_used: "password",
};

// Appwrite reports a value it won't accept as general_argument_invalid, worded "Invalid `password` param: <reason>"
const INVALID_PARAM_PATTERN: RegExp = /^Invalid `(\w+)` param: (.+)$/s;

const INVALID_PARAM_MESSAGES: Record<string, AuthFieldError> = {
    name: {field: "name", message: "Your full name must be 128 characters or fewer."},
    email: {field: "email", message: "Enter a valid email address."},
};

/**
 * A function that finds which form field a failed Appwrite auth request was about
 * @param error - Whatever the request threw
 * @returns The field and a message to show under it, or null when the error isn't about a single field
 */
export function getAuthFieldError(error: unknown): AuthFieldError | null {
    if (!(error instanceof AppwriteException)) return null;

    const field: AuthErrorField | undefined = FIELD_ERROR_TYPES[error.type];
    if (field) return {field, message: AUTH_ERRORS[error.type]};

    if (error.type !== "general_argument_invalid") return null;

    const [, param, reason] = error.message.match(INVALID_PARAM_PATTERN) ?? [];

    // The password reason spells out the policy set in the Appwrite console, e.g. "Password must be between
    // 12 and 256 characters long, include an uppercase letter…", so it is the one piece of Appwrite's wording worth showing
    if (param === "password") return {field: "password", message: reason.trim()};

    return INVALID_PARAM_MESSAGES[param] ?? null;
}

/**
 * A function that turns a failed Appwrite auth request into a message that is safe to show the user
 * @param error - Whatever the request threw
 * @returns A message for the user. Appwrite's own wording is never shown, as it is written for developers
 */
export function getAuthErrorMessage(error: unknown): string {
	if (error instanceof AppwriteException) return AUTH_ERRORS[error.type] ?? AUTH_FALLBACK_ERROR;

	// The SDK doesn't wrap a request that never got a response, so it surfaces as fetch's TypeError
	if (error instanceof TypeError) return AUTH_NETWORK_ERROR;

	return AUTH_FALLBACK_ERROR;
}

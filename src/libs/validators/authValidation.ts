import {USERNAME_PART_LENGTH} from "../utils/profile.ts";

export interface LoginValues {
    email: string;
    password: string;
}

export interface ProfileValues {
    email: string;
    lastName: string;
    password: string;
    firstName: string;
}

export interface SignUpValues {
    email: string;
    lastName: string;
    username: string;
    password: string;
    firstName: string;
    confirmPassword: string;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

// Appwrite accepts names of up to 128 characters
const NAME_MAX_LENGTH: number = 128;

// These mirror the password policy set in the Appwrite console (Auth > Security). If the console asks for
// more than the form does, Appwrite rejects the sign-up after the form has already said the password is fine
export const PASSWORD_MIN_LENGTH: number = 12;
export const PASSWORD_MAX_LENGTH: number = 256;

export interface PasswordRule {
    id: string;
    // Shown in the checklist under the field, e.g. "An uppercase letter"
    label: string;
    // Completes "Your password needs …" in the field's error
    requirement: string;
    test: (password: string) => boolean;
}

export const PASSWORD_RULES: PasswordRule[] = [
    {
        id: "length",
        label: `At least ${PASSWORD_MIN_LENGTH} characters`,
        requirement: `at least ${PASSWORD_MIN_LENGTH} characters`,
        test: (password) => password.length >= PASSWORD_MIN_LENGTH,
    },
    {
        id: "uppercase",
        label: "An uppercase letter",
        requirement: "an uppercase letter",
        test: (password) => /[A-Z]/.test(password)
    },
    {
        id: "lowercase",
        label: "A lowercase letter",
        requirement: "a lowercase letter",
        test: (password) => /[a-z]/.test(password)
    },
    {id: "number", label: "A number", requirement: "a number", test: (password) => /[0-9]/.test(password)},
    {
        id: "symbol",
        label: "A symbol, like ! or #",
        requirement: "a symbol",
        test: (password) => /[^A-Za-z0-9\s]/.test(password)
    },
];

// "a, b and c"
const joinWithAnd = (items: string[]): string =>
    items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/**
 * Checks a new password against the project's password policy
 * @returns An error naming every rule the password still misses, or undefined when it meets them all
 */
export const validateNewPassword = (password: string): string | undefined => {
    if (password.length > PASSWORD_MAX_LENGTH) return `Use ${PASSWORD_MAX_LENGTH} characters or fewer`;

    const missing: string[] = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.requirement);
    if (missing.length) return `Your password needs ${joinWithAnd(missing)}`;
};

const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN: RegExp = /^[a-zA-Z0-9_]{3,20}$/;

const validateEmail = (email: string): string | undefined => {
    if (!email.trim()) return "Enter your email";
    if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address";
};

export const validateLogin = (values: LoginValues): FieldErrors<LoginValues> => {
    const errors: FieldErrors<LoginValues> = {};

    const emailError = validateEmail(values.email);
    if (emailError) errors.email = emailError;

    if (!values.password) errors.password = "Enter your password";

    return errors;
};

export const validateSignUp = (values: SignUpValues): FieldErrors<SignUpValues> => {
    const errors: FieldErrors<SignUpValues> = {};
    const fullName: string = `${values.firstName.trim()} ${values.lastName.trim()}`;

    if (!values.firstName.trim()) errors.firstName = "Enter your first name";

    if (!values.lastName.trim()) errors.lastName = "Enter your last name";
    else if (fullName.length > NAME_MAX_LENGTH) errors.lastName = `Your full name must be ${NAME_MAX_LENGTH} characters or fewer`;

    if (!values.username.trim()) errors.username = "Choose a username";
    else if (!USERNAME_PATTERN.test(values.username.trim())) errors.username = "Use 3–20 letters, numbers, or underscores";

    const emailError = validateEmail(values.email);
    if (emailError) errors.email = emailError;

    const passwordError = values.password ? validateNewPassword(values.password) : "Create a password";
    if (passwordError) errors.password = passwordError;

    if (!values.confirmPassword) errors.confirmPassword = "Confirm your password";
    else if (values.confirmPassword !== values.password) errors.confirmPassword = "Passwords don't match";

    return errors;
};

export const validateProfile = (values: ProfileValues): FieldErrors<ProfileValues> => {
    const errors: FieldErrors<ProfileValues> = {};
    const firstName: string = values.firstName.trim();
    const lastName: string = values.lastName.trim();
    const fullName: string = `${firstName} ${lastName}`;
    // The username is built from the start of each name, so both need enough characters
    const tooShortError: string = `Use at least ${USERNAME_PART_LENGTH} characters`;

    if (!firstName) errors.firstName = "Enter your first name";
    else if (firstName.length < USERNAME_PART_LENGTH) errors.firstName = tooShortError;

    if (!lastName) errors.lastName = "Enter your last name";
    else if (lastName.length < USERNAME_PART_LENGTH) errors.lastName = tooShortError;
    else if (fullName.length > NAME_MAX_LENGTH) errors.lastName = `Your full name must be ${NAME_MAX_LENGTH} characters or fewer`;

    const emailError = validateEmail(values.email);
    if (emailError) errors.email = emailError;

    // An empty password keeps the current one, so it's only checked when a new one is typed
    const passwordError = values.password ? validateNewPassword(values.password) : undefined;
    if (passwordError) errors.password = passwordError;

    return errors;
};

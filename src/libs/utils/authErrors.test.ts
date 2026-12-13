import {AppwriteException} from "appwrite";
import {describe, expect, it} from "vitest";
import {AUTH_FALLBACK_ERROR, AUTH_NETWORK_ERROR, getAuthErrorMessage, getAuthFieldError} from "./authErrors";

const appwriteError = (type: string, code: number = 400): AppwriteException =>
	new AppwriteException("Appwrite's developer-facing wording", code, type);

describe("getAuthErrorMessage", () => {
	it("explains a wrong email or password without saying which one was wrong", () => {
		expect(getAuthErrorMessage(appwriteError("user_invalid_credentials", 401))).toBe("That email or password is incorrect.");
	});

	it("points an already registered email towards logging in", () => {
		const message: string = getAuthErrorMessage(appwriteError("user_already_exists", 409));

		expect(message).toContain("already exists");
		expect(getAuthErrorMessage(appwriteError("user_email_already_exists", 409))).toBe(message);
	});

	it("asks the user to wait when Appwrite rate limits them", () => {
		expect(getAuthErrorMessage(appwriteError("general_rate_limit_exceeded", 429))).toContain("Too many attempts");
	});

	it("covers a blocked account and an existing session", () => {
		expect(getAuthErrorMessage(appwriteError("user_blocked", 401))).toContain("blocked");
		expect(getAuthErrorMessage(appwriteError("user_session_already_exists", 401))).toContain("already logged in");
	});

	it("never shows Appwrite's own wording for an error it doesn't recognise", () => {
		expect(getAuthErrorMessage(appwriteError("general_argument_invalid"))).toBe(AUTH_FALLBACK_ERROR);
	});

	it("treats a request that never got a response as a connection problem", () => {
		expect(getAuthErrorMessage(new TypeError("Failed to fetch"))).toBe(AUTH_NETWORK_ERROR);
	});

	it("falls back for anything that isn't an error from Appwrite or the network", () => {
		expect(getAuthErrorMessage(new Error("boom"))).toBe(AUTH_FALLBACK_ERROR);
		expect(getAuthErrorMessage("boom")).toBe(AUTH_FALLBACK_ERROR);
		expect(getAuthErrorMessage(undefined)).toBe(AUTH_FALLBACK_ERROR);
	});
});

describe("getAuthFieldError", () => {
    const invalidParam = (message: string): AppwriteException =>
        new AppwriteException(message, 400, "general_argument_invalid");

    it("puts Appwrite's password policy under the password field", () => {
        const error = invalidParam(
            "Invalid `password` param: Password must be between 12 and 256 characters long, include an uppercase letter, include a lowercase letter, include a number, include a symbol."
        );

        expect(getAuthFieldError(error)).toEqual({
            field: "password",
            message: "Password must be between 12 and 256 characters long, include an uppercase letter, include a lowercase letter, include a number, include a symbol.",
        });
    });

    it("puts an invalid email or name under its field", () => {
        expect(getAuthFieldError(invalidParam("Invalid `email` param: Value must be a valid email address"))?.field).toBe("email");
        expect(getAuthFieldError(invalidParam("Invalid `name` param: Value must be a valid string"))?.field).toBe("name");
    });

    it("points an already registered email at the email field", () => {
        expect(getAuthFieldError(appwriteError("user_already_exists", 409))).toEqual({
            field: "email",
            message: getAuthErrorMessage(appwriteError("user_already_exists", 409)),
        });
    });

    it("puts password policy errors under the password field", () => {
        expect(getAuthFieldError(appwriteError("password_personal_data"))?.field).toBe("password");
        expect(getAuthFieldError(appwriteError("password_recently_used"))?.field).toBe("password");
    });

    it("leaves errors that aren't about one field to the form", () => {
        expect(getAuthFieldError(appwriteError("user_invalid_credentials", 401))).toBeNull();
        expect(getAuthFieldError(invalidParam("Invalid `userId` param: Parameter must contain at most 36 chars"))).toBeNull();
        expect(getAuthFieldError(appwriteError("general_argument_invalid"))).toBeNull();
        expect(getAuthFieldError(new TypeError("Failed to fetch"))).toBeNull();
    });
});

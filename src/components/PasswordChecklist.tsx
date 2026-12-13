import { FaCheck, FaTimes } from "react-icons/fa";
import { PASSWORD_RULES } from "@libs/validators/authValidation.ts";

interface PasswordChecklistProps {
    password: string;
}

// Shows every password rule under the field and ticks each one off as it is met, so the user
// knows what is missing before they submit rather than after
const PasswordChecklist = ({ password }: PasswordChecklistProps) => (
    <ul className="password-checklist" aria-label="Password requirements">
        {PASSWORD_RULES.map((rule) => {
            const met: boolean = rule.test(password);

            return (
                <li key={rule.id} className={met ? "password-rule-met" : undefined}>
                    {met ? <FaCheck size={10} aria-hidden="true" /> : <FaTimes size={10} aria-hidden="true" />}
                    <span>{rule.label}</span>
                    <span className="sr-only">{met ? " (done)" : " (missing)"}</span>
                </li>
            );
        })}
    </ul>
);

export default PasswordChecklist;

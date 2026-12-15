import classNames from "classnames";
import { FaCheck, FaTimes } from "react-icons/fa";
import { PASSWORD_RULES } from "@libs/validators/authValidation.ts";

interface PasswordChecklistProps {
    password: string;
}

// Shows every password rule in a card under the field and turns each one green as it is met, so the
// user knows what is missing before they submit rather than after. The card itself turns green once all are met
const PasswordChecklist = ({ password }: PasswordChecklistProps) => {
    const results = PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) }));
    const allMet: boolean = results.every((rule) => rule.met);

    return (
        <div className={classNames("password-checklist", { "password-checklist-met": allMet })}>
            <p className="password-checklist-title">
                {allMet ? "Your password meets every rule" : "Your password needs"}
            </p>

            <ul>
                {results.map((rule) => (
                    <li key={rule.id} className={classNames("password-rule", { "password-rule-met": rule.met })}>
                        {rule.met
                            ? <FaCheck className="password-rule-icon" role="img" aria-label="Met:" />
                            : <FaTimes className="password-rule-icon" role="img" aria-label="Missing:" />}
                        <span>{rule.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PasswordChecklist;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { getAuthErrorMessage } from "@libs/utils/authErrors.ts";

interface LogoutButtonProps {
    className?: string;
}

// Shared by the header and the profile page so both log out the same way
const LogoutButton = ({ className = "" }: LogoutButtonProps) => {
    const navigate = useNavigate();
    const { logOut } = useAuth();
    const [pending, setPending] = useState(false);

    const handleLogOut = async () => {
        setPending(true);
        try {
            await logOut();
            navigate("/login", { replace: true });
        } catch (error: unknown) {
            setPending(false);
            alert(getAuthErrorMessage(error));
        }
    };

    return (
        <button type="button" className={`logout-button ${className}`.trim()} onClick={handleLogOut} aria-label="Logout"
                disabled={pending} aria-busy={pending}>
            <FaSignOutAlt size={15} aria-hidden="true" />
            <span>{pending ? "Logging out…" : "Logout"}</span>
        </button>
    );
};

export default LogoutButton;

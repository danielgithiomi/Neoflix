import { ReactNode } from "react";

export type TAuthFieldProps = {
    id: string;
    label: string;
    value: string;
    error?: string;
    // Extra guidance shown under the field, such as the password rules
    hint?: ReactNode;
    showLabel?: boolean;
    placeholder?: string;
    autoComplete?: string;
    onChange: (value: string) => void;
    type?: "text" | "email" | "password";
};

export type TAuthLayoutProps = {
    title: string;
    subtitle: string;
    footer: ReactNode;
    children: ReactNode;
};
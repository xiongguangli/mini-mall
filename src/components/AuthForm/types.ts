export interface AuthFormProps {
  mode: "login" | "register";
  /** Where to go after successful auth (safe internal path) */
  redirectTo?: string;
}

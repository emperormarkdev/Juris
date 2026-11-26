export function friendlyAuthError(message: string | undefined): string {
  const normalized = (message ?? "").toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email or password is incorrect.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirm your email address before signing in. Check your inbox for the link.";
  }
  if (normalized.includes("user already registered")) {
    return "An account with that email already exists. Try signing in instead.";
  }
  if (normalized.includes("password should be at least")) {
    return "Choose a password with at least 8 characters.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Too many attempts. Wait a moment, then try again.";
  }
  if (normalized.includes("invalid email")) {
    return "Enter a valid email address.";
  }
  if (normalized.includes("signup is disabled")) {
    return "Account creation is currently disabled for this project.";
  }
  return "We could not complete that request. Please try again.";
}

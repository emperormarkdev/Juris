export interface FormState {
  error: string | null;
  message: string | null;
}

export const EMPTY_FORM_STATE: FormState = {
  error: null,
  message: null,
};

export function errorState(message: string): FormState {
  return { error: message, message: null };
}

export function successState(message: string): FormState {
  return { error: null, message };
}

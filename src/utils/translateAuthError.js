const AUTH_ERROR_MESSAGES = {
  'Invalid login credentials': 'Correo o contraseña incorrectos.',
  'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión.',
  'User already registered': 'Este correo ya está registrado.',
  'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres.',
  'Signup requires a valid password': 'Introduce una contraseña válida.',
  'Unable to validate email address: invalid format': 'El formato del correo no es válido.',
};

export function translateAuthError(error) {
  if (!error) return 'Ha ocurrido un error inesperado.';

  const message = error.message || String(error);
  return AUTH_ERROR_MESSAGES[message] || message;
}

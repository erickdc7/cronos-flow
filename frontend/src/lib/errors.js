// Mensajes de error en el idioma del usuario.
// La API y Supabase devuelven errores técnicos (y en inglés); aquí se traducen
// a algo que diga qué pasó y qué puede hacer la persona.

const isNetworkError = (err) =>
    err?.code === 'ERR_NETWORK' ||
    err?.name === 'AuthRetryableFetchError' ||
    /failed to fetch|network ?error|load failed/i.test(err?.message || '')

// Errores de la API propia (axios)
export const describeError = (err, fallback = 'Algo salió mal. Inténtalo de nuevo.') => {
    if (isNetworkError(err) || (err?.request && !err?.response)) {
        return 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
    }

    const status = err?.response?.status
    if (status === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión.'
    if (status === 429) return 'Demasiados intentos seguidos. Espera un momento e inténtalo de nuevo.'
    if (status >= 500) return 'El servidor tuvo un problema. Inténtalo de nuevo en un momento.'

    return fallback
}

const AUTH_MESSAGES_BY_CODE = {
    invalid_credentials: 'Email o contraseña incorrectos.',
    email_not_confirmed: 'Aún no confirmas tu email. Revisa tu bandeja de entrada.',
    user_already_exists: 'Ya existe una cuenta con ese email. Inicia sesión.',
    email_exists: 'Ya existe una cuenta con ese email. Inicia sesión.',
    weak_password: 'La contraseña es muy débil. Usa al menos 6 caracteres.',
    same_password: 'La nueva contraseña debe ser distinta a la anterior.',
    email_address_invalid: 'Ese email no es válido.',
    validation_failed: 'Revisa el email y la contraseña.',
    over_email_send_rate_limit: 'Ya te enviamos un correo hace poco. Espera unos minutos antes de pedir otro.',
    over_request_rate_limit: 'Demasiados intentos seguidos. Espera un momento e inténtalo de nuevo.',
    anonymous_provider_disabled: 'El modo invitado no está disponible por ahora.',
    signup_disabled: 'El registro de cuentas nuevas no está disponible por ahora.',
    session_not_found: 'Tu sesión expiró. Vuelve a iniciar sesión.',
    otp_expired: 'El enlace expiró. Solicita uno nuevo.',
}

const AUTH_MESSAGES_BY_TEXT = [
    [/invalid login credentials/i, AUTH_MESSAGES_BY_CODE.invalid_credentials],
    [/email not confirmed/i, AUTH_MESSAGES_BY_CODE.email_not_confirmed],
    [/already registered|already exists/i, AUTH_MESSAGES_BY_CODE.user_already_exists],
    [/password should be at least/i, AUTH_MESSAGES_BY_CODE.weak_password],
    [/different from the old password/i, AUTH_MESSAGES_BY_CODE.same_password],
    [/invalid format|unable to validate email/i, AUTH_MESSAGES_BY_CODE.email_address_invalid],
    [/rate limit|only request this after/i, AUTH_MESSAGES_BY_CODE.over_request_rate_limit],
    [/anonymous sign-ins are disabled/i, AUTH_MESSAGES_BY_CODE.anonymous_provider_disabled],
    [/session missing|session not found/i, AUTH_MESSAGES_BY_CODE.session_not_found],
    [/expired/i, AUTH_MESSAGES_BY_CODE.otp_expired],
]

// Errores de autenticación (Supabase)
export const describeAuthError = (err) => {
    if (isNetworkError(err)) {
        return 'No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.'
    }

    if (err?.code && AUTH_MESSAGES_BY_CODE[err.code]) return AUTH_MESSAGES_BY_CODE[err.code]

    const match = AUTH_MESSAGES_BY_TEXT.find(([pattern]) => pattern.test(err?.message || ''))
    if (match) return match[1]

    return 'No pudimos completar la acción. Inténtalo de nuevo.'
}

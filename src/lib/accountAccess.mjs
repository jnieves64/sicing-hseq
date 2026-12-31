export function hasPortalAccess(profile) {
    return profile?.activo === true && profile?.aprobado === true
}

export function hasAdminAccess(profile) {
    return hasPortalAccess(profile) && profile.rol?.nombre === 'administrador'
}

import { createClient } from '@supabase/supabase-js'
import { hasAdminAccess, hasPortalAccess } from './accountAccess.mjs'

export const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function verificarAdmin(request) {
    const { usuarioId, esAdmin } = await verificarUsuario(request)

    return { autorizado: esAdmin, usuarioId: esAdmin ? usuarioId : null }
}

export async function verificarUsuario(request) {
    const denied = { autorizado: false, usuarioId: null, esAdmin: false }
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.match(/^Bearer\s+(\S+)$/i)?.[1]

    if (!token) return denied

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)

    if (userError || !user) return denied

    const { data: perfil, error: perfilError } = await supabaseAdmin
        .from('usuarios')
        .select('id, activo, aprobado, rol:roles(nombre)')
        .eq('auth_user_id', user.id)
        .single()

    if (perfilError || !hasPortalAccess(perfil)) return denied

    return {
        autorizado: true,
        usuarioId: perfil.id,
        esAdmin: hasAdminAccess(perfil)
    }
}

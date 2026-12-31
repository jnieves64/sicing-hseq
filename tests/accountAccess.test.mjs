import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasAdminAccess, hasPortalAccess } from '../src/lib/accountAccess.mjs'

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://account-tests.invalid'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'fake-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'fake-service-role-key'

const { supabaseAdmin, verificarAdmin, verificarUsuario } = await import('../src/lib/adminAuth.js')
const { supabase } = await import('../src/lib/supabase.js')
const { getProfile } = await import('../src/services/authService.js')

const request = new Request('https://portal.invalid', {
    headers: { authorization: 'Bearer fake-test-token' }
})
const authUserId = 'fake-auth-user'
const usuarioId = 42
const denied = { autorizado: false, usuarioId: null, esAdmin: false }

function mockTables(t, client, tables) {
    return t.mock.method(client, 'from', (table) => {
        assert.ok(Object.hasOwn(tables, table), `Consulta inesperada a ${table}`)
        const { column, value, data, error = null } = tables[table]

        return {
            select(columns) {
                if (table === 'usuarios') {
                    assert.match(columns, /\bactivo\b/)
                    assert.match(columns, /\baprobado\b/)
                }

                return {
                    eq(filterColumn, filterValue) {
                        assert.equal(filterColumn, column)
                        assert.equal(filterValue, value)
                        return { single: async () => ({ data, error }) }
                    }
                }
            }
        }
    })
}

const accountStates = [
    { label: 'activa y aprobada', activo: true, aprobado: true, allowed: true },
    { label: 'inactiva y aprobada', activo: false, aprobado: true, allowed: false },
    { label: 'activa y pendiente', activo: true, aprobado: false, allowed: false },
    { label: 'sin estado activo', activo: null, aprobado: true, allowed: false },
    { label: 'sin estado de aprobación', activo: true, aprobado: null, allowed: false }
]

for (const nombre of ['administrador', 'visualizador']) {
    for (const { label, activo, aprobado, allowed } of accountStates) {
        test(`${nombre}: cuenta ${label}`, async (t) => {
            const adminAllowed = allowed && nombre === 'administrador'
            const rol = { id: 7, nombre }
            const user = { id: usuarioId, rol_id: rol.id, cargo_id: 3, activo, aprobado }
            t.mock.method(supabaseAdmin.auth, 'getUser', async (token) => {
                assert.equal(token, 'fake-test-token')
                return { data: { user: { id: authUserId } }, error: null }
            })

            mockTables(t, supabaseAdmin, {
                usuarios: { column: 'auth_user_id', value: authUserId, data: { ...user, rol } }
            })
            const browserQueries = mockTables(t, supabase, {
                usuarios: { column: 'auth_user_id', value: authUserId, data: user },
                roles: { column: 'id', value: rol.id, data: rol },
                cargos: { column: 'id', value: user.cargo_id, data: { nombre: 'Cargo ficticio' } }
            })

            assert.deepEqual(await verificarUsuario(request), allowed
                ? { autorizado: true, usuarioId, esAdmin: adminAllowed }
                : denied)
            assert.deepEqual(await verificarAdmin(request), {
                autorizado: adminAllowed,
                usuarioId: adminAllowed ? usuarioId : null
            })

            const { profile, error } = await getProfile(authUserId)
            assert.equal(error, null)
            assert.equal(hasPortalAccess(profile), allowed)
            assert.equal(hasAdminAccess(profile), adminAllowed)
            assert.equal(browserQueries.mock.callCount(), allowed ? 3 : 1)
        })
    }
}

test('una solicitud sin token Bearer no consulta Auth ni concede acceso', async (t) => {
    const getUser = t.mock.method(supabaseAdmin.auth, 'getUser', async () => {
        assert.fail('No se debe consultar Auth sin un token Bearer')
    })

    const anonymous = new Request('https://portal.invalid')
    const wrongScheme = new Request('https://portal.invalid', { headers: { authorization: 'Basic fake' } })
    for (const anonymousRequest of [anonymous, wrongScheme]) {
        assert.deepEqual(await verificarUsuario(anonymousRequest), denied)
        assert.deepEqual(await verificarAdmin(anonymousRequest), { autorizado: false, usuarioId: null })
    }
    assert.equal(getUser.mock.callCount(), 0)
    assert.equal(hasPortalAccess(null), false)
    assert.equal(hasAdminAccess(null), false)
})

test('una sesión válida sin perfil no concede acceso', async (t) => {
    t.mock.method(supabaseAdmin.auth, 'getUser', async () => ({
        data: { user: { id: authUserId } }, error: null
    }))
    mockTables(t, supabaseAdmin, {
        usuarios: { column: 'auth_user_id', value: authUserId, data: null }
    })

    assert.deepEqual(await verificarUsuario(request), denied)
    assert.deepEqual(await verificarAdmin(request), { autorizado: false, usuarioId: null })
})

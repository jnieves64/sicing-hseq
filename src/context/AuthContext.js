'use client'

import { createContext, useCallback, useEffect, useRef, useState } from 'react'
import { hasAdminAccess, hasPortalAccess } from '@/lib/accountAccess.mjs'
import { supabase } from '@/lib/supabase'
import {
    login as loginService,
    logout as logoutService,
    getSession,
    getProfile
} from '@/services/authService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [identity, setIdentity] = useState(null)
    const [loading, setLoading] = useState(true)
    const requestVersion = useRef(0)
    const manualRequest = useRef(null)

    const session = identity?.session ?? null
    const profile = identity?.profile ?? null
    const isAuthenticated = Boolean(session) && hasPortalAccess(profile)
    const isAdmin = isAuthenticated && hasAdminAccess(profile)

    const login = async (email, password) => {
        const request = ++requestVersion.current
        manualRequest.current = request

        try {
            const { data, error } = await loginService(email, password)
            if (error || !data?.session) {
                return { error: error ?? new Error('No se obtuvo una sesión.') }
            }

            const { profile, error: profileError } = await getProfile(data.session.user.id)
            if (request !== requestVersion.current) {
                return { error: new Error('El inicio de sesión fue cancelado.') }
            }

            if (profileError || !hasPortalAccess(profile)) {
                setIdentity(null)
                await logoutService({ scope: 'local' })

                if (profileError || !profile) {
                    return { error: profileError ?? new Error('No se encontró el perfil.') }
                }

                return {
                    inactive: profile.activo !== true,
                    pendingApproval: profile.activo === true && profile.aprobado !== true
                }
            }

            setIdentity({ session: data.session, profile })
            return { error: null }
        } catch (error) {
            if (request === requestVersion.current) setIdentity(null)
            return { error }
        } finally {
            if (manualRequest.current === request) manualRequest.current = null
            if (request === requestVersion.current) setLoading(false)
        }
    }

    const logout = async () => {
        const request = ++requestVersion.current
        manualRequest.current = request
        setIdentity(null)
        setLoading(false)

        try {
            await logoutService()
        } finally {
            if (manualRequest.current === request) manualRequest.current = null
        }
    }

    const refreshSession = useCallback(async ({ silencioso = false } = {}) => {
        if (manualRequest.current !== null) return

        const request = ++requestVersion.current
        if (!silencioso) setLoading(true)

        try {
            const { session, error } = await getSession()
            if (request !== requestVersion.current) return

            if (error || !session) {
                setIdentity(null)
                return
            }

            const { profile, error: profileError } = await getProfile(session.user.id)
            if (request !== requestVersion.current) return

            if (profileError || !hasPortalAccess(profile)) {
                setIdentity(null)
                if (!profileError) await logoutService({ scope: 'local' })
                return
            }

            setIdentity({ session, profile })
        } catch {
            if (request === requestVersion.current) setIdentity(null)
        } finally {
            if (request === requestVersion.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        let timer = setTimeout(() => refreshSession(), 0)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
            if (manualRequest.current !== null) return

            // Consultar Auth fuera del callback permite que Supabase libere su bloqueo.
            clearTimeout(timer)
            timer = setTimeout(() => refreshSession({ silencioso: true }), 0)
        })

        return () => {
            clearTimeout(timer)
            requestVersion.current += 1
            subscription.unsubscribe()
        }
    }, [refreshSession])

    return (
        <AuthContext.Provider value={{
            loading,
            session,
            profile,
            isAuthenticated,
            isAdmin,
            refreshSession,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

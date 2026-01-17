"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Search, Library, Mic, Plus, Heart, Settings, Shield, Users, AppWindow, LogOut, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"

const navigation = [
    { name: "Inicio", href: "/", icon: Home },
    { name: "Buscar", href: "/search", icon: Search },
    { name: "Biblioteca", href: "/library", icon: Library },
]

const artistActions = [
    { name: "Subir Música", href: "/artist/upload", icon: Plus },
    { name: "Mi Panel", href: "/artist/dashboard", icon: Mic },
]

export function Sidebar() {
    const pathname = usePathname()
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                setUser(session.user)
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()
                setProfile(profileData)
            }
            setLoading(false)
        }

        fetchUser()

        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session?.user) {
                setUser(session.user)
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()
                setProfile(profileData)
            } else {
                setUser(null)
                setProfile(null)
            }
        })

        return () => {
            authListener.subscription.unsubscribe()
        }
    }, [])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        window.location.href = "/login"
    }

    const isAdmin = profile?.role === 'ADMIN'
    const isArtist = profile?.role === 'ARTIST' || isAdmin

    return (
        <div className="flex h-full w-72 flex-col glass-dark border-r border-white/5 p-8 space-y-10 shadow-2xl relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-violet-platinum/5 blur-[80px] -z-10" />

            <Link href="/" className="flex items-center gap-4 px-2 group cursor-pointer">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-platinum to-violet-platinum-light glow-violet flex items-center justify-center transition-transform group-hover:rotate-12 group-hover:scale-110 duration-500 shadow-lg shadow-violet-platinum/20">
                    <span className="text-white font-black text-2xl tracking-tighter">V</span>
                </div>
                <div className="flex flex-col text-left">
                    <span className="text-xl font-black tracking-tight text-white leading-none">Violet</span>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/60">Platinum</span>
                </div>
            </Link>

            <nav className="space-y-2">
                <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Inspiración</p>
                {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group relative",
                                isActive
                                    ? "bg-violet-platinum/10 text-violet-platinum-light shadow-[inset_0_0_20px_rgba(111,99,246,0.1)]"
                                    : "text-white/40 hover:bg-white/5 hover:text-white hover:translate-x-1"
                            )}
                        >
                            {isActive && <div className="absolute left-0 w-1 h-6 bg-violet-platinum rounded-r-full shadow-[0_0_15px_rgba(111,99,246,0.5)]" />}
                            <item.icon className={cn("h-6 w-6 transition-all duration-300", isActive ? "text-violet-platinum-light scale-110" : "group-hover:text-violet-platinum-light group-hover:scale-110")} />
                            <span className="font-black text-sm tracking-tight">{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            {isArtist && (
                <nav className="space-y-2">
                    <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Creación</p>
                    {artistActions.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group relative",
                                    isActive
                                        ? "bg-violet-platinum/10 text-violet-platinum-light"
                                        : "text-white/40 hover:bg-white/5 hover:text-white hover:translate-x-1"
                                )}
                            >
                                <item.icon className={cn("h-6 w-6 transition-all duration-300", isActive ? "text-violet-platinum-light scale-110" : "group-hover:text-violet-platinum-light group-hover:scale-110")} />
                                <span className="font-black text-sm tracking-tight">{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>
            )}

            {isAdmin && (
                <nav className="space-y-2">
                    <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Curación</p>
                    {[
                        { name: "Resumen", href: "/admin", icon: Shield },
                        { name: "Usuarios", href: "/admin/users", icon: Users },
                        { name: "Moderación", href: "/admin/songs", icon: Mic },
                        { name: "Sistema", href: "/admin/settings", icon: AppWindow },
                    ].map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group relative",
                                    isActive
                                        ? "bg-violet-platinum/10 text-violet-platinum-light"
                                        : "text-white/40 hover:bg-white/5 hover:text-white hover:translate-x-1"
                                )}
                            >
                                <item.icon className={cn("h-5 w-5 transition-all duration-300", isActive ? "text-violet-platinum-light scale-110" : "group-hover:text-violet-platinum-light group-hover:scale-110")} />
                                <span className="font-black text-xs tracking-tight uppercase opacity-80">{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>
            )}

            <div className="mt-auto space-y-2 pt-6 border-t border-white/5">
                {loading ? (
                    <div className="flex items-center gap-4 px-4 py-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                ) : user ? (
                    <div className="space-y-4">
                        <Link
                            href={`/profile/${profile?.username || user.id}`}
                            className="flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 transition-all duration-300 group"
                        >
                            <Avatar className="h-10 w-10 border border-white/10 group-hover:border-violet-platinum transition-colors">
                                <AvatarImage src={profile?.avatar_url || ""} />
                                <AvatarFallback className="bg-violet-platinum/20 text-violet-platinum font-black">
                                    {(profile?.username?.[0] || user.email?.[0] || "U").toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col text-left overflow-hidden">
                                <span className="text-sm font-black text-white truncate">{profile?.full_name || profile?.username || "Usuario"}</span>
                                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest truncate">{profile?.role || "USER"}</span>
                            </div>
                        </Link>
                        <div className="flex gap-2">
                            <Link
                                href="/settings"
                                className="flex-1 flex items-center justify-center h-12 rounded-xl text-white/40 hover:bg-white/5 hover:text-white transition-all duration-300 group"
                            >
                                <Settings className="h-5 w-5 group-hover:rotate-90 transition-all duration-500" />
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="flex-1 flex items-center justify-center h-12 rounded-xl text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 group"
                            >
                                <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-all" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <Link
                        href="/login"
                        className="flex items-center justify-center gap-4 px-4 py-5 rounded-2xl bg-violet-platinum text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-violet-platinum-light glow-violet transition-all duration-300"
                    >
                        Iniciar Sesión
                    </Link>
                )}
            </div>
        </div>
    )
}

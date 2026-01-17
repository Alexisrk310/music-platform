"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, Search, Library, Mic, Plus, Heart, Settings, Shield, Users, AppWindow, LogOut, Loader2, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { GenericConfirmationModal } from "@/components/modals/GenericConfirmationModal"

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
    const [isOpen, setIsOpen] = useState(false)
    const [showLogoutModal, setShowLogoutModal] = useState(false)
    const supabase = createClient()
    const router = useRouter()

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

    useEffect(() => {
        setIsOpen(false)
    }, [pathname])

    const handleSignOut = async () => {
        setShowLogoutModal(false)
        await supabase.auth.signOut()
        router.push('/login')
    }

    const isAdmin = profile?.role === 'ADMIN'
    const isArtist = profile?.role === 'ARTIST' || isAdmin

    return (
        <>
            {/* Mobile Toggle Button - Only for profile/settings drawer */}
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(!isOpen)}
                className="fixed top-6 right-6 z-[60] h-12 w-12 rounded-2xl bg-[#0A0A10]/80 backdrop-blur-xl border border-white/5 lg:hidden shadow-2xl transition-all active:scale-90"
            >
                {isOpen ? <X className="h-6 w-6 text-white" /> : <Menu className="h-6 w-6 text-white" />}
            </Button>

            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden animate-in fade-in duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Desktop Sidebar */}
            <div className="hidden lg:flex fixed inset-y-0 left-0 z-50 h-full w-72 flex-col glass-dark border-r border-white/5 shadow-2xl">
                {/* Background Accent */}
                <div className="absolute -top-20 -left-20 w-40 h-40 bg-violet-platinum/5 blur-[80px] -z-10" />

                {/* Fixed Header */}
                <div className="p-8 pb-6">
                    <Link href="/" className="flex items-center gap-4 px-2 group cursor-pointer">
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-platinum to-violet-platinum-light glow-violet flex items-center justify-center transition-transform group-hover:rotate-12 group-hover:scale-110 duration-500 shadow-lg shadow-violet-platinum/20">
                            <span className="text-white font-black text-2xl tracking-tighter">V</span>
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-xl font-black tracking-tight text-white leading-none">Violet</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/60">Platinum</span>
                        </div>
                    </Link>
                </div>

                {/* Scrollable Navigation */}
                <div className="flex-1 overflow-y-auto px-8 space-y-10 custom-scrollbar">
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
                                        <item.icon className={cn("h-6 w-6 transition-all duration-300", isActive ? "text-violet-platinum-light scale-110" : "group-hover:text-violet-platinum-light group-hover:scale-110")} />
                                        <span className="font-black text-sm tracking-tight">{item.name}</span>
                                    </Link>
                                )
                            })}
                        </nav>
                    )}
                </div>

                {/* Fixed User Section at Bottom */}
                <div className="p-8 pt-6 border-t border-white/5">
                    {loading ? (
                        <div className="flex items-center gap-4 px-4 py-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                            </div>
                        </div>
                    ) : !user ? (
                        <div className="space-y-4">
                            <Link
                                href="/login"
                                className="flex items-center justify-center gap-4 px-4 py-3 rounded-2xl bg-violet-platinum/10 text-violet-platinum-light font-black text-sm tracking-[0.2em] uppercase hover:bg-violet-platinum/20 transition-all duration-300"
                            >
                                Iniciar Sesión
                            </Link>
                            <Link
                                href="/signup"
                                className="flex items-center justify-center gap-4 px-4 py-3 rounded-2xl bg-violet-platinum text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-violet-platinum-light glow-violet transition-all duration-300"
                            >
                                Registrarse
                            </Link>
                        </div>
                    ) : (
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
                                    onClick={() => setShowLogoutModal(true)}
                                    className="flex-1 flex items-center justify-center h-12 rounded-xl text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 group"
                                >
                                    <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-all" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden glass-dark border-t border-white/5 px-2 pb-safe">
                <div className="flex items-center justify-around h-20">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 min-w-[64px]",
                                    isActive
                                        ? "text-violet-platinum-light"
                                        : "text-white/40 active:scale-90"
                                )}
                            >
                                <item.icon className={cn("h-6 w-6 transition-all", isActive && "scale-110")} />
                                <span className="text-[10px] font-black tracking-tight">{item.name}</span>
                            </Link>
                        )
                    })}
                    {isArtist && (
                        <Link
                            href="/artist/dashboard"
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 min-w-[64px]",
                                pathname === "/artist/dashboard"
                                    ? "text-violet-platinum-light"
                                    : "text-white/40 active:scale-90"
                            )}
                        >
                            <Mic className={cn("h-6 w-6 transition-all", pathname === "/artist/dashboard" && "scale-110")} />
                            <span className="text-[10px] font-black tracking-tight">Panel</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* Mobile Profile/Settings Drawer */}
            <div className={cn(
                "fixed inset-y-0 right-0 z-50 flex h-full w-80 flex-col glass-dark border-l border-white/5 p-8 space-y-6 shadow-2xl transition-transform duration-500 lg:hidden",
                isOpen ? "translate-x-0" : "translate-x-full"
            )}>
                <div className="space-y-6">
                    {loading ? (
                        <div className="flex items-center gap-4 p-4">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        </div>
                    ) : user ? (
                        <>
                            <Link
                                href={`/profile/${profile?.username || user.id}`}
                                className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all"
                            >
                                <Avatar className="h-16 w-16 border-2 border-white/10">
                                    <AvatarImage src={profile?.avatar_url || ""} />
                                    <AvatarFallback className="bg-violet-platinum/20 text-violet-platinum font-black text-2xl">
                                        {(profile?.username?.[0] || user.email?.[0] || "U").toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <span className="text-lg font-black text-white">{profile?.full_name || profile?.username || "Usuario"}</span>
                                    <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">{profile?.role || "USER"}</span>
                                </div>
                            </Link>

                            {isArtist && (
                                <div className="space-y-2">
                                    <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Creación</p>
                                    {artistActions.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all",
                                                pathname === item.href
                                                    ? "bg-violet-platinum/10 text-violet-platinum-light"
                                                    : "text-white/40 hover:bg-white/5 hover:text-white"
                                            )}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            <span className="font-black text-sm">{item.name}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {isAdmin && (
                                <div className="space-y-2">
                                    <p className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Curación</p>
                                    {[
                                        { name: "Resumen", href: "/admin", icon: Shield },
                                        { name: "Usuarios", href: "/admin/users", icon: Users },
                                        { name: "Moderación", href: "/admin/songs", icon: Mic },
                                        { name: "Sistema", href: "/admin/settings", icon: AppWindow },
                                    ].map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all",
                                                pathname === item.href
                                                    ? "bg-violet-platinum/10 text-violet-platinum-light"
                                                    : "text-white/40 hover:bg-white/5 hover:text-white"
                                            )}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            <span className="font-black text-sm">{item.name}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-2 pt-4">
                                <Link
                                    href="/settings"
                                    className="flex-1 flex items-center justify-center gap-2 h-14 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all"
                                >
                                    <Settings className="h-5 w-5" />
                                    <span className="font-black text-sm">Configuración</span>
                                </Link>
                            </div>
                            <button
                                onClick={handleSignOut}
                                className="w-full flex items-center justify-center gap-2 h-14 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                            >
                                <LogOut className="h-5 w-5" />
                                <span className="font-black text-sm">Cerrar Sesión</span>
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center justify-center h-14 rounded-2xl bg-violet-platinum text-white font-black text-sm tracking-wide uppercase hover:bg-violet-platinum-light transition-all"
                        >
                            Iniciar Sesión
                        </Link>
                    )}
                </div>
            </div>

            <GenericConfirmationModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleSignOut}
                title="¿Cerrar Sesión?"
                description="¿Estás seguro que deseas cerrar tu sesión? Tendrás que volver a iniciar sesión para acceder."
                confirmText="CERRAR SESIÓN"
                variant="destructive"
            />
        </>
    )
}

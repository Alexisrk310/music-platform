"use client"

import { useEffect, useState } from "react"
import { User, Bell, Shield, Palette, Music, CreditCard, ChevronRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase"
import { ProfileEditModal } from "@/components/modals/ProfileEditModal"
import { Skeleton } from "@/components/ui/skeleton"

export default function SettingsPage() {
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const supabase = createClient()

    const fetchProfile = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()
            setProfile(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchProfile()
    }, [])

    if (loading) return <SettingsLoadingPlaceholder />

    return (
        <div className="relative min-h-full overflow-hidden bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-violet-platinum/5 via-transparent to-transparent">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-violet-platinum/5 blur-[120px] rounded-full -mr-48 -mt-48" />

            <div className="p-12 lg:p-24 space-y-20 animate-in fade-in slide-in-from-left-4 duration-1000">
                {/* Decentralized Header */}
                <div className="max-w-[1200px] relative">
                    <Badge className="bg-white/5 text-violet-platinum-light border-white/10 px-4 py-1 rounded-full text-[10px] font-black tracking-[0.3em] uppercase mb-6">Configuración del Sistema</Badge>
                    <h1 className="text-7xl lg:text-9xl font-black tracking-tighter text-white leading-none">
                        Tu <span className="text-gradient">Universo.</span>
                    </h1>
                    <p className="text-muted-foreground text-xl italic mt-6 max-w-lg font-medium">
                        Personaliza cada frecuencia de tu experiencia en Violet Platinum.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-32 items-start max-w-[1600px]">
                    {/* Floating Sidebar Nav */}
                    <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-12">
                        <div className="space-y-4">
                            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] ml-4 mb-6">Categorías</p>
                            <nav className="space-y-3">
                                {[
                                    { name: "Perfil", icon: User, active: true },
                                    { name: "Notificaciones", icon: Bell },
                                    { name: "Seguridad", icon: Shield },
                                    { name: "Estética", icon: Palette },
                                    { name: "Audio", icon: Music },
                                    { name: "Facturación", icon: CreditCard },
                                ].map((item, i) => (
                                    <button
                                        key={i}
                                        className={cn(
                                            "w-full flex items-center gap-4 px-6 py-4 rounded-3xl transition-all duration-300 group relative",
                                            item.active
                                                ? "bg-violet-platinum/10 text-white shadow-xl shadow-violet-platinum/5 border border-white/5"
                                                : "text-white/30 hover:bg-white/5 hover:text-white"
                                        )}
                                    >
                                        {item.active && <div className="absolute left-2 w-1.5 h-6 bg-violet-platinum rounded-full shadow-[0_0_15px_rgba(111,99,246,0.6)]" />}
                                        <item.icon className={cn("h-6 w-6 transition-transform duration-300", item.active ? "text-violet-platinum scale-110" : "group-hover:scale-110 group-hover:text-violet-platinum-light")} />
                                        <span className="font-black text-sm tracking-tight">{item.name}</span>
                                    </button>
                                ))}
                            </nav>
                        </div>

                        <div className="p-8 rounded-[40px] bg-gradient-to-br from-violet-platinum/10 to-transparent border border-white/5 space-y-6">
                            <h4 className="font-black text-lg tracking-tight">¿Necesitas Ayuda?</h4>
                            <p className="text-sm text-muted-foreground italic leading-relaxed">Nuestro equipo de soporte está disponible 24/7 para artistas Platinum.</p>
                            <Button variant="outline" className="w-full rounded-2xl border-white/10 h-12 font-black text-xs uppercase tracking-widest hover:bg-white/5">Contactar Soporte</Button>
                        </div>
                    </div>

                    {/* Content Islands */}
                    <div className="lg:col-span-9 space-y-24">
                        {/* Profile Island */}
                        <section className="space-y-12">
                            <div className="flex items-center gap-6">
                                <span className="text-4xl font-black text-white/10 italic tracking-tighter">01</span>
                                <h2 className="text-4xl font-black tracking-tight">Identidad Pública</h2>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                <div className="space-y-10">
                                    <div className="flex items-center gap-8 p-4 group">
                                        <div className="relative">
                                            <Avatar className="h-32 w-32 border-[6px] border-white/5 shadow-2xl transition-transform duration-500 group-hover:scale-105">
                                                <AvatarImage src={profile?.avatar_url || "https://i.pravatar.cc/150?u=me"} />
                                                <AvatarFallback className="bg-violet-platinum font-black text-2xl">{(profile?.full_name || "M")[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-violet-platinum flex items-center justify-center border-4 border-black cursor-pointer hover:scale-110 transition-all shadow-lg">
                                                <Palette className="h-4 w-4 text-white" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-2xl font-black tracking-tight">Tu Aura Visual</h3>
                                            <p className="text-sm text-muted-foreground italic">Cambia tu avatar para refrescar tu presencia.</p>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 ml-2">Username</Label>
                                            <p className="h-16 flex items-center px-8 bg-white/5 border border-white/5 rounded-[24px] text-lg font-bold text-white/60 font-mono">
                                                @{profile?.username || "sin_usuario"}
                                            </p>
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 ml-2">Nombre Público</Label>
                                            <p className="h-16 flex items-center px-8 bg-white/5 border border-white/5 rounded-[24px] text-lg font-bold text-white/60">
                                                {profile?.full_name || "Sin nombre"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8 lg:pt-14">
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 ml-2">Manifiesto Personal (Bio)</Label>
                                        <div className="min-h-[220px] bg-white/5 border border-white/5 rounded-[32px] p-8 text-lg italic text-white/40 leading-relaxed overflow-y-auto">
                                            {profile?.bio || "No has escrito un manifiesto aún."}
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => setIsEditModalOpen(true)}
                                        className="w-full h-20 bg-violet-platinum hover:bg-violet-platinum-light font-black text-xl rounded-[24px] glow-violet transition-all"
                                    >
                                        ACTUALIZAR PERFIL
                                    </Button>
                                </div>
                            </div>
                        </section>

                        {/* Subscription Island (Spacious) */}
                        <section className="space-y-12">
                            <div className="flex items-center gap-6">
                                <span className="text-4xl font-black text-white/10 italic tracking-tighter">02</span>
                                <h2 className="text-4xl font-black tracking-tight">Membresía</h2>
                            </div>

                            <div className="relative group overflow-hidden rounded-[48px] p-16 bg-gradient-to-br from-indigo-900/40 to-violet-900/40 border border-white/10 shadow-2xl">
                                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-platinum/20 blur-[100px] rounded-full -mr-32 -mt-32 opacity-50" />

                                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-12">
                                    <div className="space-y-4">
                                        <Badge className="bg-violet-platinum text-white font-black text-[10px] tracking-widest mb-2 px-6 py-1.5 rounded-full">PLAN ACTIVO</Badge>
                                        <h3 className="text-5xl lg:text-7xl font-black tracking-tighter text-white">Violet <br /><span className="text-gradient">Platinum Pro</span></h3>
                                        <p className="text-xl text-white/60 font-medium italic">Acceso total. Próximo ciclo: 16 de Febrero, 2026.</p>
                                    </div>

                                    <div className="flex flex-col gap-4 w-full md:w-auto">
                                        <Button className="h-16 px-12 bg-white text-black font-black text-lg rounded-3xl hover:bg-white/90 transition-all">Gestionar Método</Button>
                                        <Button variant="ghost" className="h-16 px-12 text-white/60 font-black text-sm uppercase tracking-widest hover:text-white">Ver Historial</Button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            {profile && (
                <ProfileEditModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    initialData={profile}
                    onSuccess={fetchProfile}
                />
            )}
        </div>
    )
}

function SettingsLoadingPlaceholder() {
    return (
        <div className="p-12 lg:p-24 space-y-20 animate-pulse bg-background min-h-screen">
            <div className="max-w-[1200px] space-y-6">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-32 w-full max-w-2xl rounded-2xl" />
                <Skeleton className="h-8 w-64 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-32">
                <div className="lg:col-span-3 space-y-4">
                    {[1, 2, 3, 4, 5].map(i => (
                        <Skeleton key={i} className="h-14 w-full rounded-3xl" />
                    ))}
                </div>
                <div className="lg:col-span-9 space-y-24">
                    <div className="space-y-12">
                        <Skeleton className="h-12 w-48 rounded-xl" />
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                            <div className="space-y-10">
                                <div className="flex items-center gap-8">
                                    <Skeleton className="h-32 w-32 rounded-full" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-8 w-48 rounded-lg" />
                                        <Skeleton className="h-4 w-64 rounded-md" />
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    <Skeleton className="h-16 w-full rounded-[24px]" />
                                    <Skeleton className="h-16 w-full rounded-[24px]" />
                                </div>
                            </div>
                            <div className="space-y-8 lg:pt-14">
                                <Skeleton className="h-56 w-full rounded-[32px]" />
                                <Skeleton className="h-20 w-full rounded-[24px]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Play, TrendingUp, Users, Music as MusicIcon, Edit, Trash2, Plus, MessageSquare } from "lucide-react"
import { createClient } from "@/lib/supabase"
import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { SongEditModal } from "@/components/modals/SongEditModal"

export default function ArtistDashboard() {
    const [isLoading, setIsLoading] = useState(true)
    const [stats, setStats] = useState<any[]>([])
    const [myTracks, setMyTracks] = useState<any[]>([])
    const [pendingEdits, setPendingEdits] = useState<any[]>([])
    const [user, setUser] = useState<any>(null)
    const [editingSong, setEditingSong] = useState<any>(null)
    const [editModalOpen, setEditModalOpen] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        const fetchDashboardData = async () => {
            setIsLoading(true)
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)

            if (user) {
                // Fetch tracks
                const { data: tracksData } = await supabase
                    .from('songs')
                    .select('*')
                    .eq('artist_id', user.id)
                    .order('created_at', { ascending: false })

                // Fetch pending edits
                const { data: editsData } = await supabase
                    .from('song_edits')
                    .select('*')
                    .eq('artist_id', user.id)
                    .eq('status', 'PENDING')

                const tracks = tracksData || []
                setMyTracks(tracks)
                setPendingEdits(editsData || [])

                // Calculate Stats
                const totalPlays = tracks.reduce((acc, curr: any) => acc + (curr.plays_count || 0), 0)
                const totalSongs = tracks.length

                setStats([
                    { label: "Reproducciones", value: totalPlays.toLocaleString(), icon: Play, color: "text-blue-400" },
                    { label: "Seguidores", value: "0", icon: Users, color: "text-violet-platinum-light" }, // Placeholder
                    { label: "Pistas Totales", value: totalSongs.toString(), icon: MusicIcon, color: "text-emerald-400" },
                    { label: "Crecimiento", value: "+0%", icon: TrendingUp, color: "text-orange-400" },
                ])

                // Realtime subscription
                const channel = supabase
                    .channel('artist_content_changes')
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'songs',
                            filter: `artist_id=eq.${user.id}`,
                        },
                        (payload) => {
                            if (payload.eventType === 'UPDATE') {
                                const updatedTrack = payload.new as any
                                setMyTracks(prev => prev.map(t => t.id === updatedTrack.id ? updatedTrack : t))

                                if (updatedTrack.status === 'APPROVED') {
                                    toast.success(`¡"${updatedTrack.title}" ha sido aprobada!`)
                                } else if (updatedTrack.status === 'REJECTED') {
                                    toast.error(`"${updatedTrack.title}" ha sido rechazada. Revisa la nota del moderador.`)
                                }
                            } else if (payload.eventType === 'INSERT') {
                                setMyTracks(prev => [payload.new, ...prev])
                            }
                        }
                    )
                    // Listen for changes in song_edits too
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'song_edits',
                            filter: `artist_id=eq.${user.id}`,
                        },
                        (payload) => {
                            // Refresh edits
                            supabase
                                .from('song_edits')
                                .select('*')
                                .eq('artist_id', user.id)
                                .eq('status', 'PENDING')
                                .then(({ data }) => setPendingEdits(data || []))
                        }
                    )
                    .subscribe()
            }
            setIsLoading(false)
        }

        fetchDashboardData()
    }, [])

    const handleEditClick = (song: any) => {
        setEditingSong(song)
        setEditModalOpen(true)
    }

    if (isLoading) return <ArtistDashboardLoadingPlaceholder />

    return (
        <div className="p-10 pb-20 space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-2">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black tracking-tight">Estudio de Artista</h1>
                    <p className="text-muted-foreground text-lg italic tracking-wide">Gestiona tu legado musical.</p>
                </div>
                <Link href="/artist/upload">
                    <Button className="bg-violet-platinum hover:bg-violet-platinum-light h-14 px-8 rounded-2xl font-bold text-lg glow-violet">
                        <Plus className="mr-2 h-5 w-5" /> Nuevo Lanzamiento
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <Card key={i} className="glass-dark border-white/10 hover:border-white/20 transition-all">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className={`h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">{stat.label}</p>
                                <h3 className="text-2xl font-black tracking-tight">{stat.value}</h3>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight px-2">Tus Lanzamientos</h2>
                {myTracks.length > 0 ? (
                    <div className="glass-dark rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 border-b border-white/5">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Pista</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Estado</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Reproducciones</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Fecha</th>
                                    <th className="px-6 py-4 text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {myTracks.map((track) => {
                                    const pendingEdit = pendingEdits.find(e => e.song_id === track.id)
                                    return (
                                        <tr key={track.id} className="hover:bg-white/2 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-lg bg-white/5 overflow-hidden border border-white/10 relative">
                                                        {track.cover_url ? (
                                                            <img src={track.cover_url} className="h-full w-full object-cover" />
                                                        ) : (
                                                            <div className="h-full w-full flex items-center justify-center">
                                                                <MusicIcon className="h-5 w-5 text-white/10" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-lg group-hover:text-violet-platinum-light transition-colors">{track.title}</span>
                                                        {track.moderation_note && (
                                                            <span className="text-xs text-violet-platinum-light/80 mt-1 flex items-center gap-1.5 bg-violet-platinum/5 px-2 py-0.5 rounded-full w-fit border border-violet-platinum/10">
                                                                <MessageSquare className="h-3 w-3" /> Note: {track.moderation_note}
                                                            </span>
                                                        )}
                                                        {pendingEdit && (
                                                            <span className="text-xs text-blue-400 mt-1 flex items-center gap-1.5">
                                                                <Edit className="h-3 w-3" /> Edición Pendiente
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <Badge className={cn(
                                                    "px-3 py-1 border-none font-bold",
                                                    track.status === "APPROVED" ? "bg-emerald-500/10 text-emerald-400" :
                                                        track.status === "REJECTED" ? "bg-red-500/10 text-red-400 animate-pulse" :
                                                            "bg-orange-500/10 text-orange-400"
                                                )}>
                                                    {track.status === "APPROVED" ? "Aprobada" :
                                                        track.status === "REJECTED" ? "Rechazada" : "Pendiente"}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-5 font-mono text-base text-white/60">{track.plays_count.toLocaleString()}</td>
                                            <td className="px-6 py-5 text-muted-foreground text-sm font-medium italic">
                                                {new Date(track.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 hover:bg-white/10 rounded-xl transition-all"
                                                        onClick={() => handleEditClick(track)}
                                                    >
                                                        <Edit className="h-5 w-5" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-10 w-10 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all"><Trash2 className="h-5 w-5" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        icon={MusicIcon}
                        title="Sin lanzamientos"
                        description="Sube tu primera canción para empezar tu legado."
                        className="py-20"
                    />
                )}
            </div>

            <SongEditModal
                isOpen={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                song={editingSong}
                pendingEdit={editingSong ? pendingEdits.find(e => e.song_id === editingSong.id) : null}
            />
        </div>
    )
}

function ArtistDashboardLoadingPlaceholder() {
    return (
        <div className="p-10 pb-20 space-y-10 animate-pulse">
            <div className="flex justify-between items-center px-2">
                <div className="space-y-2">
                    <Skeleton className="h-12 w-80 rounded-xl" />
                    <Skeleton className="h-6 w-64 rounded-lg" />
                </div>
                <Skeleton className="h-14 w-48 rounded-2xl" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => (
                    <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                ))}
            </div>
            <div className="space-y-6">
                <Skeleton className="h-10 w-64 rounded-lg ml-2" />
                <Skeleton className="h-[400px] w-full rounded-3xl" />
            </div>
        </div>
    )
}

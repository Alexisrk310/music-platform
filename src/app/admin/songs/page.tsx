"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Music, Search, CheckCircle, XCircle, Play, ShieldAlert, Loader2, Pause } from "lucide-react"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { GenericConfirmationModal } from "@/components/modals/GenericConfirmationModal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useMusic } from "@/context/MusicContext"

export default function AdminSongsPage() {
    const [songs, setSongs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [pendingAction, setPendingAction] = useState<{ id: string, action: 'APPROVED' | 'REJECTED' | 'NOTE' } | null>(null)
    const [actionLoading, setActionLoading] = useState(false)
    const { currentSong, isPlaying, playSong, pauseSong } = useMusic()
    const supabase = createClient()

    const fetchSongs = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('songs')
            .select(`
                *,
                profiles (
                    full_name,
                    username
                ),
                albums (
                    title
                )
            `)
            .eq('status', 'PENDING')
            .order('created_at', { ascending: false })

        if (!error && data) {
            setSongs(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchSongs()
    }, [])

    const handleConfirmAction = async (note?: string) => {
        if (!pendingAction) return
        setActionLoading(true)

        const isJustNote = pendingAction.action === 'NOTE'
        const updateData: any = {}

        if (!isJustNote) {
            updateData.status = pendingAction.action
        }

        if (note) {
            updateData.moderation_note = note
        }

        const { error } = await (supabase as any)
            .from('songs')
            .update(updateData)
            .eq('id', pendingAction.id)

        if (!error) {
            if (!isJustNote) {
                setSongs(prev => prev.filter(s => s.id !== pendingAction.id))
                toast.success(pendingAction.action === 'APPROVED' ? "Obra aprobada con éxito" : "Obra rechazada")
            } else {
                toast.success("Nota enviada al artista")
            }
        } else {
            toast.error("Error al procesar la acción")
        }

        setActionLoading(false)
        setIsModalOpen(false)
        setPendingAction(null)
    }

    const triggerAction = (songId: string, action: 'APPROVED' | 'REJECTED' | 'NOTE') => {
        setPendingAction({ id: songId, action })
        setIsModalOpen(true)
    }

    const togglePlay = (song: any) => {
        if (currentSong?.id === song.id && isPlaying) {
            pauseSong()
        } else {
            // Need to match the Song interface in MusicContext
            const songToPlay = {
                id: song.id,
                title: song.title,
                audio_url: song.audio_url,
                cover_url: song.cover_url,
                artist_id: song.artist_id,
                profiles: {
                    username: song.profiles?.username || null,
                    full_name: song.profiles?.full_name || null
                }
            }
            playSong(songToPlay as any)
        }
    }

    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.profiles?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="p-10 pb-20 space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-2">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                        <Music className="h-10 w-10 text-violet-platinum drop-shadow-lg" /> Cola de Moderación
                    </h1>
                    <p className="text-muted-foreground text-lg italic tracking-wide">Revisa y aprueba el contenido subido por los artistas.</p>
                </div>
                <div className="relative w-full lg:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-violet-platinum-light transition-colors" />
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 h-14 rounded-2xl bg-white/5 border-white/10 glass-dark focus:border-violet-platinum transition-all"
                        placeholder="Buscar pistas o artistas..."
                    />
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="glass-dark border-white/10 rounded-2xl overflow-hidden flex flex-col md:flex-row items-center border border-white/5">
                            <Skeleton className="h-48 w-48 md:h-24 md:w-24 flex-shrink-0 rounded-none" />
                            <div className="flex-1 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <div className="space-y-2 flex-1">
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="h-6 w-48" />
                                        <Skeleton className="h-5 w-16 px-2" />
                                    </div>
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-3 w-24" />
                                </div>
                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <Skeleton className="h-11 w-32 rounded-xl" />
                                    <Skeleton className="h-11 w-32 rounded-xl" />
                                    <Skeleton className="h-11 w-11 rounded-xl" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredSongs.map((song) => (
                        <Card key={song.id} className="glass-dark border-white/10 hover:border-violet-platinum/20 transition-all overflow-hidden group">
                            <CardContent className="p-0 flex flex-col md:flex-row items-center">
                                <div className="h-48 w-48 md:h-24 md:w-24 bg-white/5 flex items-center justify-center border-r border-white/5 relative flex-shrink-0">
                                    {song.cover_url ? (
                                        <img src={song.cover_url} alt={song.title} className="h-full w-full object-cover" />
                                    ) : (
                                        <Music className="h-10 w-10 text-white/10" />
                                    )}
                                    <div
                                        onClick={() => togglePlay(song)}
                                        className={cn(
                                            "absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity flex items-center justify-center cursor-pointer",
                                            currentSong?.id === song.id && isPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                        )}
                                    >
                                        {currentSong?.id === song.id && isPlaying ? (
                                            <div className="flex gap-1 h-6 items-end">
                                                <div className="w-1 bg-violet-platinum animate-[music-bar_0.8s_ease-in-out_infinite]" />
                                                <div className="w-1 bg-violet-platinum animate-[music-bar_1.2s_ease-in-out_infinite]" />
                                                <div className="w-1 bg-violet-platinum animate-[music-bar_0.5s_ease-in-out_infinite]" />
                                            </div>
                                        ) : (
                                            <Play className="h-8 w-8 text-white fill-current" />
                                        )}
                                    </div>
                                </div>

                                <div className="flex-1 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-xl font-bold group-hover:text-violet-platinum-light transition-colors">{song.title}</h3>
                                            <Badge className="bg-orange-500/10 text-orange-400 border-none font-black text-[10px] py-0 tracking-widest px-2 uppercase">Pendiente</Badge>
                                        </div>
                                        <p className="text-muted-foreground italic font-medium">
                                            {song.profiles?.username || song.profiles?.full_name || "Artista Desconocido"}
                                            <span className="opacity-60 text-xs ml-2">({song.profiles?.full_name})</span> •
                                            <span className="text-xs opacity-60 ml-2">Álbum: {song.albums?.title || "Sencillo"}</span>
                                        </p>
                                        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                                            <span>Subido: {formatDistanceToNow(new Date(song.created_at), { addSuffix: true, locale: es })}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 w-full md:w-auto">
                                        <Button
                                            onClick={() => triggerAction(song.id, 'APPROVED')}
                                            variant="outline" className="flex-1 md:flex-none border-white/5 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 font-black transition-all h-11 px-6 rounded-xl uppercase tracking-widest text-[10px]"
                                        >
                                            <CheckCircle className="mr-2 h-4 w-4" /> Aprobar
                                        </Button>
                                        <Button
                                            onClick={() => triggerAction(song.id, 'REJECTED')}
                                            variant="outline" className="flex-1 md:flex-none border-white/5 bg-red-500/5 text-red-500 hover:bg-red-500/20 hover:text-red-400 font-black transition-all h-11 px-6 rounded-xl uppercase tracking-widest text-[10px]"
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Rechazar
                                        </Button>
                                        <Button
                                            onClick={() => triggerAction(song.id, 'NOTE')}
                                            variant="outline"
                                            className="h-11 w-11 rounded-xl glass border-white/10 bg-white/5 hover:bg-violet-platinum/20 text-white/40 hover:text-violet-platinum-light transition-all"
                                        >
                                            <ShieldAlert className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {filteredSongs.length === 0 && (
                        <EmptyState
                            icon={Music}
                            title="Cola vacía"
                            description="Sin pistas pendientes."
                            className="py-20 opacity-60"
                        />
                    )}
                </div>
            )}

            <GenericConfirmationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleConfirmAction}
                title={
                    pendingAction?.action === 'APPROVED' ? "¿Aprobar Obra?" :
                        pendingAction?.action === 'REJECTED' ? "¿Rechazar Obra?" : "Enviar Nota"
                }
                description={
                    pendingAction?.action === 'APPROVED' ? "Esta pista será visible para toda la comunidad." :
                        pendingAction?.action === 'REJECTED' ? "Se notificará al artista sobre el rechazo." :
                            "Escribe un mensaje para el artista sin cambiar el estado de la pista."
                }
                confirmText={
                    pendingAction?.action === 'APPROVED' ? "APROBAR" :
                        pendingAction?.action === 'REJECTED' ? "RECHAZAR" : "ENVIAR"
                }
                variant={
                    pendingAction?.action === 'REJECTED' ? 'destructive' :
                        pendingAction?.action === 'NOTE' ? 'info' : 'default'
                }
                showNoteInput={pendingAction?.action === 'REJECTED' || pendingAction?.action === 'NOTE'}
                loading={actionLoading}
            />

            <style jsx global>{`
                @keyframes music-bar {
                    0%, 100% { height: 4px; }
                    50% { height: 20px; }
                }
            `}</style>
        </div>
    )
}

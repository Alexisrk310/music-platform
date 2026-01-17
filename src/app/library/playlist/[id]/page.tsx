"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { useMusic } from "@/context/MusicContext"
import { Button } from "@/components/ui/button"
import { Play, Shuffle, Clock, MoreHorizontal, Music, Heart, Trash2, Camera, Loader2, ListMusic, ChevronLeft, Disc } from "lucide-react"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface Playlist {
    id: string
    title: string
    description: string | null
    cover_url: string | null
    user_id: string
    created_at: string
}

export default function PlaylistDetailsPage() {
    const params = useParams()
    const id = params.id as string
    const router = useRouter()
    const [playlist, setPlaylist] = useState<Playlist | null>(null)
    const [songs, setSongs] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isOwner, setIsOwner] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const { playSong } = useMusic()
    const supabase = createClient()

    useEffect(() => {
        const fetchPlaylistData = async () => {
            if (!id) return
            setIsLoading(true)

            // Fetch Playlist
            const { data: playlistData, error: playlistError } = await supabase
                .from('playlists')
                .select('*')
                .eq('id', id)
                .single()

            if (playlistError) {
                toast.error("Error al cargar la playlist")
                router.push('/library')
                return
            }

            setPlaylist(playlistData as Playlist)

            // Check Owner
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                setIsOwner((playlistData as Playlist).user_id === session.user.id)
            }

            // Fetch Songs in playlist
            const { data: songsData, error: songsError } = await (supabase
                .from('playlist_songs')
                .select('*, songs(*, profiles(username, full_name))')
                .eq('playlist_id', id)
                .order('created_at', { ascending: true }) as any)

            if (!songsError) {
                setSongs(songsData?.map((ps: any) => ps.songs) || [])
            }

            setIsLoading(false)
        }

        fetchPlaylistData()
    }, [id])

    const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !playlist) return

        setIsUploading(true)
        const fileExt = file.name.split('.').pop()
        const fileName = `${playlist.id}-${Math.random()}.${fileExt}`
        const filePath = `playlist-covers/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('music-assets')
            .upload(filePath, file)

        if (uploadError) {
            toast.error("Error al subir la imagen")
            setIsUploading(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage
            .from('music-assets')
            .getPublicUrl(filePath)

        const { error: updateError } = await (supabase
            .from('playlists') as any)
            .update({ cover_url: publicUrl })
            .eq('id', playlist.id)

        if (!updateError) {
            setPlaylist({ ...playlist, cover_url: publicUrl })
            toast.success("Portada actualizada")
        } else {
            toast.error("Error al actualizar la base de datos")
        }

        setIsUploading(false)
    }

    const removeSongFromPlaylist = async (songId: string) => {
        if (!playlist || !isOwner) return

        const { error } = await supabase
            .from('playlist_songs')
            .delete()
            .eq('playlist_id', playlist.id)
            .eq('song_id', songId)

        if (!error) {
            setSongs(songs.filter(s => s.id !== songId))
            toast.success("Pista eliminada de la colección")
        } else {
            toast.error("Error al eliminar la pista")
        }
    }

    if (isLoading) return <PlaylistLoadingPlaceholder />
    if (!playlist) return null

    return (
        <div className="flex flex-col animate-in fade-in duration-700 min-h-full pb-20">
            {/* Header / Spotlight Section */}
            <div className="relative h-[450px] w-full flex items-end p-12 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src={playlist.cover_url || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=1200&h=400&fit=crop"}
                        alt="Background"
                        className="h-full w-full object-cover opacity-20 blur-3xl scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-10 w-full group/header">
                    <div
                        className={cn(
                            "h-64 w-64 rounded-[2.5rem] bg-gradient-to-br from-violet-platinum/20 to-indigo-900/40 shadow-3xl border border-white/10 flex items-center justify-center overflow-hidden relative",
                            isOwner && "cursor-pointer"
                        )}
                        onClick={() => isOwner && fileInputRef.current?.click()}
                    >
                        {playlist.cover_url ? (
                            <img src={playlist.cover_url} className="h-full w-full object-cover transition-transform duration-700 group-hover/header:scale-110" />
                        ) : (
                            <ListMusic className="h-24 w-24 text-white/10" />
                        )}

                        {isOwner && (
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/header:opacity-100 transition-all flex flex-col items-center justify-center backdrop-blur-sm">
                                {isUploading ? (
                                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                                ) : (
                                    <>
                                        <Camera className="h-10 w-10 text-white mb-2" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Cambiar Portada</span>
                                    </>
                                )}
                            </div>
                        )}
                        <input
                            type="file"
                            className="hidden"
                            ref={fileInputRef}
                            accept="image/*"
                            onChange={handleUploadCover}
                        />
                    </div>

                    <div className="flex-1 space-y-6 pb-2 text-center md:text-left">
                        <div className="space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-violet-platinum-light opacity-60">Playlist Personalizada</p>
                            <h1 className="text-6xl md:text-8xl font-black tracking-tighter drop-shadow-2xl italic leading-none">{playlist.title}</h1>
                            {playlist.description && <p className="text-lg text-white/40 italic font-medium">{playlist.description}</p>}
                        </div>

                        <div className="flex items-center justify-center md:justify-start gap-8">
                            <div className="flex items-center gap-3">
                                <Disc className="h-4 w-4 text-violet-platinum-light" />
                                <span className="text-sm font-bold">{songs.length} <span className="text-white/40 font-normal italic ml-1">Pistas</span></span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock className="h-4 w-4 text-violet-platinum-light" />
                                <span className="text-sm font-bold">
                                    {Math.floor(songs.reduce((acc, s) => acc + (s.duration || 0), 0) / 60)} <span className="text-white/40 font-normal italic ml-1">Minutos</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    className="absolute top-10 left-10 h-12 w-12 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 z-20"
                    onClick={() => router.push('/library')}
                >
                    <ChevronLeft className="h-6 w-6" />
                </Button>
            </div>

            {/* Action Bar */}
            <div className="px-12 py-8 flex items-center justify-between border-b border-white/5 bg-[#0A0A11]/50 backdrop-blur-3xl sticky top-24 z-30">
                <div className="flex items-center gap-6">
                    <Button
                        onClick={() => songs.length > 0 && playSong(songs[0], songs)}
                        disabled={songs.length === 0}
                        className="h-14 px-10 rounded-2xl bg-violet-platinum hover:bg-violet-platinum-light text-white font-black text-lg gap-3 transition-all hover:scale-105 active:scale-95 glow-violet shadow-2xl"
                    >
                        <Play className="h-6 w-6 fill-white" />
                        REPRODUCIR
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            const shuffled = [...songs].sort(() => Math.random() - 0.5)
                            if (shuffled.length > 0) playSong(shuffled[0], shuffled)
                        }}
                        disabled={songs.length === 0}
                        className="h-14 w-14 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all active:scale-95"
                    >
                        <Shuffle className="h-6 w-6 text-violet-platinum-light" />
                    </Button>
                    <Heart className="h-7 w-7 text-white/10 hover:text-red-400 transition-all cursor-pointer hover:scale-110 active:scale-90" />
                </div>

                <Button variant="ghost" className="h-12 w-12 rounded-2xl bg-white/5 hover:bg-white/10">
                    <MoreHorizontal className="h-6 w-6 text-white/40" />
                </Button>
            </div>

            {/* Tracks List */}
            <div className="px-12 py-10 space-y-4">
                {songs.length > 0 ? (
                    songs.map((track, i) => (
                        <div
                            key={track.id}
                            className="group flex items-center gap-6 p-4 rounded-[2rem] hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5"
                            onClick={() => playSong(track, songs)}
                        >
                            <span className="w-10 font-mono text-white/30 group-hover:text-violet-platinum-light transition-colors text-lg text-center">{i + 1}</span>

                            <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 overflow-hidden shadow-xl flex-shrink-0">
                                {track.cover_url ? (
                                    <img src={track.cover_url} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full bg-gradient-to-br from-violet-platinum/20 to-indigo-900/40 flex items-center justify-center">
                                        <Music className="h-8 w-8 text-white/20 group-hover:text-violet-platinum-light transition-colors" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-xl font-black group-hover:text-violet-platinum-light transition-colors tracking-tight truncate">{track.title}</p>
                                <p className="text-sm text-white/40 font-bold italic tracking-wide uppercase truncate">
                                    {track.profiles?.full_name || track.profiles?.username || "Artista Desconocido"}
                                </p>
                            </div>

                            <div className="flex items-center gap-12 pr-6">
                                <span className="text-sm font-mono text-white/40 group-hover:text-white transition-colors hidden md:block">
                                    {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                                </span>

                                <div className="flex items-center gap-4">
                                    <Heart className="h-5 w-5 text-white/5 hover:text-red-400 transition-colors" />

                                    {isOwner && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                removeSongFromPlaylist(track.id)
                                            }}
                                            className="h-12 w-12 rounded-2xl opacity-0 group-hover:opacity-100 bg-white/5 text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="py-20 flex flex-col items-center justify-center gap-6 glass-dark rounded-[3rem] border border-white/5 border-dashed">
                        <ListMusic className="h-20 w-20 text-white/5" />
                        <div className="text-center space-y-2">
                            <h3 className="text-2xl font-black italic tracking-tight">Silencio Absoluto</h3>
                            <p className="text-white/20 font-bold uppercase tracking-widest text-xs">Aún no has añadido vibraciones a esta colección</p>
                        </div>
                        <Button
                            variant="secondary"
                            onClick={() => router.push('/search')}
                            className="h-12 px-8 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 font-black text-[10px] uppercase tracking-[0.2em]"
                        >
                            EXPLORAR SONIDOS
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}

function PlaylistLoadingPlaceholder() {
    return (
        <div className="flex flex-col animate-pulse min-h-full pb-20">
            <div className="h-[450px] w-full bg-white/5" />
            <div className="px-12 py-8 flex items-center gap-6 border-b border-white/5">
                <Skeleton className="h-14 w-40 rounded-2xl" />
                <Skeleton className="h-14 w-14 rounded-2xl" />
                <Skeleton className="h-7 w-7 rounded-full" />
            </div>
            <div className="px-12 py-10 space-y-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <Skeleton key={i} className="h-24 w-full rounded-[2rem]" />
                ))}
            </div>
        </div>
    )
}

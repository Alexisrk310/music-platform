"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { useMusic } from "@/context/MusicContext"
import { Button } from "@/components/ui/button"
import { Play, Shuffle, Clock, MoreHorizontal, Music, Heart, ChevronLeft, Disc, Calendar, User } from "lucide-react"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Album {
    id: string
    title: string
    description: string | null
    cover_url: string | null
    artist_id: string
    created_at: string
    profiles: {
        username: string | null
        full_name: string | null
        avatar_url: string | null
    }
}

export default function AlbumDetailsPage() {
    const params = useParams()
    const id = params.id as string
    const router = useRouter()
    const [album, setAlbum] = useState<Album | null>(null)
    const [songs, setSongs] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const { playSong } = useMusic()
    const supabase = createClient()

    useEffect(() => {
        const fetchAlbumData = async () => {
            if (!id) return
            setIsLoading(true)

            // Fetch Album with Artist Info
            const { data: albumData, error: albumError } = await (supabase
                .from('albums')
                .select('*, profiles:artist_id(*)')
                .eq('id', id)
                .single() as any)

            if (albumError) {
                toast.error("Error al cargar el álbum")
                router.push('/library')
                return
            }

            setAlbum(albumData as Album)

            // Fetch Songs for this album
            const { data: songsData, error: songsError } = await supabase
                .from('songs')
                .select('*, profiles(username, full_name)')
                .eq('album_id', id)
                .order('created_at', { ascending: true })

            if (!songsError) {
                setSongs(songsData || [])
            }

            setIsLoading(false)
        }

        fetchAlbumData()
    }, [id])

    if (isLoading) return <AlbumLoadingPlaceholder />
    if (!album) return null

    return (
        <div className="flex flex-col animate-in fade-in duration-700 min-h-full pb-20">
            {/* Header / Spotlight Section */}
            <div className="relative h-[500px] w-full flex items-end p-12 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src={album.cover_url || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=1200&h=400&fit=crop"}
                        alt="Background"
                        className="h-full w-full object-cover opacity-20 blur-3xl scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-10 w-full group/header">
                    <div className="h-64 w-64 rounded-[2.5rem] bg-gradient-to-br from-violet-platinum/20 to-indigo-900/40 shadow-3xl border border-white/10 flex items-center justify-center overflow-hidden relative">
                        {album.cover_url ? (
                            <img src={album.cover_url} className="h-full w-full object-cover transition-transform duration-700 group-hover/header:scale-110" />
                        ) : (
                            <Disc className="h-24 w-24 text-white/10" />
                        )}
                        <div className="absolute inset-0 bg-violet-platinum/5 mix-blend-overlay" />
                    </div>

                    <div className="flex-1 space-y-6 pb-2 text-center md:text-left">
                        <div className="space-y-4">
                            <div className="flex items-center justify-center md:justify-start gap-3">
                                <span className="px-3 py-1 rounded-full bg-violet-platinum/20 text-violet-platinum-light text-[10px] font-black uppercase tracking-widest border border-violet-platinum/10 backdrop-blur-md">
                                    Álbum Platinum
                                </span>
                            </div>
                            <h1 className="text-6xl md:text-8xl font-black tracking-tighter drop-shadow-2xl italic leading-none">{album.title}</h1>
                            <div
                                className="flex items-center justify-center md:justify-start gap-4 cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => router.push(`/profile/${album.profiles?.username}`)}
                            >
                                <div className="h-8 w-8 rounded-full border border-white/10 overflow-hidden bg-white/5 flex items-center justify-center">
                                    {album.profiles?.avatar_url ? (
                                        <img src={album.profiles.avatar_url} className="h-full w-full object-cover" />
                                    ) : (
                                        <User className="h-4 w-4 text-white/20" />
                                    )}
                                </div>
                                <span className="text-xl font-bold italic text-violet-platinum-light hover:text-white transition-colors">
                                    {album.profiles?.full_name || album.profiles?.username || "Artista Maestro"}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center justify-center md:justify-start gap-8">
                            <div className="flex items-center gap-3">
                                <Disc className="h-4 w-4 text-violet-platinum-light" />
                                <span className="text-sm font-bold">{songs.length} <span className="text-white/40 font-normal italic ml-1">Pistas</span></span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="h-4 w-4 text-violet-platinum-light" />
                                <span className="text-sm font-bold">
                                    {format(new Date(album.created_at), "yyyy")}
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
                {songs.map((track, i) => (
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
                                <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl opacity-0 group-hover:opacity-100 bg-white/5 text-white/20 hover:text-white transition-all">
                                    <MoreHorizontal className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}

                {songs.length === 0 && (
                    <div className="py-20 flex flex-col items-center justify-center gap-6 glass-dark rounded-[3rem] border border-white/5 border-dashed">
                        <Disc className="h-20 w-20 text-white/5" />
                        <div className="text-center space-y-2">
                            <h3 className="text-2xl font-black italic tracking-tight">Cero Vibraciones</h3>
                            <p className="text-white/20 font-bold uppercase tracking-widest text-xs">Este álbum aún no ha sido poblado con pistas</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

function AlbumLoadingPlaceholder() {
    return (
        <div className="flex flex-col animate-pulse min-h-full pb-20">
            <div className="h-[500px] w-full bg-white/5" />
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

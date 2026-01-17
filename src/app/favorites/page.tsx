"use client"

import { useEffect, useState } from "react"
import { Play, Heart, Clock, MoreHorizontal, Shuffle, Music } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"

export default function FavoritesPage() {
    const [isLoading, setIsLoading] = useState(true)
    const [likedSongs, setLikedSongs] = useState<any[]>([])
    const [user, setUser] = useState<any>(null)
    const supabase = createClient()

    useEffect(() => {
        const fetchLikedSongs = async () => {
            setIsLoading(true)
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)

            if (user) {
                const { data, error } = await supabase
                    .from('likes')
                    .select(`
                        id,
                        created_at,
                        songs (
                            id,
                            title,
                            audio_url,
                            cover_url,
                            duration,
                            profiles:artist_id (
                                full_name,
                                username
                            ),
                            albums:album_id (
                                title
                            )
                        )
                    `)
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })

                if (data) {
                    setLikedSongs(data)
                }
            }
            setIsLoading(false)
        }

        fetchLikedSongs()
    }, [])

    const formatDuration = (seconds: number | null) => {
        if (!seconds) return "0:00"
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    if (isLoading) return <FavoritesLoadingPlaceholder />

    return (
        <div className="flex flex-col min-h-full animate-in fade-in duration-700">
            {/* Header Hero */}
            <div className="h-[400px] relative p-10 flex items-end gap-10 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-platinum/40 via-indigo-900/40 to-black/40 -z-10" />
                <div className="h-64 w-64 rounded-3xl bg-gradient-to-br from-violet-platinum to-indigo-600 shadow-2xl flex items-center justify-center overflow-hidden border border-white/10 group">
                    <Heart className="h-32 w-32 text-white fill-white group-hover:scale-110 transition-transform duration-500" />
                </div>

                <div className="space-y-4">
                    <span className="text-sm font-bold uppercase tracking-widest text-violet-platinum-light drop-shadow-lg">Playlist</span>
                    <h1 className="text-8xl font-black tracking-tighter drop-shadow-2xl">Me gusta</h1>
                    <div className="flex items-center gap-2 text-white/60 font-bold italic">
                        <span>{user?.email?.split('@')[0] || 'Usuario'}</span>
                        <span>•</span>
                        <span>{likedSongs.length} canciones</span>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="px-10 py-8 flex items-center gap-6">
                <Button className="h-16 w-16 rounded-full bg-violet-platinum hover:bg-violet-platinum-light transition-all glow-violet hover:scale-110">
                    <Play className="h-8 w-8 fill-white translate-x-1" />
                </Button>
                <Button variant="ghost" size="icon" className="h-12 w-12 text-muted-foreground hover:text-violet-platinum-light">
                    <Shuffle className="h-6 w-6" />
                </Button>
                <Button variant="ghost" size="icon" className="h-12 w-12 text-muted-foreground">
                    <MoreHorizontal className="h-6 w-6" />
                </Button>
            </div>

            {/* Songs List */}
            <div className="px-10 pb-20">
                {likedSongs.length > 0 ? (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-muted-foreground uppercase text-xs font-bold tracking-widest">
                                <th className="py-4 px-4 w-12">#</th>
                                <th className="py-4 px-4">Título</th>
                                <th className="py-4 px-4 hidden md:table-cell">Álbum</th>
                                <th className="py-4 px-4 hidden lg:table-cell">Agregado</th>
                                <th className="py-4 px-4 text-right"><Clock className="h-4 w-4 ml-auto" /></th>
                            </tr>
                        </thead>
                        <tbody>
                            {likedSongs.map((like, i) => {
                                const song = like.songs as any
                                if (!song) return null
                                return (
                                    <tr key={like.id} className="group hover:bg-white/5 transition-colors cursor-pointer border-b border-transparent hover:border-white/5 rounded-xl">
                                        <td className="py-4 px-4 font-mono text-muted-foreground group-hover:text-violet-platinum-light">{i + 1}</td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
                                                    {song.cover_url ? (
                                                        <img src={song.cover_url} alt={song.title} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <Music className="h-5 w-5 text-muted-foreground" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold group-hover:text-violet-platinum-light transition-colors">{song.title}</p>
                                                    <p className="text-xs text-muted-foreground italic">
                                                        {song.profiles?.full_name || song.profiles?.username || 'Artista Desconocido'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 hidden md:table-cell text-sm text-muted-foreground">
                                            {song.albums?.title || "--"}
                                        </td>
                                        <td className="py-4 px-4 hidden lg:table-cell text-sm text-muted-foreground capitalize">
                                            {formatDistanceToNow(new Date(like.created_at), { addSuffix: true, locale: es })}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <div className="flex items-center justify-end gap-4">
                                                <Heart className="h-4 w-4 text-violet-platinum-light fill-violet-platinum-light" />
                                                <span className="text-sm font-mono text-muted-foreground group-hover:text-white transition-colors">
                                                    {formatDuration(song.duration)}
                                                </span>
                                                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                ) : (
                    <EmptyState
                        icon={Heart}
                        title="Tu lista está vacía"
                        description="Dale me gusta a tus canciones favoritas para verlas aquí."
                        className="py-20"
                    />
                )}
            </div>
        </div>
    )
}

function FavoritesLoadingPlaceholder() {
    return (
        <div className="flex flex-col min-h-full animate-pulse">
            <div className="h-[400px] relative p-10 flex items-end gap-10">
                <Skeleton className="h-64 w-64 rounded-3xl" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-20 w-80 rounded-2xl" />
                    <Skeleton className="h-6 w-48 rounded-lg" />
                </div>
            </div>
            <div className="px-10 py-8 flex items-center gap-6">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-10 w-10 rounded-xl" />
            </div>
            <div className="px-10 pb-20 space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
            </div>
        </div>
    )
}

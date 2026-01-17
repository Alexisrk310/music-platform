"use client"

import { Play, Heart, Music } from "lucide-react"
import { useMusic } from "@/context/MusicContext"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"

interface Song {
    id: string
    title: string
    audio_url: string
    cover_url: string | null
    artist_id: string
    duration: number | null
    profiles: {
        username: string | null
        full_name: string | null
    }
}

export function SongDiscovery({ songs }: { songs: Song[] }) {
    const { playSong, isLiked, toggleLike } = useMusic()

    if (!songs || songs.length === 0) {
        return (
            <EmptyState
                icon={Music}
                title="Sin descubrimientos"
                description="El silencio domina por ahora."
                className="lg:h-[600px] py-20 opacity-60"
            />
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Highlighted Song */}
            <div
                onClick={() => playSong(songs[0])}
                className="lg:col-span-5 min-h-[500px] relative group cursor-pointer overflow-hidden rounded-[3rem] shadow-2xl border border-white/10 hover:border-violet-platinum/30 transition-all duration-700 z-10">
                {songs[0].cover_url ? (
                    <img
                        src={songs[0].cover_url}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        alt="Main Feature"
                        loading="eager"
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-platinum/20 to-zinc-900 flex items-center justify-center">
                        <Music className="h-24 w-24 text-white/20" />
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
                <div className="absolute bottom-10 left-10 right-10 flex items-end justify-between">
                    <div className="space-y-2">
                        <h3 className="text-4xl font-black text-white">{songs[0].title}</h3>
                        <p className="text-xl text-violet-platinum-light font-bold">{songs[0].profiles?.full_name || songs[0].profiles?.username || "Artista Violet"}</p>
                    </div>
                    <div className="h-16 w-16 rounded-full bg-violet-platinum glow-violet flex items-center justify-center translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <Play className="h-8 w-8 text-white fill-current translate-x-0.5" />
                    </div>
                </div>
            </div>

            {/* Secondary Grid */}
            <div className="md:col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
                {songs.slice(1, 4).map((song) => (
                    <div
                        key={song.id}
                        onClick={() => playSong(song)}
                        className="relative group overflow-hidden rounded-[2rem] glass-dark p-6 hover:bg-white/5 transition-all duration-500 cursor-pointer border border-transparent hover:border-violet-platinum/20 z-0 shadow-xl flex flex-col justify-between"
                    >
                        <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-2xl">
                            {song.cover_url ? (
                                <img src={song.cover_url} alt={song.title} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                            ) : (
                                <div className="h-full w-full bg-gradient-to-br from-violet-platinum/20 to-zinc-900 flex items-center justify-center">
                                    <Music className="h-12 w-12 text-white/20" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[4px]">
                                <div className="h-14 w-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center scale-75 group-hover:scale-100 transition-all duration-300">
                                    <Play className="h-6 w-6 text-white fill-current translate-x-0.5" />
                                </div>
                            </div>
                        </div>
                        <div className="flex items-end justify-between gap-4">
                            <div className="space-y-1 overflow-hidden">
                                <h4 className="font-black text-xl truncate group-hover:text-violet-platinum-light transition-colors">{song.title}</h4>
                                <p className="text-sm text-muted-foreground font-medium italic truncate">{song.profiles?.full_name || song.profiles?.username || "Artista Platinum"}</p>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    toggleLike(song.id)
                                }}
                                className={cn(
                                    "h-10 w-10 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-90 bg-white/5 hover:bg-white/10",
                                    isLiked(song.id) ? "text-red-500" : "text-white/20 hover:text-red-400"
                                )}
                            >
                                <Heart className={cn("h-5 w-5", isLiked(song.id) && "fill-current")} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function SongDiscoverySkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-auto lg:h-[600px]">
            <div className="md:col-span-12 lg:col-span-6 rounded-[2.5rem] overflow-hidden border border-white/5 bg-white/5">
                <Skeleton className="h-full w-full" />
            </div>
            <div className="md:col-span-12 lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="glass-dark rounded-[2.5rem] p-6 space-y-6 border border-white/5">
                        <Skeleton className="aspect-square rounded-[2rem]" />
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

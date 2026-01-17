"use client"

import { Play, Pause, Heart, MoreHorizontal, Music } from "lucide-react"
import { useMusic } from "@/context/MusicContext"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { SongActionDropdown } from "./SongActionDropdown"

interface Song {
    id: string
    title: string
    audio_url: string
    cover_url: string | null
    artist_id: string
    duration: number | null
    plays_count: number | null
    profiles: {
        username: string | null
        full_name: string | null
    }
}

export function SongList({ songs }: { songs: Song[] }) {
    const { playSong, isLiked, toggleLike, currentSong, isPlaying, togglePlay } = useMusic()

    if (!songs || songs.length === 0) {
        return (
            <EmptyState
                icon={Music}
                title="Sin lanzamientos"
                description="Sin actividad reciente."
                className="py-12 opacity-60"
            />
        )
    }

    return (
        <div className="space-y-4">
            {songs.map((song, i) => {
                const isCurrentSong = currentSong?.id === song.id
                const isCurrentlyPlaying = isCurrentSong && isPlaying

                return (
                    <div
                        key={song.id}
                        className={cn(
                            "flex items-center gap-3 lg:gap-6 p-3 lg:p-5 rounded-2xl lg:rounded-[2rem] hover:bg-white/5 transition-all duration-300 group cursor-pointer border glass-dark/30",
                            isCurrentSong ? "border-violet-platinum/30 bg-white/5" : "border-transparent hover:border-white/5"
                        )}
                        onClick={() => {
                            if (isCurrentSong) {
                                togglePlay()
                            } else {
                                playSong(song as any, songs as any)
                            }
                        }}
                    >
                        <div className="w-6 lg:w-8 text-center flex items-center justify-center flex-shrink-0">
                            {isCurrentlyPlaying ? (
                                <Pause className="h-4 lg:h-5 w-4 lg:w-5 text-violet-platinum fill-current" />
                            ) : (
                                <span className={cn(
                                    "text-lg lg:text-2xl font-black transition-colors",
                                    isCurrentSong ? "text-violet-platinum" : "text-white/10 group-hover:text-violet-platinum/40"
                                )}>{i + 1}</span>
                            )}
                        </div>
                        <div className="h-12 lg:h-16 w-12 lg:w-16 rounded-xl lg:rounded-2xl overflow-hidden flex-shrink-0 shadow-lg group-hover:shadow-violet-platinum/20 transition-all bg-zinc-900 flex items-center justify-center">
                            {song.cover_url ? (
                                <img src={song.cover_url} alt="Song" className="h-full w-full object-cover" loading="lazy" />
                            ) : (
                                <Music className="h-6 w-6 text-white/20" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0 flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <h4 className={cn(
                                    "text-base lg:text-xl font-black transition-colors truncate",
                                    isCurrentSong ? "text-violet-platinum" : "group-hover:text-violet-platinum-light"
                                )}>{song.title}</h4>
                                <div className="flex items-center gap-2">
                                    {(song.profiles as any)?.avatar_url && (
                                        <img
                                            src={(song.profiles as any).avatar_url}
                                            alt="Artist"
                                            className="h-4 w-4 rounded-full object-cover border border-white/10"
                                        />
                                    )}
                                    <p className="text-xs lg:text-sm text-muted-foreground font-bold italic truncate">{song.profiles?.full_name || song.profiles?.username || "Artista Desconocido"}</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 lg:gap-8 pr-2 lg:pr-4">
                            <div
                                className="flex items-center gap-1 lg:gap-2 group/heart cursor-pointer"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    toggleLike(song.id)
                                }}
                            >
                                <Heart className={cn(
                                    "h-4 lg:h-5 w-4 lg:w-5 transition-all active:scale-90",
                                    isLiked(song.id) ? "text-red-500 fill-current" : "text-muted-foreground group-hover/heart:text-red-400 group-hover/heart:scale-110"
                                )} />
                                <span className="hidden lg:inline text-sm font-bold text-muted-foreground">{song.plays_count || 0}</span>
                            </div>
                            <span className="hidden lg:inline font-mono font-bold text-violet-platinum/60">
                                {song.duration ? `${Math.floor(song.duration / 60)}:${(song.duration % 60).toString().padStart(2, '0')}` : "0:00"}
                            </span>
                            <div className="hidden lg:block">
                                <SongActionDropdown song={song} />
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export function SongListSkeleton() {
    return (
        <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-6 p-5 rounded-[2rem] border border-transparent glass-dark/30">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-16 w-16 rounded-2xl flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-1/3" />
                        <Skeleton className="h-4 w-1/4" />
                    </div>
                    <div className="flex items-center gap-8 pr-4">
                        <Skeleton className="h-5 w-10 px-2" />
                        <Skeleton className="h-5 w-8 px-2" />
                        <Skeleton className="h-10 w-10 rounded-xl" />
                    </div>
                </div>
            ))}
        </div>
    )
}

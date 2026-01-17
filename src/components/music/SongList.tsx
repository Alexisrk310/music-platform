"use client"

import { Play, Heart, MoreHorizontal, Music } from "lucide-react"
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
    const { playSong, isLiked, toggleLike } = useMusic()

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
            {songs.map((song, i) => (
                <div
                    key={song.id}
                    className="flex items-center gap-6 p-5 rounded-[2rem] hover:bg-white/5 transition-all duration-300 group cursor-pointer border border-transparent hover:border-white/5 glass-dark/30"
                    onClick={() => playSong(song)}
                >
                    <span className="w-8 text-2xl font-black text-white/10 group-hover:text-violet-platinum/40 transition-colors text-center">{i + 1}</span>
                    <div className="h-16 w-16 rounded-2xl overflow-hidden flex-shrink-0 shadow-lg group-hover:shadow-violet-platinum/20 transition-all">
                        <img src={song.cover_url || `https://picsum.photos/200/200`} alt="Song" className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-xl font-black group-hover:text-violet-platinum-light transition-colors">{song.title}</h4>
                        <p className="text-sm text-muted-foreground font-bold italic">{song.profiles?.full_name || song.profiles?.username || "Artista Desconocido"}</p>
                    </div>
                    <div className="flex items-center gap-8 pr-4">
                        <div
                            className="flex items-center gap-2 group/heart cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation()
                                toggleLike(song.id)
                            }}
                        >
                            <Heart className={cn(
                                "h-5 w-5 transition-all active:scale-90",
                                isLiked(song.id) ? "text-red-500 fill-current" : "text-muted-foreground group-hover/heart:text-red-400 group-hover/heart:scale-110"
                            )} />
                            <span className="text-sm font-bold text-muted-foreground">{song.plays_count || 0}</span>
                        </div>
                        <span className="font-mono font-bold text-violet-platinum/60">
                            {song.duration ? `${Math.floor(song.duration / 60)}:${(song.duration % 60).toString().padStart(2, '0')}` : "0:00"}
                        </span>
                        <SongActionDropdown song={song} />
                    </div>
                </div>
            ))}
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

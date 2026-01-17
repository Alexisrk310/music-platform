"use client"

import { Play, Music } from "lucide-react"
import { useRouter } from "next/navigation"

interface Playlist {
    id: string
    title: string
    cover_url: string | null
    description: string | null
    owner_id: string
    is_public: boolean
    songs: { count: number }[]
}

export function ExplorePlaylistCard({ playlist }: { playlist: Playlist }) {
    const router = useRouter()
    const songCount = playlist.songs?.[0]?.count || 0

    return (
        <div
            onClick={() => router.push(`/library/playlist/${playlist.id}`)}
            className="group relative aspect-square rounded-[2rem] overflow-hidden cursor-pointer shadow-xl border border-white/5 bg-white/5"
        >
            {playlist.cover_url ? (
                <img
                    src={playlist.cover_url}
                    alt={playlist.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
            ) : (
                <div className="h-full w-full bg-gradient-to-br from-violet-900/40 to-black flex items-center justify-center">
                    <Music className="h-12 w-12 text-white/20 group-hover:text-white transition-colors" />
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

            <div className="absolute bottom-6 left-6 right-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="font-black text-2xl text-white truncate mb-1">{playlist.title}</h3>
                <p className="text-sm font-medium text-white/60 line-clamp-2 mb-3">{playlist.description || "Colección curada"}</p>
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-violet-platinum-light">{songCount} Pistas</span>
                    <div className="h-10 w-10 rounded-full bg-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100">
                        <Play className="h-4 w-4 fill-current ml-0.5" />
                    </div>
                </div>
            </div>
        </div>
    )
}

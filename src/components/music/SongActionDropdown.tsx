"use client"

import { useState } from "react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, ListMusic, Share2, Info, User, Disc } from "lucide-react"
import { AddToPlaylistModal } from "@/components/modals/PlaylistModals"
import { ShareModal } from "@/components/modals/ShareModal"
import { useRouter } from "next/navigation"
import { useMusic } from "@/context/MusicContext"

interface Song {
    id: string
    title: string
    audio_url?: string
    cover_url?: string | null
    artist_id?: string
    profiles?: {
        username: string | null
        full_name?: string | null
    }
}

export function SongActionDropdown({ song, children }: { song: Song, children?: React.ReactNode }) {
    const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false)
    const [isShareModalOpen, setIsShareModalOpen] = useState(false)
    const { addToQueue } = useMusic()
    const router = useRouter()

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    {children || (
                        <button className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:bg-white/10 rounded-xl transition-all">
                            <MoreHorizontal className="h-5 w-5" />
                        </button>
                    )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass-dark border-white/10 min-w-[220px] rounded-2xl p-2 animate-in fade-in zoom-in duration-200">
                    <DropdownMenuLabel className="px-3 pb-2 text-[10px] font-black uppercase tracking-widest text-white/30">Opciones de Pista</DropdownMenuLabel>

                    <DropdownMenuItem
                        onClick={() => addToQueue(song as any)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl focus:bg-violet-platinum/20 focus:text-violet-platinum-light cursor-pointer group transition-all"
                    >
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-violet-platinum/20 transition-colors">
                            <ListMusic className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">Añadir a la cola</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        onClick={() => setIsPlaylistModalOpen(true)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl focus:bg-white/10 cursor-pointer group transition-all"
                    >
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                            <Disc className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">Añadir a Playlist</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        onClick={() => setIsShareModalOpen(true)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl focus:bg-violet-platinum/20 focus:text-violet-platinum-light cursor-pointer group transition-all"
                    >
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-violet-platinum/20 transition-colors">
                            <Share2 className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">Compartir Pista</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-white/5 my-2" />

                    <DropdownMenuItem
                        onClick={() => router.push(`/track/${song.id}`)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl focus:bg-white/10 cursor-pointer group transition-all"
                    >
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                            <Info className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">Ver Detalles</span>
                    </DropdownMenuItem>

                    {song.profiles?.username && (
                        <DropdownMenuItem
                            onClick={() => router.push(`/profile/${song.profiles?.username}`)}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl focus:bg-white/10 cursor-pointer group transition-all"
                        >
                            <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                                <User className="h-4 w-4" />
                            </div>
                            <span className="font-bold text-sm">Ir al Artista</span>
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <AddToPlaylistModal
                isOpen={isPlaylistModalOpen}
                onClose={() => setIsPlaylistModalOpen(false)}
                songId={song.id}
            />

            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                title={song.title}
                url={`${typeof window !== 'undefined' ? window.location.origin : ''}/track/${song.id}`}
            />
        </>
    )
}

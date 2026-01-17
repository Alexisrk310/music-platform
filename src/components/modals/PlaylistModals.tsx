"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { Plus, Music, Loader2, Check, ListMusic } from "lucide-react"
import { toast } from "sonner"

interface CreatePlaylistModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess?: (playlist: any) => void
}

export function CreatePlaylistModal({ isOpen, onClose, onSuccess }: CreatePlaylistModalProps) {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handleCreate = async () => {
        if (!title.trim()) return

        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
            const { data, error } = await (supabase
                .from('playlists') as any)
                .insert([
                    {
                        title,
                        description,
                        user_id: user.id
                    }
                ])
                .select()

            if (data) {
                toast.success("Playlist creada con éxito")
                onSuccess?.(data[0])
                setTitle("")
                setDescription("")
                onClose()
            } else if (error) {
                toast.error("Error al crear la playlist")
            }
        }
        setLoading(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[425px] rounded-[2rem] overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light" />
                <DialogHeader className="pt-6">
                    <DialogTitle className="text-2xl font-black tracking-tight">Nueva Playlist</DialogTitle>
                    <DialogDescription className="italic text-muted-foreground">
                        Crea una colección única para tus vibraciones.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-xs font-black uppercase tracking-widest text-violet-platinum-light">Título</Label>
                        <Input
                            id="title"
                            placeholder="Mi Playlist Vibrante"
                            className="bg-white/5 border-white/10 focus:border-violet-platinum h-12 rounded-xl"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest text-violet-platinum-light">Descripción</Label>
                        <Textarea
                            id="description"
                            placeholder="De qué trata esta colección..."
                            className="bg-white/5 border-white/10 focus:border-violet-platinum rounded-xl min-h-[100px] resize-none"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter className="pb-6">
                    <Button
                        onClick={handleCreate}
                        disabled={loading || !title.trim()}
                        className="w-full h-12 rounded-xl bg-violet-platinum hover:bg-violet-platinum-light glow-violet font-bold transition-all"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "CREAR PLAYLIST"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface AddToPlaylistModalProps {
    isOpen: boolean
    onClose: () => void
    songId: string | null
}

export function AddToPlaylistModal({ isOpen, onClose, songId }: AddToPlaylistModalProps) {
    const [playlists, setPlaylists] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState<string | null>(null)
    const supabase = createClient()

    useEffect(() => {
        if (isOpen) {
            fetchPlaylists()
        }
    }, [isOpen])

    const fetchPlaylists = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase
                .from('playlists')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
            setPlaylists(data || [])
        }
        setLoading(false)
    }

    const handleAddToPlaylist = async (playlistId: string) => {
        if (!songId) return
        setActionLoading(playlistId)

        const { error } = await (supabase
            .from('playlist_songs') as any)
            .insert([
                {
                    playlist_id: playlistId,
                    song_id: songId
                }
            ])

        if (!error) {
            toast.success("Añadido a la playlist")
            onClose()
        } else if (error.code === '23505') {
            toast.error("La canción ya está en esta playlist")
        } else {
            toast.error("Error al añadir a la playlist")
        }
        setActionLoading(null)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[425px] rounded-[2rem] overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light" />
                <DialogHeader className="pt-6">
                    <DialogTitle className="text-2xl font-black tracking-tight">Añadir a Playlist</DialogTitle>
                    <DialogDescription className="italic text-muted-foreground">
                        Selecciona una colección para guardar esta pista.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 max-h-[400px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col gap-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-16 w-full bg-white/5 animate-pulse rounded-xl" />
                            ))}
                        </div>
                    ) : playlists.length > 0 ? (
                        playlists.map((playlist) => (
                            <button
                                key={playlist.id}
                                onClick={() => handleAddToPlaylist(playlist.id)}
                                disabled={actionLoading !== null}
                                className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all group text-left border border-transparent hover:border-white/5"
                            >
                                <div className="h-12 w-12 rounded-lg bg-violet-platinum/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                    {playlist.cover_url ? (
                                        <img src={playlist.cover_url} className="h-full w-full object-cover rounded-lg" />
                                    ) : (
                                        <ListMusic className="h-6 w-6 text-violet-platinum" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold truncate">{playlist.title}</p>
                                    <p className="text-xs text-muted-foreground italic">Playlist Personalizada</p>
                                </div>
                                {actionLoading === playlist.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-violet-platinum" />
                                ) : (
                                    <Plus className="h-4 w-4 text-white/20 group-hover:text-violet-platinum transition-colors" />
                                )}
                            </button>
                        ))
                    ) : (
                        <div className="text-center py-10 space-y-4">
                            <p className="text-sm text-muted-foreground italic">No tienes playlists todavía.</p>
                        </div>
                    )}
                </div>
                <DialogFooter className="pb-6">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="w-full h-12 rounded-xl border border-white/5 hover:bg-white/5 font-bold transition-all"
                    >
                        CANCELAR
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { Plus, Music, Loader2, Check, ListMusic, ChevronRight } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface CreatePlaylistModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: (playlist: any) => void
}

// CreatePlaylistModal
export function CreatePlaylistModal({ isOpen, onClose, onSuccess }: CreatePlaylistModalProps) {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handleCreate = async () => {
        if (!title.trim()) return
        setLoading(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: playlist, error } = await (supabase
            .from('playlists')
            .insert({
                user_id: user.id,
                title,
                description,
            } as any)
            .select()
            .single() as any)

        if (!error && playlist) {
            toast.success("Colección materializada")
            onSuccess(playlist)
            onClose()
            setTitle("")
            setDescription("")
        } else {
            toast.error("Error al crear la colección")
        }
        setLoading(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[440px] p-0 overflow-visible outline-none translate-y-0 opacity-100">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-violet-platinum/20 rounded-[40px] blur-2xl opacity-100 transition-all duration-700" />

                    <div className="relative glass-dark border border-white/5 rounded-[32px] overflow-hidden p-10 space-y-10 shadow-3xl">
                        <div className="text-center space-y-2">
                            <DialogTitle className="text-3xl font-black tracking-tight text-white uppercase italic leading-none">
                                Nueva <span className="text-violet-platinum-light">Colección</span>
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.3em]">
                                Define tu propia frecuencia
                            </DialogDescription>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <Label className="text-[9px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/40 ml-2">Título de la Obra</Label>
                                <Input
                                    placeholder="Nombre de la colección..."
                                    className="h-16 bg-white/5 border-white/5 rounded-[24px] px-6 focus:bg-white/10 focus:border-violet-platinum/30 transition-all font-bold text-sm placeholder:text-white/5 shadow-inner"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[9px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/40 ml-2">Concepto (Opcional)</Label>
                                <Input
                                    placeholder="Breve descripción..."
                                    className="h-16 bg-white/5 border-white/5 rounded-[24px] px-6 focus:bg-white/10 focus:border-violet-platinum/30 transition-all font-bold text-sm placeholder:text-white/5 shadow-inner"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                onClick={handleCreate}
                                disabled={loading || !title.trim()}
                                className="h-16 rounded-[24px] bg-white text-black hover:scale-[1.02] active:scale-95 font-black text-xs uppercase tracking-[0.3em] transition-all duration-500 shadow-xl"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "CREAR COLECCIÓN"}
                            </Button>

                            <Button
                                variant="ghost"
                                onClick={onClose}
                                className="h-12 rounded-full text-white/20 hover:text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-[0.4em] transition-all"
                            >
                                DESCARTAR
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

interface AddToPlaylistModalProps {
    isOpen: boolean
    onClose: () => void
    songId: string | null
}

// AddToPlaylistModal
export function AddToPlaylistModal({ isOpen, onClose, songId }: AddToPlaylistModalProps) {
    const [playlists, setPlaylists] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [addingTo, setAddingTo] = useState<string | null>(null)
    const supabase = createClient()

    useEffect(() => {
        const fetchPlaylists = async () => {
            setLoading(true)
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data } = await supabase
                    .from('playlists')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })
                if (data) setPlaylists(data)
            }
            setLoading(false)
        }

        if (isOpen) fetchPlaylists()
    }, [isOpen])

    const handleAddToPlaylist = async (playlistId: string) => {
        setAddingTo(playlistId)
        const { error } = await (supabase
            .from('playlist_songs')
            .insert({
                playlist_id: playlistId,
                song_id: songId
            } as any) as any)

        if (!error) {
            toast.success("Sincronizado con la colección")
            onClose()
        } else {
            if (error.code === '23505') {
                toast.error("Ya existe en esta colección")
            } else {
                toast.error("Error al sincronizar")
            }
        }
        setAddingTo(null)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[440px] p-0 overflow-visible outline-none translate-y-0 opacity-100">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-violet-platinum/20 rounded-[40px] blur-2xl opacity-100 transition-all duration-700" />

                    <div className="relative glass-dark border border-white/5 rounded-[32px] overflow-hidden p-10 space-y-10 shadow-3xl">
                        <div className="text-center space-y-2">
                            <DialogTitle className="text-3xl font-black tracking-tight text-white uppercase italic leading-none">
                                Añadir a <span className="text-violet-platinum-light">Colección</span>
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.3em]">
                                Selecciona el destino de la obra
                            </DialogDescription>
                        </div>

                        <div className="space-y-1 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                            {loading ? (
                                <div className="space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-20 w-full bg-white/5 animate-pulse rounded-[24px]" />
                                    ))}
                                </div>
                            ) : playlists.length > 0 ? (
                                <div className="space-y-2">
                                    {playlists.map((playlist) => (
                                        <button
                                            key={playlist.id}
                                            onClick={() => handleAddToPlaylist(playlist.id)}
                                            disabled={addingTo !== null}
                                            className="w-full flex items-center gap-5 p-4 rounded-[24px] hover:bg-white/5 transition-all duration-500 group/item active:scale-[0.98]"
                                        >
                                            <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover/item:bg-violet-platinum/10 transition-all border border-white/5 group-hover/item:border-violet-platinum/20 overflow-hidden">
                                                {playlist.cover_url ? (
                                                    <img src={playlist.cover_url} className="h-full w-full object-cover transition-transform duration-700 group-hover/item:scale-110" />
                                                ) : (
                                                    <ListMusic className="h-6 w-6 text-white/20 group-hover/item:text-violet-platinum-light transition-colors" />
                                                )}
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="font-bold text-white/80 group-hover/item:text-white transition-colors">{playlist.title}</p>
                                                <p className="text-[10px] text-white/20 uppercase font-black tracking-widest mt-1">Playlist Personal</p>
                                            </div>
                                            {addingTo === playlist.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin text-violet-platinum-light" />
                                            ) : (
                                                <ChevronRight className="h-4 w-4 text-white/10 group-hover/item:translate-x-1 group-hover/item:text-violet-platinum-light transition-all" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-white/5 rounded-[32px] border border-white/5 border-dashed">
                                    <p className="text-xs text-muted-foreground/40 font-bold uppercase tracking-widest">No hay colecciones creadas</p>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-center flex-col items-center pt-2">
                            <Button
                                variant="ghost"
                                onClick={onClose}
                                className="h-12 rounded-full text-white/20 hover:text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-[0.4em] transition-all px-10"
                            >
                                CANCELAR
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

interface EditPlaylistModalProps {
    isOpen: boolean
    onClose: () => void
    playlist: any | null
    onSuccess: (updatedPlaylist: any) => void
}

// EditPlaylistModal
export function EditPlaylistModal({ isOpen, onClose, playlist, onSuccess }: EditPlaylistModalProps) {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        if (playlist) {
            setTitle(playlist.title || "")
            setDescription(playlist.description || "")
        }
    }, [playlist, isOpen])

    const handleUpdate = async () => {
        if (!title.trim() || !playlist) return
        setLoading(true)

        const { data: updatedPlaylist, error } = await (supabase
            .from('playlists') as any)
            .update({
                title,
                description,
            })
            .eq('id', playlist.id)
            .select()
            .single()

        if (!error && updatedPlaylist) {
            toast.success("Colección redefinida")
            onSuccess(updatedPlaylist)
            onClose()
        } else {
            toast.error("Error al actualizar la colección")
        }
        setLoading(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[440px] p-0 overflow-visible outline-none translate-y-0 opacity-100">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-violet-platinum/20 rounded-[40px] blur-2xl opacity-100 transition-all duration-700" />

                    <div className="relative glass-dark border border-white/5 rounded-[32px] overflow-hidden p-10 space-y-10 shadow-3xl">
                        <div className="text-center space-y-2">
                            <DialogTitle className="text-3xl font-black tracking-tight text-white uppercase italic leading-none">
                                Editar <span className="text-violet-platinum-light">Colección</span>
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.3em]">
                                Ajusta la visión de tu obra
                            </DialogDescription>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <Label className="text-[9px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/40 ml-2">Título de la Obra</Label>
                                <Input
                                    placeholder="Nombre de la colección..."
                                    className="h-16 bg-white/5 border-white/5 rounded-[24px] px-6 focus:bg-white/10 focus:border-violet-platinum/30 transition-all font-bold text-sm placeholder:text-white/5 shadow-inner"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[9px] font-black uppercase tracking-[0.4em] text-violet-platinum-light/40 ml-2">Concepto (Opcional)</Label>
                                <Textarea
                                    placeholder="Breve descripción..."
                                    className="min-h-[120px] bg-white/5 border-white/5 rounded-[24px] p-6 focus:bg-white/10 focus:border-violet-platinum/30 transition-all font-bold text-sm placeholder:text-white/5 shadow-inner resize-none"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 pt-2">
                            <Button
                                onClick={handleUpdate}
                                disabled={loading || !title.trim()}
                                className="h-16 rounded-[24px] bg-white text-black hover:scale-[1.02] active:scale-95 font-black text-xs uppercase tracking-[0.3em] transition-all duration-500 shadow-xl"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "ACTUALIZAR COLECCIÓN"}
                            </Button>

                            <Button
                                variant="ghost"
                                onClick={onClose}
                                className="h-12 rounded-full text-white/20 hover:text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-[0.4em] transition-all"
                            >
                                CANCELAR
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

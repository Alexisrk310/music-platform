"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"
import { Loader2, Music as MusicIcon, Upload } from "lucide-react"
import { useRouter } from "next/navigation"

interface Song {
    id: string
    title: string
    cover_url: string | null
    description?: string | null
    credits?: string | null
    genre?: string | null
}

interface SongEditModalProps {
    isOpen: boolean
    onClose: () => void
    song: Song | null
    pendingEdit?: any | null // If there's an existing pending edit
}

export function SongEditModal({ isOpen, onClose, song, pendingEdit }: SongEditModalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        credits: "",
        genre: "",
        cover_url: ""
    })
    const [coverFile, setCoverFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        if (song) {
            // Priority: Pending Edit > Current Song
            const source = pendingEdit ? pendingEdit.payload : song

            setFormData({
                title: source.title || "",
                description: source.description || "",
                credits: source.credits || "",
                genre: source.genre || "",
                cover_url: source.cover_url || ""
            })
            setPreviewUrl(source.cover_url || null)
        }
    }, [song, pendingEdit, isOpen])

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setCoverFile(file)
            const url = URL.createObjectURL(file)
            setPreviewUrl(url)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!song) return

        setIsLoading(true)
        try {
            let finalCoverUrl = formData.cover_url

            if (coverFile) {
                const fileExt = coverFile.name.split('.').pop()
                const fileName = `${song.id}-${Date.now()}.${fileExt}`
                const { error: uploadError, data } = await supabase.storage
                    .from('covers')
                    .upload(fileName, coverFile)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage
                    .from('covers')
                    .getPublicUrl(fileName)

                finalCoverUrl = publicUrl
            }

            const payload = {
                title: formData.title,
                description: formData.description,
                credits: formData.credits,
                genre: formData.genre,
                cover_url: finalCoverUrl
            }

            // Check if there is already a pending edit to update, or create new
            if (pendingEdit) {
                const { error } = await (supabase
                    .from('song_edits') as any)
                    .update({
                        payload,
                        created_at: new Date().toISOString() // refresh timestamp
                    })
                    .eq('id', pendingEdit.id)

                if (error) throw error
            } else {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) throw new Error("No authenticated user")

                const { error } = await (supabase
                    .from('song_edits') as any)
                    .insert({
                        song_id: song.id,
                        artist_id: user.id,
                        payload
                    })

                if (error) throw error
            }

            toast.success("Cambios enviados para revisión", {
                description: "Tus cambios serán visibles una vez aprobados por un administrador."
            })
            onClose()
            router.refresh()
        } catch (error: any) {
            toast.error("Error al guardar cambios", {
                description: error.message
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Editar Canción</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        {pendingEdit ? "Tienes cambios pendientes de aprobación. Puedes actualizarlos aquí." : "Los cambios requieren aprobación de un administrador antes de ser públicos."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                    {/* Cover Upload */}
                    <div className="flex justify-center">
                        <div className="relative group cursor-pointer">
                            <div className="h-40 w-40 rounded-2xl bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden hover:border-violet-platinum/50 transition-all">
                                {previewUrl ? (
                                    <img src={previewUrl} className="h-full w-full object-cover" />
                                ) : (
                                    <MusicIcon className="h-10 w-10 text-white/20" />
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Upload className="h-8 w-8 text-white" />
                                </div>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleCoverChange}
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Título</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="bg-white/5 border-white/10 focus:border-violet-platinum/50"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="genre">Género</Label>
                                <Input
                                    id="genre"
                                    value={formData.genre}
                                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                                    className="bg-white/5 border-white/10 focus:border-violet-platinum/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="credits">Créditos</Label>
                                <Input
                                    id="credits"
                                    value={formData.credits}
                                    onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                                    className="bg-white/5 border-white/10 focus:border-violet-platinum/50"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Descripción</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="bg-white/5 border-white/10 focus:border-violet-platinum/50 min-h-[100px]"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-violet-platinum hover:bg-violet-platinum-light text-white"
                        >
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {pendingEdit ? "Actualizar Solicitud" : "Solicitar Cambios"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

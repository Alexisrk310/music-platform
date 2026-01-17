"use client"

import { useState, useRef } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { Loader2, Camera } from "lucide-react"
import { toast } from "sonner"

interface ProfileEditModalProps {
    isOpen: boolean
    onClose: () => void
    initialData: {
        id: string
        full_name: string | null
        username: string | null
        bio: string | null
        avatar_url: string | null
    }
    onSuccess?: (updatedData: any) => void
}

export function ProfileEditModal({ isOpen, onClose, initialData, onSuccess }: ProfileEditModalProps) {
    const [fullName, setFullName] = useState(initialData.full_name || "")
    const [username, setUsername] = useState(initialData.username || "")
    const [bio, setBio] = useState(initialData.bio || "")
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(initialData.avatar_url)
    const [loading, setLoading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const supabase = createClient()

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setAvatarFile(file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const handleUpdate = async () => {
        setLoading(true)
        let avatarUrl = initialData.avatar_url

        try {
            // Upload Avatar if changed
            if (avatarFile) {
                const fileExt = avatarFile.name.split('.').pop()
                const filePath = `${initialData.id}-${Math.random()}.${fileExt}`

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(filePath, avatarFile)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(filePath)

                avatarUrl = publicUrl
            }

            // Update Profile
            const { data: updatedProfile, error } = await (supabase
                .from('profiles') as any)
                .update({
                    full_name: fullName,
                    username: username,
                    bio: bio,
                    avatar_url: avatarUrl,
                    updated_at: new Date().toISOString()
                })
                .eq('id', initialData.id)
                .select()
                .single()

            if (error) throw error

            toast.success("Perfil actualizado")
            onSuccess?.(updatedProfile)
            onClose()

        } catch (error: any) {
            console.error(error)
            toast.error("Error al actualizar: " + error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[420px] p-0 overflow-visible">
                <div className="glass-dark border border-white/10 rounded-2xl overflow-hidden p-6 space-y-6 shadow-2xl bg-[#0A0A0F]/90 backdrop-blur-xl">
                    <div className="text-center">
                        <DialogTitle className="text-xl font-bold text-white tracking-tight">
                            Editar Perfil
                        </DialogTitle>
                    </div>

                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center gap-3">
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="relative group cursor-pointer"
                        >
                            <div className="h-24 w-24 rounded-full border border-white/10 overflow-hidden relative bg-black/40">
                                <img
                                    src={previewUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
                                    alt="Avatar"
                                    className="h-full w-full object-cover group-hover:opacity-50 transition-all duration-300"
                                />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="h-6 w-6 text-white" />
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground font-medium hover:text-white transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            Cambiar foto
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nombre</Label>
                            <Input
                                placeholder="Nombre completo"
                                className="bg-white/5 border-white/10 rounded-lg h-10 px-3 focus:bg-white/10 transition-colors font-medium text-sm"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Usuario</Label>
                            <Input
                                placeholder="username"
                                className="bg-white/5 border-white/10 rounded-lg h-10 px-3 focus:bg-white/10 transition-colors font-mono text-sm"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Biografía</Label>
                            <Textarea
                                placeholder="Cuéntanos sobre ti..."
                                className="bg-white/5 border-white/10 rounded-lg min-h-[80px] p-3 focus:bg-white/10 transition-colors text-sm resize-none"
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 h-10 rounded-lg text-muted-foreground hover:text-white hover:bg-white/5 transition-colors text-xs font-bold uppercase tracking-wider"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleUpdate}
                            disabled={loading}
                            className="flex-1 h-10 rounded-lg bg-white text-black hover:bg-gray-200 transition-colors text-xs font-bold uppercase tracking-wider"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

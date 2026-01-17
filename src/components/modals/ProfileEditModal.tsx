"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase"
import { Loader2, User, AtSign, AlignLeft } from "lucide-react"
import { toast } from "sonner"

interface ProfileEditModalProps {
    isOpen: boolean
    onClose: () => void
    initialData: {
        id: string
        full_name: string | null
        username: string | null
        bio: string | null
    }
    onSuccess?: () => void
}

export function ProfileEditModal({ isOpen, onClose, initialData, onSuccess }: ProfileEditModalProps) {
    const [fullName, setFullName] = useState(initialData.full_name || "")
    const [username, setUsername] = useState(initialData.username || "")
    const [bio, setBio] = useState(initialData.bio || "")
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handleUpdate = async () => {
        setLoading(true)
        const { error } = await (supabase
            .from('profiles') as any)
            .update({
                full_name: fullName,
                username: username,
                bio: bio,
                updated_at: new Date().toISOString()
            })
            .eq('id', initialData.id)

        if (!error) {
            toast.success("Perfil actualizado")
            onSuccess?.()
            onClose()
        } else {
            toast.error("Error al actualizar el perfil: " + error.message)
        }
        setLoading(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[500px] rounded-[2.5rem] overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light" />
                <DialogHeader className="pt-8">
                    <DialogTitle className="text-3xl font-black tracking-tighter">Editar <span className="text-violet-platinum-light">Identidad</span></DialogTitle>
                    <DialogDescription className="italic text-muted-foreground mt-2">
                        Refina cómo te percibe el universo musical.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-8">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light ml-2 flex items-center gap-2">
                            <User className="h-3 w-3" /> Nombre Completo
                        </Label>
                        <Input
                            placeholder="Tu nombre real o artístico"
                            className="h-14 bg-white/5 border-white/10 rounded-2xl px-6 focus:border-violet-platinum transition-all font-bold"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light ml-2 flex items-center gap-2">
                            <AtSign className="h-3 w-3" /> @Username
                        </Label>
                        <Input
                            placeholder="identificador_unico"
                            className="h-14 bg-white/5 border-white/10 rounded-2xl px-6 focus:border-violet-platinum transition-all font-mono text-sm"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light ml-2 flex items-center gap-2">
                            <AlignLeft className="h-3 w-3" /> Biografía / Manifiesto
                        </Label>
                        <Textarea
                            placeholder="¿Qué frecuencias definen tu gusto?"
                            className="min-h-[120px] bg-white/5 border-white/10 rounded-2xl p-6 focus:border-violet-platinum transition-all italic resize-none"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter className="pb-8 gap-4">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="flex-1 h-14 rounded-2xl border border-white/5 hover:bg-white/5 font-bold transition-all"
                    >
                        DESCARTAR
                    </Button>
                    <Button
                        onClick={handleUpdate}
                        disabled={loading}
                        className="flex-[2] h-14 rounded-2xl bg-violet-platinum hover:bg-violet-platinum-light glow-violet font-black text-lg transition-all"
                    >
                        {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "SINCRONIZAR CAMBIOS"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

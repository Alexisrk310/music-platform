"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertCircle, Loader2 } from "lucide-react"

interface GenericConfirmationModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    title: string
    description: string
    confirmText?: string
    variant?: "default" | "destructive"
    loading?: boolean
}

export function GenericConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = "CONFIRMAR",
    variant = "default",
    loading = false
}: GenericConfirmationModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[400px] rounded-[2.5rem] overflow-hidden p-0">
                <div className={`h-2 w-full ${variant === 'destructive' ? 'bg-red-500' : 'bg-violet-platinum'}`} />
                <div className="p-8 space-y-6">
                    <div className="flex items-center gap-4 text-violet-platinum-light">
                        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${variant === 'destructive' ? 'bg-red-500/10 text-red-500' : 'bg-violet-platinum/10 text-violet-platinum'}`}>
                            <AlertCircle className="h-6 w-6" />
                        </div>
                        <DialogHeader className="text-left p-0">
                            <DialogTitle className="text-2xl font-black tracking-tighter">{title}</DialogTitle>
                        </DialogHeader>
                    </div>

                    <DialogDescription className="text-muted-foreground italic leading-relaxed">
                        {description}
                    </DialogDescription>

                    <DialogFooter className="gap-3 pt-4">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 h-14 rounded-2xl border border-white/5 hover:bg-white/5 font-bold transition-all"
                        >
                            CANCELAR
                        </Button>
                        <Button
                            onClick={onConfirm}
                            disabled={loading}
                            className={`flex-[1.5] h-14 rounded-2xl font-black text-lg transition-all shadow-xl ${variant === 'destructive'
                                    ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
                                    : 'bg-violet-platinum hover:bg-violet-platinum-light glow-violet'
                                }`}
                        >
                            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : confirmText}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    )
}

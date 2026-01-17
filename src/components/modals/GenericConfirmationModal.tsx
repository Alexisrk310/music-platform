"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface GenericConfirmationModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: (note?: string) => void
    title: string
    description: string
    confirmText?: string
    variant?: "default" | "destructive" | "info"
    loading?: boolean
    showNoteInput?: boolean
    notePlaceholder?: string
}

export function GenericConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = "CONFIRMAR",
    variant = "default",
    loading = false,
    showNoteInput = false,
    notePlaceholder = "Añade un mensaje opcional..."
}: GenericConfirmationModalProps) {
    const [note, setNote] = useState("")

    useEffect(() => {
        if (!isOpen) setNote("")
    }, [isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <AnimatePresence>
                {isOpen && (
                    <DialogContent forceMount className="border-none bg-transparent shadow-none sm:max-w-[420px] p-0 overflow-visible outline-none" showCloseButton={false}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                            transition={{ type: "spring", damping: 25, stiffness: 350 }}
                            className="relative"
                        >
                            {/* Decorative Glow */}
                            <div className="absolute -inset-1 bg-gradient-to-tr from-violet-platinum/20 to-transparent blur-2xl opacity-50 rounded-[40px]" />

                            <div className="relative glass-dark border border-white/10 rounded-[40px] overflow-hidden p-10 space-y-8 shadow-4xl">
                                <div className="text-center space-y-4">
                                    <DialogTitle className="text-3xl font-black tracking-tighter text-white uppercase italic leading-none drop-shadow-md">
                                        {title}
                                    </DialogTitle>
                                    <DialogDescription className="text-white/40 text-[11px] font-black tracking-[0.25em] leading-relaxed uppercase">
                                        {description}
                                    </DialogDescription>
                                </div>

                                {showNoteInput && (
                                    <div className="relative group">
                                        <div className="absolute -inset-0.5 bg-white/5 group-focus-within:bg-violet-platinum/20 transition-colors rounded-[24px] blur-xs" />
                                        <div className="relative bg-[#0A0A0F]/80 rounded-[24px] overflow-hidden border border-white/5 group-focus-within:border-violet-platinum/40 transition-all">
                                            <Textarea
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                placeholder={notePlaceholder}
                                                className="bg-transparent border-none rounded-none min-h-[140px] focus:ring-0 transition-all placeholder:text-white/10 text-sm font-medium p-6 resize-none"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col gap-3 pt-2">
                                    <Button
                                        onClick={() => onConfirm(note)}
                                        disabled={loading}
                                        className={cn(
                                            "h-16 rounded-[24px] font-black text-xs uppercase tracking-[0.4em] transition-all duration-500 shadow-2xl active:scale-95 group relative overflow-hidden",
                                            variant === 'destructive'
                                                ? 'bg-red-500/90 hover:bg-red-500 text-white hover:shadow-red-500/20'
                                                : 'bg-gradient-to-r from-violet-platinum to-[#9F94FF] text-white hover:shadow-[0_0_30px_rgba(111,99,246,0.4)] border-none'
                                        )}
                                    >
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                        <span className="relative z-10 flex items-center justify-center gap-3">
                                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : confirmText}
                                        </span>
                                    </Button>

                                    <Button
                                        variant="ghost"
                                        onClick={onClose}
                                        className="h-12 rounded-[20px] text-white/20 hover:text-white/60 hover:bg-white/5 font-black uppercase text-[9px] tracking-[0.5em] transition-all"
                                    >
                                        DESCARTAR
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </DialogContent>
                )}
            </AnimatePresence>
        </Dialog>
    )
}

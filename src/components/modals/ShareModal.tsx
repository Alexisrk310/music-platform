"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Copy, Twitter, Facebook, Link as LinkIcon, Check } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ShareModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    url: string
}

export function ShareModal({ isOpen, onClose, title, url }: ShareModalProps) {
    const [copied, setCopied] = useState(false)

    const copyToClipboard = () => {
        navigator.clipboard.writeText(url)
        setCopied(true)
        toast.success("Enlace copiado")
        setTimeout(() => setCopied(false), 2000)
    }

    const shareOptions = [
        { name: "Twitter", icon: Twitter, color: "hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] hover:border-[#1DA1F2]/20" },
        { name: "Facebook", icon: Facebook, color: "hover:bg-[#4267B2]/10 hover:text-[#4267B2] hover:border-[#4267B2]/20" },
        { name: "Global", icon: LinkIcon, color: "hover:bg-violet-platinum/10 hover:text-violet-platinum-light hover:border-violet-platinum/20" },
    ]

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[440px] p-0 overflow-visible">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-violet-platinum/20 rounded-[40px] blur-2xl transition-all duration-500 group-hover:opacity-30" />

                    <div className="relative glass-dark border border-white/5 rounded-[32px] overflow-hidden p-10 space-y-10 shadow-3xl">
                        <div className="text-center space-y-2">
                            <DialogTitle className="text-2xl font-black tracking-tight text-white uppercase italic leading-tight">
                                Compartir <span className="text-violet-platinum-light">{title}</span>
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.3em]">
                                Difunde la frecuencia
                            </DialogDescription>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {shareOptions.map((option) => (
                                <button
                                    key={option.name}
                                    className={cn(
                                        "flex flex-col items-center justify-center aspect-square rounded-3xl bg-white/5 border border-white/5 transition-all duration-500 group/btn active:scale-95",
                                        option.color
                                    )}
                                >
                                    <option.icon className="h-6 w-6 transition-transform duration-500 group-hover/btn:scale-110" />
                                    <span className="text-[9px] font-black uppercase tracking-widest mt-3 opacity-40 group-hover/btn:opacity-100">{option.name}</span>
                                </button>
                            ))}
                        </div>

                        <div className="space-y-4 pt-2">
                            <div className="relative">
                                <Input
                                    readOnly
                                    value={url}
                                    className="h-16 bg-white/5 border-white/5 rounded-[24px] px-6 font-mono text-[10px] text-muted-foreground/40 focus:border-violet-platinum/30 transition-all pr-24"
                                />
                                <Button
                                    size="sm"
                                    onClick={copyToClipboard}
                                    className="absolute right-2 top-2 bottom-2 bg-white text-black hover:bg-white/90 rounded-[18px] font-black text-[10px] px-5 tracking-widest h-auto"
                                >
                                    {copied ? <Check className="h-4 w-4" /> : "COPIAR"}
                                </Button>
                            </div>
                        </div>

                        <div className="flex justify-center flex-col items-center">
                            <Button
                                variant="ghost"
                                onClick={onClose}
                                className="h-10 rounded-full text-white/20 hover:text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-[0.4em] transition-all px-8"
                            >
                                CERRAR
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

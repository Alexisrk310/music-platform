"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Copy, Twitter, Facebook, Link as LinkIcon, Check } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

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
        toast.success("Enlace copiado al portapapeles")
        setTimeout(() => setCopied(false), 2000)
    }

    const shareOptions = [
        { name: "Twitter", icon: Twitter, color: "hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2]" },
        { name: "Facebook", icon: Facebook, color: "hover:bg-[#4267B2]/10 hover:text-[#4267B2]" },
        { name: "Cualquier link", icon: LinkIcon, color: "hover:bg-violet-platinum/10 hover:text-violet-platinum" },
    ]

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="glass-dark border-white/10 sm:max-w-[425px] rounded-[2.5rem] overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light" />
                <DialogHeader className="pt-8">
                    <DialogTitle className="text-3xl font-black tracking-tighter">Compartir <span className="text-violet-platinum-light italic">{title}</span></DialogTitle>
                    <DialogDescription className="italic text-muted-foreground mt-2">
                        Difunde la frecuencia con tu círculo.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-3 gap-4 py-8">
                    {shareOptions.map((option) => (
                        <button
                            key={option.name}
                            className={`flex flex-col items-center justify-center p-6 rounded-3xl bg-white/5 border border-white/5 transition-all duration-300 group ${option.color}`}
                        >
                            <option.icon className="h-8 w-8 mb-3 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{option.name}</span>
                        </button>
                    ))}
                </div>

                <div className="space-y-3 pb-8">
                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 ml-2">Enlace Directo</Label>
                    <div className="relative group">
                        <Input
                            readOnly
                            value={url}
                            className="h-14 bg-white/5 border-white/10 rounded-2xl pr-32 font-mono text-xs text-muted-foreground focus:border-violet-platinum transition-all"
                        />
                        <Button
                            size="sm"
                            onClick={copyToClipboard}
                            className="absolute right-2 top-2 bottom-2 bg-violet-platinum hover:bg-violet-platinum-light rounded-xl font-bold px-6 h-auto"
                        >
                            {copied ? <Check className="h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                            {copied ? "COPIADO" : "COPIAR"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

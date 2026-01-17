"use client"

import Link from 'next/link'
import { Home, Search, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A11] via-[#13131C] to-[#0A0A11]" />
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-platinum/5 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-platinum-light/5 rounded-full blur-[120px] animate-pulse delay-1000" />

            {/* Content */}
            <div className="relative z-10 max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
                {/* 404 Display */}
                <div className="relative">
                    <h1 className="text-[12rem] lg:text-[16rem] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-violet-platinum via-violet-platinum-light to-transparent opacity-20 select-none">
                        404
                    </h1>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="glass-dark rounded-[3rem] px-8 py-6 border border-white/10">
                            <h2 className="text-4xl lg:text-6xl font-black tracking-tight">
                                Página <span className="text-violet-platinum-light">Perdida</span>
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <p className="text-lg lg:text-xl text-white/60 italic font-medium max-w-md mx-auto border-l-2 border-violet-platinum/30 pl-6 py-2">
                    Esta frecuencia no existe en nuestro espectro sonoro.
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
                    <Button
                        asChild
                        className="bg-violet-platinum hover:bg-violet-platinum-light h-14 px-8 rounded-2xl font-black text-sm uppercase tracking-widest transition-all glow-violet flex items-center gap-3 group"
                    >
                        <Link href="/">
                            <Home className="h-5 w-5 group-hover:scale-110 transition-transform" />
                            Volver al Inicio
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className="h-14 px-8 rounded-2xl font-black text-sm uppercase tracking-widest border-white/10 hover:bg-white/5 hover:border-violet-platinum/30 transition-all flex items-center gap-3 group"
                    >
                        <Link href="/search">
                            <Search className="h-5 w-5 group-hover:scale-110 transition-transform" />
                            Explorar Música
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import { useMusic } from "@/context/MusicContext"
import { useRouter } from "next/navigation"
export interface Song {
    id: string
    title: string
    audio_url: string
    cover_url: string | null
    artist_id: string
    duration: number | null
    profiles: {
        username: string | null
        full_name: string | null
    }
}

interface HeroSectionProps {
    trendingSongs: Song[]
}

export function HeroSection({ trendingSongs }: HeroSectionProps) {
    const { playSong } = useMusic()
    const router = useRouter()

    const handlePlayHero = () => {
        if (trendingSongs && trendingSongs.length > 0) {
            playSong(trendingSongs[0] as any, trendingSongs as any)
        }
    }

    const handleExploreArtist = () => {
        if (trendingSongs && trendingSongs.length > 0 && trendingSongs[0].profiles?.username) {
            router.push(`/profile/${trendingSongs[0].profiles.username}`)
        }
    }

    return (
        <section className="relative h-[500px] w-full rounded-[3rem] overflow-hidden group shadow-2xl">
            <img
                src="https://images.unsplash.com/photo-1614149162883-504ce4d13909?q=90&w=1600&h=800&fit=crop&auto=format"
                alt="Featured Artist"
                loading="eager"
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
            <div className="absolute inset-y-0 left-0 w-1/2 flex flex-col justify-center p-16 space-y-8">
                <div className="space-y-4">
                    <Badge className="bg-violet-platinum/20 text-violet-platinum-light border-none backdrop-blur-md px-4 py-1.5 text-xs font-bold tracking-widest uppercase mb-4">
                        En el Reflector
                    </Badge>
                    <h1 className="text-8xl font-black tracking-tighter leading-[0.9] drop-shadow-2xl text-white">
                        Violet <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-platinum to-blue-400">Platinum</span>
                    </h1>
                    <p className="max-w-md text-xl text-white/70 font-medium italic leading-relaxed">
                        "El sonido no se escucha, se siente. Estamos aquí para redefinir tu conexión con la música digital."
                    </p>
                </div>
                <div className="flex gap-6 pt-4">
                    <Button
                        onClick={handlePlayHero}
                        className="h-14 px-10 rounded-2xl bg-white text-black font-black text-lg hover:scale-105 transition-transform flex items-center gap-3 shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
                    >
                        <Play className="h-6 w-6 fill-current" /> Escuchar Ahora
                    </Button>
                    <Button
                        variant="outline"
                        onClick={handleExploreArtist}
                        className="h-14 px-10 rounded-2xl glass border-white/10 font-bold text-lg hover:bg-white/10 transition-colors text-white"
                    >
                        Explorar Artista
                    </Button>
                </div>
            </div>

            {/* Decorative element */}
            <div className="absolute top-10 right-10 h-32 w-32 border border-white/5 rounded-full blur-3xl bg-violet-platinum/20 animate-pulse" />
        </section>
    )
}

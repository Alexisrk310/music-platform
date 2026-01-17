"use client"

import { Input } from "@/components/ui/input"
import { Search as SearchIcon, Play, Radio, Music, Mic2, Compass } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { createClient } from "@/lib/supabase"

export default function SearchClient({ initialTracks }: { initialTracks: any[] }) {
    const [searchQuery, setSearchQuery] = useState("")
    const [loading, setLoading] = useState(false)
    const [results, setResults] = useState<any[]>([])
    const supabase = createClient()

    useEffect(() => {
        const performSearch = async () => {
            if (searchQuery.trim().length === 0) {
                setResults([])
                setLoading(false)
                return
            }

            setLoading(true)
            const { data, error } = await supabase
                .from('songs')
                .select('*, profiles(username, full_name)')
                .eq('status', 'APPROVED')
                .ilike('title', `%${searchQuery}%`)
                .limit(12)

            if (data) {
                setResults(data)
            } else {
                setResults([])
            }
            setLoading(false)
        }

        const debounceTimer = setTimeout(performSearch, 500)
        return () => clearTimeout(debounceTimer)
    }, [searchQuery])

    const categories = [
        { name: "Electrónica", gradient: "from-blue-600 to-violet-platinum", icon: Radio },
        { name: "Relajación", gradient: "from-emerald-600 to-teal-500", icon: Compass },
        { name: "Rock", gradient: "from-orange-600 to-red-600", icon: Music },
        { name: "Hip Hop", gradient: "from-purple-600 to-pink-600", icon: Mic2 },
        { name: "Podcasts", gradient: "from-indigo-600 to-blue-500", icon: Mic2 },
        { name: "Concentración", gradient: "from-cyan-600 to-blue-600", icon: Compass },
    ]

    return (
        <div className="p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="space-y-4 text-center">
                    <h1 className="text-7xl font-black tracking-tighter drop-shadow-2xl">
                        Explorar <span className="text-violet-platinum-light drop-shadow-[0_0_30px_rgba(111,99,246,0.2)]">Sonido</span>
                    </h1>
                    <div className="flex justify-center">
                        <p className="text-muted-foreground text-xl italic font-medium border-l-2 border-violet-platinum/30 pl-6 py-1">
                            Explora el universo de las frecuencias.
                        </p>
                    </div>
                </div>

                <div className="relative group">
                    <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground group-focus-within:text-violet-platinum-light transition-colors" />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="¿Qué quieres escuchar hoy?"
                        className="h-16 pl-16 pr-6 rounded-2xl bg-white/5 border-white/10 text-xl focus-visible:ring-violet-platinum/50 focus-visible:border-violet-platinum glass-dark transition-all"
                    />
                    <div className="absolute inset-0 rounded-2xl bg-violet-platinum/10 blur-xl -z-10 opacity-0 group-focus-within:opacity-100 transition-opacity" />
                </div>
            </div>

            {searchQuery.length > 0 ? (
                <div className="space-y-6">
                    <h2 className="text-3xl font-bold tracking-tight px-2">Resultados para "{searchQuery}"</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 glass-dark rounded-2xl border border-white/5">
                                    <Skeleton className="h-16 w-16 rounded-xl" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-5 w-3/4" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </div>
                                </div>
                            ))
                        ) : results.length > 0 ? (
                            results.map((track) => (
                                <Link key={track.id} href={`/track/${track.id}`} className="group">
                                    <div className="flex items-center gap-4 p-4 glass-dark rounded-2xl border border-white/5 hover:border-violet-platinum/30 hover:bg-white/5 transition-all cursor-pointer">
                                        <div className="h-16 w-16 rounded-xl overflow-hidden border border-white/10 relative shadow-lg">
                                            {track.cover_url ? (
                                                <img src={track.cover_url} alt="Cover" className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <div className="h-full w-full bg-white/5 flex items-center justify-center">
                                                    <Music className="h-6 w-6 text-white/10" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Play className="h-4 w-4 text-white fill-current" />
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold group-hover:text-violet-platinum-light transition-colors truncate">{track.title}</h4>
                                            <p className="text-xs text-muted-foreground truncate">{track.profiles?.full_name || track.profiles?.username || "Artista"}</p>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <EmptyState
                                icon={SearchIcon}
                                title="Sin resultados"
                                description="No encontramos coincidencias para tu búsqueda."
                                className="col-span-full py-20 opacity-60"
                            />
                        )}
                    </div>
                </div>
            ) : (
                <>
                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold tracking-tight px-2">Descubrir</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {initialTracks.length > 0 ? initialTracks.map((track) => (
                                <Link key={track.id} href={`/track/${track.id}`} className="group">
                                    <div className="flex items-center gap-4 p-4 glass-dark rounded-2xl border border-white/5 hover:border-violet-platinum/30 hover:bg-white/5 transition-all cursor-pointer">
                                        <div className="h-16 w-16 rounded-xl overflow-hidden border border-white/10 relative shadow-lg">
                                            {track.cover_url ? (
                                                <img src={track.cover_url} alt="Cover" className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <div className="h-full w-full bg-white/5 flex items-center justify-center">
                                                    <Music className="h-6 w-6 text-white/10" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Play className="h-4 w-4 text-white fill-current" />
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold group-hover:text-violet-platinum-light transition-colors truncate">{track.title}</h4>
                                            <p className="text-xs text-muted-foreground truncate">{track.profiles?.full_name || track.profiles?.username || "Artista"}</p>
                                        </div>
                                    </div>
                                </Link>
                            )) : (
                                <EmptyState
                                    icon={Music}
                                    title="Galería vacía"
                                    description="No hay pistas disponibles en este momento."
                                    className="col-span-full py-20 opacity-60"
                                />
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold tracking-tight px-2">Explorar Categorías</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                            {categories.map((cat, i) => (
                                <Card key={i} className="group relative overflow-hidden border-none cursor-pointer h-40 hover:scale-[1.02] transition-transform duration-300 shadow-xl">
                                    <CardContent className={`absolute inset-0 p-6 bg-gradient-to-br ${cat.gradient} flex flex-col justify-between`}>
                                        <h3 className="text-xl font-black leading-tight uppercase tracking-tighter">{cat.name}</h3>
                                        <cat.icon className="h-16 w-16 absolute -right-4 -bottom-4 opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

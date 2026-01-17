"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { Users } from "lucide-react"
import { useRouter } from "next/navigation"

interface Master {
    id: string
    username: string | null
    full_name: string | null
    avatar_url: string | null
    role: string
}

export function Maestros({ maestros }: { maestros: Master[] }) {
    const router = useRouter()
    return (
        <div className="lg:col-span-1 space-y-8 lg:space-y-12">
            <h2 className="text-2xl lg:text-4xl font-black tracking-tight px-2 lg:px-4 text-left">Maestros</h2>
            <div className="px-2 lg:px-4 space-y-6 lg:space-y-8 relative overflow-hidden">
                <div className="space-y-6 lg:space-y-8">
                    {maestros && maestros.length > 0 ? (
                        maestros.map((artist, i) => (
                            <div
                                key={artist.id}
                                onClick={() => router.push(`/profile/${artist.username}`)}
                                className="flex items-center gap-4 lg:gap-6 group cursor-pointer transition-all hover:translate-x-1"
                            >
                                <div className="relative h-12 lg:h-16 w-12 lg:w-16 rounded-full p-1 border-2 border-transparent group-hover:border-violet-platinum transition-all duration-500">
                                    <img
                                        src={(artist.avatar_url ?? undefined) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${artist.username}`}
                                        alt={artist.username ?? "Artista"}
                                        className="h-full w-full object-cover rounded-full shadow-xl grayscale group-hover:grayscale-0 transition-all scale-95 group-hover:scale-100"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-violet-platinum/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-black text-base lg:text-lg tracking-tight group-hover:text-violet-platinum-light transition-colors truncate">
                                        {artist.full_name || artist.username}
                                    </h4>
                                    <p className="text-[10px] lg:text-xs text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-2">
                                        <span className="h-1 w-1 rounded-full bg-violet-platinum" /> Maestro
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <Badge variant="outline" className="border-white/5 text-[10px] text-muted-foreground font-mono">RANK {i + 1}</Badge>
                                </div>
                            </div>
                        ))
                    ) : (
                        <EmptyState
                            icon={Users}
                            title="Sin Maestros"
                            description="La élite se está preparando."
                            className="py-12 opacity-40"
                        />
                    )}


                </div>
            </div>
        </div>
    )
}

export function MaestrosSkeleton() {
    return (
        <div className="lg:col-span-1 space-y-12">
            <h2 className="text-4xl font-black tracking-tight px-4 text-right">Maestros</h2>
            <div className="px-4 space-y-8 relative overflow-hidden">
                <div className="space-y-8">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-6">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                            <Skeleton className="h-5 w-12" />
                        </div>
                    ))}
                    <Skeleton className="w-full h-14 rounded-2xl mt-4" />
                </div>
            </div>
        </div>
    )
}

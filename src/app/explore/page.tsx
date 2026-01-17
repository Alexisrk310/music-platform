import { createClientServer } from "@/lib/supabase-server"
import { SongDiscovery } from "@/components/music/SongDiscovery"
import { SongList } from "@/components/music/SongList"
import { Maestros } from "@/components/music/Maestros"
import { ExplorePlaylistCard } from "@/components/music/ExplorePlaylistCard"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Compass, TrendingUp, Clock, Star, Layers } from "lucide-react"

export default async function ExplorePage() {
    const supabase = await createClientServer()

    // 0. Fetch Public Playlists
    const { data: playlists } = await supabase
        .from('playlists')
        .select('*, songs(count)')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(8) as { data: any[] | null }

    // 1. Fetch Trending (Approved, High Plays)
    const { data: trendingSongs } = await supabase
        .from('songs')
        .select('*, profiles(username, full_name)')
        .eq('status', 'APPROVED')
        .order('plays_count', { ascending: false })
        .limit(10) as { data: any[] | null }

    // 2. Fetch New Arrivals (Approved, Recent)
    const { data: recentSongs } = await supabase
        .from('songs')
        .select('*, profiles(username, full_name)')
        .eq('status', 'APPROVED')
        .order('created_at', { ascending: false })
        .limit(20) as { data: any[] | null }

    // 3. Fetch Top Artists (Maestros)
    const { data: maestros } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'ARTIST')
        .limit(10) as { data: any[] | null }

    return (
        <div className="p-10 pb-32 space-y-24 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col gap-6 relative">
                <div className="absolute top-0 left-0 w-64 h-64 bg-violet-platinum/20 blur-[100px] -z-10" />
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-[2rem] bg-gradient-to-br from-violet-platinum to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-platinum/20">
                        <Compass className="h-8 w-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-6xl font-black tracking-tighter text-white/90">Explorar</h1>
                        <p className="text-xl text-muted-foreground font-medium italic tracking-wide">
                            El universo sonoro de Violet.
                        </p>
                    </div>
                </div>
            </div>

            {/* Section 0: Playlists (Colecciones) */}
            <section className="space-y-10">
                <div className="flex items-end justify-between px-2">
                    <div className="flex items-center gap-4">
                        <Layers className="h-6 w-6 text-violet-platinum-light" />
                        <h2 className="text-3xl font-black tracking-tight">Colecciones</h2>
                    </div>
                    <Badge variant="outline" className="text-[10px] tracking-[0.2em] font-black uppercase py-1 px-3 border-white/10 text-muted-foreground">
                        Curadas por la comunidad
                    </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {playlists?.map((playlist: any) => (
                        <ExplorePlaylistCard key={playlist.id} playlist={playlist} />
                    ))}
                    {!playlists?.length && (
                        <div className="col-span-full py-20 text-center text-muted-foreground font-medium italic">
                            No hay colecciones públicas aún.
                        </div>
                    )}
                </div>
            </section>

            <Separator className="bg-white/5" />

            {/* Section 1: Trending */}
            <section className="space-y-10">
                <div className="flex items-center gap-4 px-2">
                    <TrendingUp className="h-6 w-6 text-orange-400" />
                    <h2 className="text-3xl font-black tracking-tight">Tendencias Globales</h2>
                </div>
                <SongDiscovery songs={trendingSongs || []} />
            </section>

            {/* Section 2 & 3: Recent & Maestros */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-20">
                <div className="lg:col-span-2 space-y-10">
                    <div className="flex items-center gap-4 px-2">
                        <Clock className="h-6 w-6 text-emerald-400" />
                        <h2 className="text-3xl font-black tracking-tight">Recién Llegados</h2>
                    </div>
                    <div className="pl-2">
                        <SongList songs={recentSongs || []} />
                    </div>
                </div>

                <div className="space-y-10">
                    <div className="flex items-center gap-4 px-2">
                        <Star className="h-6 w-6 text-yellow-400" />
                        <h2 className="text-3xl font-black tracking-tight">Maestros</h2>
                    </div>
                    <Maestros maestros={maestros || []} />
                </div>
            </div>
        </div>
    )
}

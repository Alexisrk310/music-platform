import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import { createClientServer } from "@/lib/supabase-server"
import { SongDiscovery } from "@/components/music/SongDiscovery"
import { SongList } from "@/components/music/SongList"
import { Maestros } from "@/components/music/Maestros"

export default async function Home() {
  const supabase = await createClientServer()

  // Fetch trending approved songs
  const { data: trendingSongs } = await supabase
    .from('songs')
    .select('*, profiles(username, full_name)')
    .eq('status', 'APPROVED')
    .limit(4)
    .order('plays_count', { ascending: false }) as { data: any[] | null }

  // Fetch recent approved releases
  const { data: recentSongs } = await supabase
    .from('songs')
    .select('*, profiles(username, full_name)')
    .eq('status', 'APPROVED')
    .limit(5)
    .order('created_at', { ascending: false }) as { data: any[] | null }

  // Fetch Top Maestros (Artists)
  const { data: maestros } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'ARTIST')
    .limit(5) as { data: any[] | null }

  return (
    <div className="p-10 pb-32 space-y-20 animate-in fade-in duration-1000">
      {/* Editorial Hero Section */}
      <section className="relative h-[500px] w-full rounded-[3rem] overflow-hidden group shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1614149162883-504ce4d13909?q=80&w=1200&h=600&fit=crop"
          alt="Featured Artist"
          className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-1/2 flex flex-col justify-center p-16 space-y-8">
          <div className="space-y-4">
            <Badge className="bg-violet-platinum/20 text-violet-platinum-light border-none backdrop-blur-md px-4 py-1.5 text-xs font-bold tracking-widest uppercase mb-4">
              En el Reflector
            </Badge>
            <h1 className="text-8xl font-black tracking-tighter leading-[0.9] drop-shadow-2xl">
              Violet <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-platinum to-blue-400">Platinum</span>
            </h1>
            <p className="max-w-md text-xl text-white/70 font-medium italic leading-relaxed">
              "El sonido no se escucha, se siente. Estamos aquí para redefinir tu conexión con la música digital."
            </p>
          </div>
          <div className="flex gap-6 pt-4">
            <Button className="h-14 px-10 rounded-2xl bg-white text-black font-black text-lg hover:scale-105 transition-transform flex items-center gap-3 shadow-[0_10px_30px_rgba(255,255,255,0.2)]">
              <Play className="h-6 w-6 fill-current" /> Escuchar Ahora
            </Button>
            <Button variant="outline" className="h-14 px-10 rounded-2xl glass border-white/10 font-bold text-lg hover:bg-white/10 transition-colors">
              Explorar Artista
            </Button>
          </div>
        </div>

        {/* Decorative element */}
        <div className="absolute top-10 right-10 h-32 w-32 border border-white/5 rounded-full blur-3xl bg-violet-platinum/20 animate-pulse" />
      </section>

      {/* Discover Section - Editorial Grid */}
      <section className="space-y-10">
        <div className="flex items-end justify-between px-4">
          <div className="space-y-1">
            <h2 className="text-4xl font-black tracking-tight">Música que te mueve</h2>
            <p className="text-muted-foreground italic font-medium">Curación exclusiva de la red Violet.</p>
          </div>
          <Button variant="link" className="text-violet-platinum-light font-bold text-lg p-0 hover:no-underline hover:text-white transition-colors">
            Ver colección completa →
          </Button>
        </div>

        <SongDiscovery songs={trendingSongs || []} />
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-20">
        {/* Left Column: Music Feed */}
        <div className="lg:col-span-2 space-y-16 lg:border-r lg:border-white/5 lg:pr-20">
          <div className="space-y-10">
            <h2 className="text-4xl font-black tracking-tight flex items-center gap-4">
              <span className="h-8 w-2 bg-violet-platinum rounded-full" />
              LANZAMIENTOS RECIENTES
            </h2>
            <SongDiscovery songs={trendingSongs || []} />
          </div>

          <div className="space-y-10">
            <h3 className="text-2xl font-black tracking-tight opacity-50 uppercase tracking-widest">DESCUBRIR MÁS</h3>
            <SongList songs={recentSongs || []} />
          </div>
        </div>

        {/* Top Artists Sidebar */}
        <Maestros maestros={maestros || []} />
      </section>
    </div>
  )
}

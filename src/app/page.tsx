import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import { createClientServer } from "@/lib/supabase-server"
import { SongDiscovery } from "@/components/music/SongDiscovery"
import { HeroSection } from "@/components/music/HeroSection"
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
    <div className="p-4 lg:p-10 pb-32 lg:pb-32 pb-40 space-y-12 lg:space-y-20 animate-in fade-in duration-1000">
      <HeroSection trendingSongs={trendingSongs || []} />

      {/* Discover Section - Editorial Grid */}
      <section className="space-y-6 lg:space-y-10">
        <div className="flex items-end justify-between px-2 lg:px-4">
          <div className="space-y-1">
            <h2 className="text-2xl lg:text-4xl font-black tracking-tight">Música que te mueve</h2>
            <p className="text-sm lg:text-base text-muted-foreground italic font-medium">Curación exclusiva de la red Violet.</p>
          </div>
          <Button variant="link" className="hidden lg:flex text-violet-platinum-light font-bold text-lg p-0 hover:no-underline hover:text-white transition-colors" asChild>
            <Link href="/explore">Ver colección completa →</Link>
          </Button>
        </div>

        <SongDiscovery songs={trendingSongs || []} />
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-20">
        {/* Left Column: Music Feed */}
        <div className="lg:col-span-2 space-y-12 lg:space-y-16 lg:border-r lg:border-white/5 lg:pr-20">
          <div className="space-y-6 lg:space-y-10">
            <h2 className="text-2xl lg:text-4xl font-black tracking-tight flex items-center gap-3 lg:gap-4">
              <span className="h-6 lg:h-8 w-1.5 lg:w-2 bg-violet-platinum rounded-full" />
              LANZAMIENTOS RECIENTES
            </h2>
            <SongDiscovery songs={trendingSongs || []} />
          </div>

          <div className="space-y-6 lg:space-y-10">
            <h3 className="text-xl lg:text-2xl font-black tracking-tight opacity-50 uppercase tracking-widest">DESCUBRIR MÁS</h3>
            <SongList songs={recentSongs || []} />
          </div>
        </div>

        {/* Top Artists Sidebar */}
        <Maestros maestros={maestros || []} />
      </section>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Plus, Clock, Music, Disc, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { createClient } from "@/lib/supabase"
import { Skeleton } from "@/components/ui/skeleton"
import { CreatePlaylistModal } from "@/components/modals/PlaylistModals"
import { GenericConfirmationModal } from "@/components/modals/GenericConfirmationModal"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useMusic } from "@/context/MusicContext"

import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function LibraryPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(true)
    const [likedSongsCount, setLikedSongsCount] = useState(0)
    const [albums, setAlbums] = useState<any[]>([])
    const [playlists, setPlaylists] = useState<any[]>([])
    const [followedArtists, setFollowedArtists] = useState<any[]>([])
    const [user, setUser] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const { playSong } = useMusic()
    const supabase = createClient()

    const fetchLibraryData = async () => {
        setIsLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)

        if (user) {
            // Fetch Liked Songs Count
            const { count: likeCount } = await supabase
                .from('likes')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id)

            setLikedSongsCount(likeCount || 0)

            // Fetch Albums
            const { data: albumsData } = await supabase
                .from('albums')
                .select('*')
                .eq('artist_id', user.id)

            setAlbums(albumsData || [])

            // Fetch Playlists
            const { data: playlistsData } = await supabase
                .from('playlists')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            setPlaylists(playlistsData || [])

            // Fetch Followed Artists
            const { data: followsData } = await (supabase
                .from('follows')
                .select('followed_id, followed_profile:profiles!follows_followed_id_fkey(*)')
                .eq('follower_id', user.id) as any)

            if (followsData) {
                setFollowedArtists(followsData.map((f: any) => f.followed_profile).filter(Boolean))
            }
        }

        setIsLoading(false)
    }

    useEffect(() => {
        fetchLibraryData()
    }, [])

    const handleOnSuccess = (newPlaylist: any) => {
        setPlaylists([newPlaylist, ...playlists])
    }

    const handleDeletePlaylist = async () => {
        if (!playlistToDelete) return
        setIsDeleting(true)

        const { error } = await supabase
            .from('playlists')
            .delete()
            .eq('id', playlistToDelete)

        if (!error) {
            setPlaylists(playlists.filter(p => p.id !== playlistToDelete))
            toast.success("Playlist eliminada")
            setIsDeleteModalOpen(false)
        } else {
            toast.error("Error al eliminar la playlist")
        }

        setIsDeleting(false)
        setPlaylistToDelete(null)
    }

    if (isLoading) return <LibraryLoadingPlaceholder />

    return (
        <div className="p-4 lg:p-10 space-y-10 lg:space-y-16 animate-in fade-in duration-1000">
            {/* Minimalist Centered Header */}
            <div className="flex flex-col items-center text-center space-y-3 lg:space-y-4">
                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-black tracking-tighter">
                    Tu <span className="text-violet-platinum-light drop-shadow-[0_0_20px_rgba(111,99,246,0.3)]">Biblioteca</span>
                </h1>
                <p className="text-white/40 italic font-medium border-l-2 border-violet-platinum/30 pl-4 lg:pl-6 py-1 text-sm lg:text-base">
                    Todo lo que amas en un lugar.
                </p>
            </div>

            <Tabs defaultValue="playlists" className="space-y-8 lg:space-y-12">
                <div className="flex flex-col lg:flex-row justify-center items-stretch lg:items-center gap-4 lg:gap-8">
                    <TabsList className="bg-[#0A0A10] border border-white/5 h-12 p-0 rounded-none w-full max-w-2xl overflow-hidden flex divide-x divide-white/5">
                        <TabsTrigger
                            value="playlists"
                            className="flex-1 rounded-none h-full font-black text-xs lg:text-sm uppercase tracking-[0.2em] data-[state=active]:bg-white/5 data-[state=active]:text-white text-white/40 transition-all"
                        >
                            Playlists
                        </TabsTrigger>
                        <TabsTrigger
                            value="albums"
                            className="flex-1 rounded-none h-full font-black text-xs lg:text-sm uppercase tracking-[0.2em] data-[state=active]:bg-white/5 data-[state=active]:text-white text-white/40 transition-all"
                        >
                            Álbumes
                        </TabsTrigger>
                        <TabsTrigger
                            value="artists"
                            className="flex-1 rounded-none h-full font-black text-xs lg:text-sm uppercase tracking-[0.2em] data-[state=active]:bg-white/5 data-[state=active]:text-white text-white/40 transition-all"
                        >
                            Artistas
                        </TabsTrigger>
                    </TabsList>

                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-violet-platinum hover:bg-violet-platinum-light h-12 px-6 rounded-none font-black text-xs lg:text-sm uppercase tracking-widest transition-all glow-violet flex items-center gap-2 justify-center"
                    >
                        <Plus className="h-4 w-4" />
                        Nueva Playlist
                    </Button>
                </div>

                <TabsContent value="playlists" className="space-y-8 lg:space-y-12 outline-none">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-10">
                        {/* Immersive Liked Songs Spotlight */}
                        <Card
                            onClick={() => {
                                router.push('/library/liked')
                            }}
                            className="group relative overflow-hidden border-none cursor-pointer h-[400px] bg-gradient-to-br from-[#1A1A2E] via-[#16213E] to-[#0F3460] hover:shadow-2xl transition-all duration-700 rounded-[3rem] shadow-2xl overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=1200&h=800&fit=crop')] opacity-20 mix-blend-overlay grayscale group-hover:scale-110 transition-transform duration-1000" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A11] via-[#0A0A11]/40 to-transparent" />

                            <CardContent className="p-10 h-full flex flex-col justify-between relative z-10">
                                <div className="h-16 w-16 rounded-[1.5rem] bg-violet-platinum/20 flex items-center justify-center backdrop-blur-xl border border-white/10 group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 shadow-xl">
                                    <Clock className="h-7 w-7 text-violet-platinum-light" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-4xl font-black text-white leading-none tracking-tighter">Me gusta</h3>
                                    <p className="text-lg text-violet-platinum-light/60 font-black italic tracking-tight">{likedSongsCount} Pistas</p>
                                </div>
                            </CardContent>

                            <div className="absolute bottom-10 right-10 h-16 w-16 rounded-full bg-violet-platinum flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-5 group-hover:translate-y-0 transition-all duration-500 shadow-[0_0_30px_rgba(111,99,246,0.5)] glow-violet">
                                <Play className="h-8 w-8 text-white fill-current translate-x-1" />
                            </div>
                        </Card>

                        {/* User Playlists */}
                        {playlists.map((playlist) => (
                            <div
                                key={playlist.id}
                                onClick={() => {
                                    router.push(`/library/playlist/${playlist.id}`)
                                }}
                                className="group relative glass-dark rounded-[3rem] p-8 space-y-8 hover:bg-white/5 transition-all duration-500 cursor-pointer border border-white/5 hover:border-violet-platinum/30 shadow-2xl flex flex-col h-[400px] overflow-hidden"
                            >
                                <div className="aspect-square rounded-[2rem] bg-gradient-to-br from-violet-600 to-indigo-600 opacity-80 flex items-center justify-center shadow-lg group-hover:scale-[1.02] transition-transform duration-500 overflow-hidden relative">
                                    {playlist.cover_url ? (
                                        <img src={playlist.cover_url} className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    ) : (
                                        <Music className="h-16 w-16 text-white/50 group-hover:scale-110 transition-transform duration-700" />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[4px]">
                                        <div className="h-16 w-16 rounded-full bg-violet-platinum flex items-center justify-center scale-75 group-hover:scale-100 transition-all duration-300 glow-violet shadow-2xl">
                                            <Play className="h-8 w-8 text-white fill-current translate-x-1" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 flex-1 pt-2">
                                    <div className="flex justify-between items-start gap-4">
                                        <h3 className="text-2xl font-black truncate tracking-tighter group-hover:text-violet-platinum-light transition-colors">{playlist.title}</h3>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 rounded-xl opacity-0 group-hover:opacity-100 hover:bg-red-500/20 text-red-500 transition-all bg-white/5"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setPlaylistToDelete(playlist.id)
                                                    setIsDeleteModalOpen(true)
                                                }}
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-white/30 font-black italic tracking-[0.2em] uppercase">Colección Personal</p>
                                </div>
                            </div>
                        ))}

                        {playlists.length === 0 && (
                            <div className="col-span-full py-20 opacity-40 italic font-medium text-center border-4 border-dashed border-white/5 rounded-[4rem]">
                                <Plus className="h-12 w-12 mx-auto mb-4 text-white/20" />
                                No has materializado ninguna colección aún.
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="albums" className="space-y-10 outline-none">
                    {albums.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10">
                            {albums.map((album, i) => (
                                <div
                                    key={i}
                                    onClick={() => router.push(`/library/album/${album.id}`)}
                                    className="group glass-dark rounded-[3rem] p-8 space-y-8 hover:bg-white/5 transition-all duration-500 cursor-pointer border border-white/5 hover:border-violet-platinum/30 shadow-2xl overflow-hidden"
                                >
                                    <div className="aspect-square rounded-[2rem] overflow-hidden relative shadow-2xl">
                                        {album.cover_url ? (
                                            <img src={album.cover_url} alt={album.title} className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        ) : (
                                            <div className="absolute inset-0 bg-gradient-to-br from-violet-platinum/20 to-indigo-900/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                                                <Disc className="h-24 w-24 text-white/30" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[6px]">
                                            <div className="h-20 w-20 rounded-full bg-violet-platinum flex items-center justify-center scale-75 group-hover:scale-100 transition-all duration-300 glow-violet shadow-2xl">
                                                <Play className="h-10 w-10 text-white fill-current translate-x-1" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2 px-2">
                                        <h3 className="text-2xl font-black truncate tracking-tighter">{album.title}</h3>
                                        <p className="text-sm text-white/40 font-black italic tracking-widest uppercase">Tu Álbum</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            icon={Disc}
                            title="Sin álbumes"
                            description="Tus colecciones aparecerán aquí."
                            className="py-20 opacity-60"
                        />
                    )}
                </TabsContent>

                <TabsContent value="artists" className="outline-none">
                    {followedArtists.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-10">
                            {followedArtists.map((artist) => (
                                <div
                                    key={artist.id}
                                    onClick={() => router.push(`/profile/${artist.username}`)}
                                    className="group flex flex-col items-center gap-6 p-8 rounded-[3rem] glass-dark hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5"
                                >
                                    <div className="relative h-40 w-40">
                                        <Avatar className="h-full w-full border-4 border-white/5 group-hover:border-violet-platinum transition-colors shadow-2xl">
                                            <AvatarImage src={artist.avatar_url || ""} />
                                            <AvatarFallback className="bg-violet-platinum text-4xl font-black">
                                                {artist.username?.[0].toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-violet-platinum flex items-center justify-center border-4 border-[#0A0A10] group-hover:scale-110 transition-transform">
                                            <Plus className="h-4 w-4 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-center space-y-1">
                                        <p className="text-xl font-black truncate tracking-tight group-hover:text-violet-platinum-light transition-colors">{artist.full_name || artist.username}</p>
                                        <p className="text-[10px] text-white/20 font-black italic tracking-[0.2em] uppercase">{artist.role === 'ARTIST' ? 'Maestro' : 'Explorador'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            icon={Plus}
                            title="Sin seguidos"
                            description="Sigue a tus maestros favoritos."
                            className="py-20 opacity-60"
                        />
                    )}
                </TabsContent>
            </Tabs>

            <CreatePlaylistModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleOnSuccess}
            />

            <GenericConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeletePlaylist}
                title="¿Eliminar Playlist?"
                description="Esta acción es irreversible y tu colección se perderá en el vacío."
                confirmText="ELIMINAR"
                variant="destructive"
                loading={isDeleting}
            />
        </div>
    )
}

function LibraryLoadingPlaceholder() {
    return (
        <div className="p-10 space-y-16 animate-pulse">
            <div className="flex flex-col items-center text-center space-y-4">
                <Skeleton className="h-12 w-64 rounded-xl" />
                <Skeleton className="h-6 w-48 rounded-lg" />
            </div>
            <div className="space-y-12">
                <div className="flex justify-center">
                    <Skeleton className="h-12 w-full max-w-2xl rounded-none" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <Skeleton className="md:col-span-12 lg:col-span-5 h-[500px] rounded-[3rem]" />
                    <div className="md:col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 self-center">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-[240px] rounded-[2.5rem]" />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

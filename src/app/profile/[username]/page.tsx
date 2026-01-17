"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Users, Music, Heart, Share2, MoreHorizontal, Disc, Settings } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useParams } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { toast } from "sonner"
import { useMusic } from "@/context/MusicContext"
import { cn } from "@/lib/utils"
// Modals
import { ProfileEditModal } from "@/components/modals/ProfileEditModal"
import { FollowListModal } from "@/components/modals/FollowListModal"

interface Profile {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    bio: string | null
    role: 'USER' | 'ARTIST' | 'ADMIN'
    updated_at: string
}

export default function ProfilePage() {
    const params = useParams()
    const username = params.username as string
    const [isLoading, setIsLoading] = useState(true)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [songs, setSongs] = useState<any[]>([])
    const [albums, setAlbums] = useState<any[]>([])

    // Follows & Social
    const [isFollowing, setIsFollowing] = useState(false)
    const [followerCount, setFollowerCount] = useState(0)
    const [followingCount, setFollowingCount] = useState(0)
    const [isFollowLoading, setIsFollowLoading] = useState(false)

    // Identity & Modals
    const [isOwnProfile, setIsOwnProfile] = useState(false)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [showEditModal, setShowEditModal] = useState(false)
    const [showFollowModal, setShowFollowModal] = useState<'followers' | 'following' | null>(null)


    const { playSong, toggleLike, isLiked } = useMusic()
    const supabase = createClient()

    useEffect(() => {
        const fetchProfileData = async () => {
            if (!username) return
            setIsLoading(true)

            // Fetch Profile
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('username', username)
                .single()

            if (profileData) {
                const typedProfile = profileData as Profile
                setProfile(typedProfile)

                // Fetch Songs
                const { data: songsData } = await supabase
                    .from('songs')
                    .select('*, albums(title)')
                    .eq('artist_id', typedProfile.id)
                    .eq('status', 'APPROVED')
                    .order('plays_count', { ascending: false })

                setSongs(songsData || [])

                // Fetch Albums
                const { data: albumsData } = await supabase
                    .from('albums')
                    .select('*')
                    .eq('artist_id', typedProfile.id)

                setAlbums(albumsData || [])

                // Fetch Follower Count
                const { count: followerC } = await supabase
                    .from('follows')
                    .select('*', { count: 'exact', head: true })
                    .eq('followed_id', typedProfile.id)
                setFollowerCount(followerC || 0)

                // Fetch Following Count
                const { count: followingC } = await supabase
                    .from('follows')
                    .select('*', { count: 'exact', head: true })
                    .eq('follower_id', typedProfile.id)
                setFollowingCount(followingC || 0)

                // Check Session & Follow Status
                const { data: { session } } = await supabase.auth.getSession()
                if (session?.user) {
                    const { data: followData } = await supabase
                        .from('follows')
                        .select('id')
                        .eq('follower_id', session.user.id)
                        .eq('followed_id', typedProfile.id)
                        .maybeSingle()

                    setIsFollowing(!!followData)
                    setIsOwnProfile(session.user.id === typedProfile.id)
                    setCurrentUserId(session.user.id)
                }
            }

            setIsLoading(false)
        }

        fetchProfileData()
    }, [username])

    const handleFollow = async () => {
        if (isOwnProfile) {
            setShowEditModal(true)
            return
        }

        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.user || !profile) {
            toast.error("Debes iniciar sesión para seguir artistas")
            return
        }

        setIsFollowLoading(true)
        if (isFollowing) {
            const { error } = await supabase
                .from('follows')
                .delete()
                .eq('follower_id', session.user.id)
                .eq('followed_id', profile.id)

            if (!error) {
                setIsFollowing(false)
                setFollowerCount(prev => prev - 1)
                toast.success(`Dejaste de seguir a ${profile.full_name || profile.username}`)
            }
        } else {
            const { error } = await supabase
                .from('follows')
                .insert({
                    follower_id: session.user.id,
                    followed_id: profile.id
                } as any)

            if (!error) {
                setIsFollowing(true)
                setFollowerCount(prev => prev + 1)
                toast.success(`Ahora sigues a ${profile.full_name || profile.username}`)
            } else {
                toast.error("Error al seguir al artista")
            }
        }
        setIsFollowLoading(false)
    }

    if (isLoading) return <ProfileLoadingPlaceholder />
    if (!profile) return <div className="p-20 text-center text-white/40 font-bold italic">Artista no encontrado</div>

    return (
        <div className="flex flex-col animate-in fade-in duration-700 pb-24 lg:pb-20">
            {/* Profile Header / Banner */}
            <div className="relative h-[300px] lg:h-[450px] w-full">
                <div className="absolute inset-0 z-0">
                    <img
                        src={profile.avatar_url || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=90&w=1600&h=600&fit=crop&auto=format"}
                        alt="Banner"
                        className="h-full w-full object-cover opacity-20 blur-3xl"
                        loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
                </div>

                <div className="absolute bottom-0 left-0 w-full p-4 lg:p-12 flex flex-col lg:flex-row items-start lg:items-end gap-4 lg:gap-10 z-10">
                    <div className="relative group/avatar mx-auto lg:mx-0">
                        <Avatar className="h-32 w-32 lg:h-56 lg:w-56 border-4 lg:border-8 border-[#0A0A11] shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-[#1A1A1E]">
                            <AvatarImage src={profile.avatar_url || ""} className="object-cover" />
                            <AvatarFallback className="bg-violet-platinum text-3xl lg:text-6xl font-black">{profile.username?.[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                        {isOwnProfile && (
                            <div
                                onClick={() => setShowEditModal(true)}
                                className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center cursor-pointer border-4 lg:border-8 border-transparent"
                            >
                                <Settings className="h-6 lg:h-10 w-6 lg:w-10 text-white" />
                            </div>
                        )}
                    </div>

                    <div className="flex-1 pb-2 lg:pb-4 space-y-4 lg:space-y-6 text-center lg:text-left w-full">
                        <div className="space-y-2">
                            <div className="flex flex-col lg:flex-row items-center lg:items-center gap-2 lg:gap-4">
                                <h1 className="text-3xl lg:text-7xl font-black tracking-tighter drop-shadow-2xl">{profile.full_name || profile.username}</h1>
                                {profile.role === 'ARTIST' && <Badge className="bg-violet-platinum/20 text-violet-platinum-light py-1 px-3 lg:px-4 border-none text-[10px] lg:text-xs font-bold uppercase tracking-widest">Maestro Verificado</Badge>}
                            </div>
                            <p className="text-white/40 font-medium italic text-sm lg:text-xl">@{profile.username}</p>
                        </div>

                        <div className="flex items-center justify-center lg:justify-start gap-6 lg:gap-10 flex-wrap">
                            <div
                                onClick={() => setShowFollowModal('followers')}
                                className="flex items-center gap-2 lg:gap-3 group cursor-pointer"
                            >
                                <Users className="h-4 lg:h-6 w-4 lg:w-6 text-violet-platinum-light group-hover:scale-110 transition-transform" />
                                <span className="text-base lg:text-xl font-bold">{followerCount} <span className="text-white/40 text-xs lg:text-sm font-normal italic ml-1 uppercase tracking-widest">Seguidores</span></span>
                            </div>
                            <div
                                onClick={() => setShowFollowModal('following')}
                                className="flex items-center gap-2 lg:gap-3 group cursor-pointer"
                            >
                                <Users className="h-4 lg:h-6 w-4 lg:w-6 text-violet-platinum-light group-hover:scale-110 transition-transform" />
                                <span className="text-base lg:text-xl font-bold">{followingCount} <span className="text-white/40 text-xs lg:text-sm font-normal italic ml-1 uppercase tracking-widest">Siguiendo</span></span>
                            </div>
                            <div className="flex items-center gap-2 lg:gap-3 group">
                                <Music className="h-4 lg:h-6 w-4 lg:w-6 text-violet-platinum-light group-hover:scale-110 transition-transform" />
                                <span className="text-base lg:text-xl font-bold">{songs.length} <span className="text-white/40 text-xs lg:text-sm font-normal italic ml-1 uppercase tracking-widest">Pistas</span></span>
                            </div>
                        </div>

                        <div className="flex items-center justify-center lg:justify-start gap-3 lg:gap-4 pt-2 lg:pt-4">
                            <Button
                                onClick={handleFollow}
                                disabled={isFollowLoading}
                                className={cn(
                                    "px-6 lg:px-10 h-12 lg:h-14 rounded-2xl font-black text-sm lg:text-lg shadow-2xl transition-all hover:scale-105 active:scale-95",
                                    isFollowing && !isOwnProfile
                                        ? "bg-white/5 text-white hover:bg-white/10 border border-white/5"
                                        : "bg-violet-platinum hover:bg-violet-platinum-light glow-violet"
                                )}
                            >
                                {isOwnProfile ? "Editar Perfil" : isFollowing ? "Siguiendo" : "Seguir"}
                            </Button>
                            <Button variant="outline" className="h-12 lg:h-14 w-12 lg:w-14 rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 transition-all">
                                <Share2 className="h-5 lg:h-6 w-5 lg:w-6" />
                            </Button>
                            <Button variant="outline" className="h-12 lg:h-14 w-12 lg:w-14 rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 transition-all hidden lg:flex">
                                <MoreHorizontal className="h-6 w-6" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Content */}
            <div className="px-4 lg:px-10 py-6 lg:py-10">
                <Tabs defaultValue="popular" className="space-y-8 lg:space-y-12">
                    <TabsList className="bg-transparent border-b border-white/5 w-full justify-start h-12 lg:h-14 rounded-none gap-6 lg:gap-12 overflow-x-auto no-scrollbar">
                        <TabsTrigger value="popular" className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-platinum data-[state=active]:bg-transparent px-0 font-black text-xs lg:text-sm uppercase tracking-[0.2em] transition-all whitespace-nowrap">Popular</TabsTrigger>
                        <TabsTrigger value="releases" className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-platinum data-[state=active]:bg-transparent px-0 font-black text-xs lg:text-sm uppercase tracking-[0.2em] transition-all whitespace-nowrap">Discografía</TabsTrigger>
                        <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-platinum data-[state=active]:bg-transparent px-0 font-black text-xs lg:text-sm uppercase tracking-[0.2em] transition-all whitespace-nowrap">Esencia</TabsTrigger>
                    </TabsList>

                    <TabsContent value="popular" className="space-y-10 outline-none">
                        <div className="space-y-2">
                            {songs.length > 0 ? (
                                songs.map((track, i) => (
                                    <div key={track.id} className="group flex items-center gap-3 lg:gap-6 p-3 lg:p-4 rounded-2xl lg:rounded-[2rem] hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5">
                                        <span className="w-6 lg:w-8 font-mono text-white/30 group-hover:text-violet-platinum-light transition-colors text-sm lg:text-lg shrink-0">{i + 1}</span>
                                        <div className="h-12 lg:h-14 w-12 lg:w-14 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 overflow-hidden shadow-xl shrink-0">
                                            {track.cover_url ? (
                                                <img src={track.cover_url} className="h-full w-full object-cover" loading="lazy" />
                                            ) : (
                                                <div className="h-full w-full bg-gradient-to-br from-violet-platinum/20 to-indigo-900/40 flex items-center justify-center">
                                                    <Music className="h-5 lg:h-7 w-5 lg:w-7 text-white/20 group-hover:text-violet-platinum-light transition-colors" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-base lg:text-xl font-black group-hover:text-violet-platinum-light transition-colors tracking-tight truncate">{track.title}</p>
                                            <p className="text-xs lg:text-sm text-white/40 font-bold italic tracking-wide uppercase truncate">{track.plays_count.toLocaleString()} Reproducciones</p>
                                        </div>
                                        <div className="flex items-center gap-3 lg:gap-8 pr-2 lg:pr-4">
                                            <Heart
                                                className={cn(
                                                    "h-4 lg:h-5 w-4 lg:w-5 transition-colors shrink-0 cursor-pointer",
                                                    isLiked(track.id) ? "text-red-500 fill-current" : "text-white/20 hover:text-red-400"
                                                )}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    toggleLike(track.id)
                                                }}
                                            />
                                            <span className="hidden lg:inline text-sm font-mono text-white/40 group-hover:text-white transition-colors">{Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}</span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => playSong(track, songs)}
                                                className="h-10 lg:h-12 w-10 lg:w-12 opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 bg-violet-platinum/20 rounded-full shrink-0"
                                            >
                                                <Play className="h-5 lg:h-6 w-5 lg:w-6 text-violet-platinum-light fill-current" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <EmptyState
                                    icon={Music}
                                    title="Sin canciones aún"
                                    description="Este artista aún no ha liberado su sonido."
                                    className="py-20"
                                />
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="releases" className="outline-none">
                        {albums.length > 0 ? (
                            <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-10">
                                {albums.map(album => (
                                    <div key={album.id} className="group cursor-pointer space-y-4">
                                        <div className="aspect-square rounded-[2.5rem] bg-white/5 border border-white/10 overflow-hidden relative shadow-2xl">
                                            {album.cover_url ? (
                                                <img src={album.cover_url} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                            ) : (
                                                <div className="absolute inset-0 bg-gradient-to-br from-[#1A1A2E] to-[#0F3460] opacity-60 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <Disc className="h-24 w-24 text-white/10 group-hover:text-violet-platinum/20 transition-all" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                                <div className="h-16 w-16 rounded-full bg-violet-platinum flex items-center justify-center scale-75 group-hover:scale-100 transition-all duration-300 glow-violet shadow-2xl">
                                                    <Play className="h-8 w-8 fill-white translate-x-1" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="px-2">
                                            <h4 className="text-xl font-black truncate group-hover:text-violet-platinum-light transition-colors">{album.title}</h4>
                                            <p className="text-sm text-white/40 font-bold italic tracking-wider uppercase">Álbum • {new Date(album.created_at).getFullYear()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={Disc}
                                title="Sin álbumes"
                                description="Próximamente nuevas colecciones."
                                className="py-20"
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="about" className="outline-none max-w-3xl">
                        <div className="glass-dark rounded-[3rem] p-12 border border-white/5 space-y-10 shadow-[0_0_100px_rgba(0,0,0,0.3)]">
                            <div className="space-y-6">
                                <h3 className="text-3xl font-black italic tracking-tight">Esencia Creativa</h3>
                                <p className="text-xl text-white/70 leading-relaxed italic border-l-4 border-violet-platinum pl-8 font-medium">
                                    {profile.bio || "Este artista prefiere que su música hable por él. Un viaje sonoro sin fronteras, explorando los límites del sonido digital."}
                                </p>
                            </div>
                            <div className="pt-10 border-t border-white/5 grid grid-cols-2 gap-12">
                                <div>
                                    <h4 className="text-xs font-black uppercase text-white/30 tracking-[0.3em] mb-3">Sintonía desde</h4>
                                    <p className="text-2xl font-black text-violet-platinum-light">
                                        {new Date(profile.updated_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                                <div>
                                    <h4 className="text-xs font-black uppercase text-white/30 tracking-[0.3em] mb-3">Identidad</h4>
                                    <p className="text-2xl font-black text-violet-platinum-light capitalize">{profile.role === 'ARTIST' ? 'Maestro' : 'Explorador'}</p>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Modals */}
            {profile && (
                <>
                    <ProfileEditModal
                        isOpen={showEditModal}
                        onClose={() => setShowEditModal(false)}
                        initialData={profile}
                        onSuccess={(updatedProfile) => {
                            if (updatedProfile) {
                                setProfile(prev => prev ? { ...prev, ...updatedProfile } : updatedProfile)
                            }
                        }}
                    />
                    <FollowListModal
                        isOpen={!!showFollowModal}
                        onClose={() => setShowFollowModal(null)}
                        userId={profile.id}
                        initialTab={showFollowModal || 'followers'}
                    />
                </>
            )}
        </div>
    )
}

function ProfileLoadingPlaceholder() {
    return (
        <div className="flex flex-col animate-pulse pb-20">
            <div className="h-[450px] w-full bg-white/5" />
            <div className="px-10 py-10 space-y-12">
                <div className="flex items-center gap-12 border-b border-white/5 pb-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-6 w-32" />
                </div>
                <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map(i => (
                        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                    ))}
                </div>
            </div>
        </div>
    )
}

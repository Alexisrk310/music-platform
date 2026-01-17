"use client"

import { useEffect, useRef, useState } from "react"
import WaveSurfer from "wavesurfer.js"
import { Play, Pause, Heart, MessageCircle, Share2, MoreHorizontal, Send, ShieldAlert, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useMusic } from "@/context/MusicContext"
import { createClient } from "@/lib/supabase"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { ShareModal } from "@/components/modals/ShareModal"
import { SongActionDropdown } from "@/components/music/SongActionDropdown"

export default function SongClientPage({ song, isPubliclyVisible }: { song: any, isPubliclyVisible: boolean }) {
    const { currentSong, playSong, pauseSong, isPlaying, toggleLike, isLiked } = useMusic()
    const waveformRef = useRef<HTMLDivElement>(null)
    const wavesurfer = useRef<WaveSurfer | null>(null)
    const [localIsPlaying, setLocalIsPlaying] = useState(false)
    const [comments, setComments] = useState<any[]>([])
    const [commentText, setCommentText] = useState("")
    const [isPosting, setIsPosting] = useState(false)
    const [loadingComments, setLoadingComments] = useState(true)
    const [isShareModalOpen, setIsShareModalOpen] = useState(false)
    const supabase = createClient()

    const fetchComments = async () => {
        setLoadingComments(true)
        const { data, error } = await (supabase
            .from('comments')
            .select('*, profiles(username, full_name, avatar_url)')
            .eq('song_id', song.id)
            .order('created_at', { ascending: false }) as any)

        if (!error && data) {
            setComments(data)
        }
        setLoadingComments(false)
    }

    useEffect(() => {
        if (waveformRef.current && song.audio_url) {
            wavesurfer.current = WaveSurfer.create({
                container: waveformRef.current,
                waveColor: "rgba(255, 255, 255, 0.1)",
                progressColor: "#6F63F6",
                cursorColor: "#9F94FF",
                barWidth: 3,
                barRadius: 4,
                height: 120,
                normalize: true,
            })

            wavesurfer.current.on("error", (err) => console.warn("WaveSurfer Error:", err))
            wavesurfer.current.load(song.audio_url).catch(err => console.warn("Could not load audio.", err))
            wavesurfer.current.on("play", () => setLocalIsPlaying(true))
            wavesurfer.current.on("pause", () => setLocalIsPlaying(false))

            return () => wavesurfer.current?.destroy()
        }
    }, [song.audio_url])

    useEffect(() => {
        fetchComments()
    }, [song.id])

    const handleTogglePlay = () => {
        if (currentSong?.id === song.id && isPlaying) {
            pauseSong()
        } else {
            playSong(song)
        }
    }

    // Sync local waveform play state with global one ONLY if this is the current song
    useEffect(() => {
        if (currentSong?.id === song.id && wavesurfer.current) {
            if (isPlaying) {
                wavesurfer.current.play()
            } else {
                wavesurfer.current.pause()
            }
        } else {
            wavesurfer.current?.pause()
        }
    }, [isPlaying, currentSong?.id, song.id])

    const handlePostComment = async () => {
        if (!commentText.trim()) return
        setIsPosting(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { error } = await (supabase
            .from('comments')
            .insert({
                user_id: user.id,
                song_id: song.id,
                content: commentText
            } as any) as any)

        if (!error) {
            setCommentText("")
            fetchComments()
        }
        setIsPosting(false)
    }

    return (
        <div className="flex flex-col min-h-screen animate-in fade-in duration-1000 pb-20">
            {/* Moderation Warning */}
            {!isPubliclyVisible && (
                <div className="bg-orange-500/10 border-b border-orange-500/20 p-4 transition-all hover:bg-orange-500/15">
                    <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-orange-400 font-bold italic tracking-wide">
                        <ShieldAlert className="h-5 w-5" />
                        Esta obra está en revisión. Solo tú y el equipo editorial pueden verla.
                    </div>
                </div>
            )}

            {/* Immersive Cinematic Header */}
            <div className="relative h-[650px] w-full flex flex-col justify-end overflow-hidden">
                {/* Background Layer */}
                <div className="absolute inset-0 z-0">
                    <img
                        src={song.cover_url || "/placeholder-song.svg"}
                        alt="Background"
                        className="h-full w-full object-cover scale-110 blur-[100px] opacity-30 grayscale-[0.3]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A11] via-[#0A0A11]/60 to-transparent" />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto w-full px-10 pb-20 flex flex-col lg:flex-row gap-16 items-end">
                    {/* Hero Art */}
                    <div className="relative h-96 w-96 rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)] border border-white/5 flex-shrink-0 group">
                        <img
                            src={song.cover_url || "/placeholder-song.svg"}
                            alt="Cover Art"
                            className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                        />
                    </div>

                    <div className="flex-1 space-y-10">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <Badge className="bg-violet-platinum text-white px-5 py-1.5 rounded-full text-xs font-black tracking-[0.2em] shadow-lg shadow-violet-platinum/20">
                                    {isPubliclyVisible ? "RELEASE" : "DRAFT"}
                                </Badge>
                                <span className="text-white/40 text-sm font-black italic tracking-widest uppercase">
                                    Digital Record • {new Date(song.created_at).getFullYear()}
                                </span>
                            </div>
                            <h1 className="text-9xl font-black tracking-tighter leading-none drop-shadow-2xl">
                                {song.title}
                            </h1>
                            <p className="text-4xl text-violet-platinum-light font-black italic tracking-tight flex items-center gap-4">
                                <span className="h-1 w-12 bg-violet-platinum inline-block" />
                                {song.profiles?.full_name || song.profiles?.username || "Artista Desconocido"}
                            </p>
                        </div>

                        <div className="flex items-center gap-8">
                            <Button
                                onClick={handleTogglePlay}
                                className="h-24 w-24 rounded-full bg-white text-black hover:scale-110 transition-all duration-300 shadow-[0_15px_40px_rgba(255,255,255,0.2)] group"
                            >
                                {currentSong?.id === song.id && isPlaying ?
                                    <Pause className="h-10 w-10 fill-current" /> :
                                    <Play className="h-10 w-10 fill-current translate-x-1" />
                                }
                            </Button>

                            <div className="flex items-center gap-4">
                                <Button
                                    onClick={() => toggleLike(song.id)}
                                    variant="ghost" className="h-16 px-8 rounded-2xl glass hover:bg-white/10 text-lg font-black gap-3 transition-all border border-white/5"
                                >
                                    <Heart className={cn("h-6 w-6", isLiked(song.id) ? "text-red-500 fill-current" : "text-white/40")} />
                                    {isLiked(song.id) ? (song.likes_count || 0) + 1 : (song.likes_count || 0)}
                                </Button>
                                <Button
                                    onClick={() => setIsShareModalOpen(true)}
                                    variant="ghost"
                                    className="h-16 px-8 rounded-2xl glass hover:bg-white/10 text-lg font-black gap-3 transition-all border border-white/5"
                                >
                                    <Share2 className="h-6 w-6" /> <span className="hidden sm:inline">Compartir</span>
                                </Button>
                                <SongActionDropdown song={song}>
                                    <Button variant="ghost" className="h-16 w-16 rounded-2xl glass hover:bg-white/10 border border-white/5">
                                        <MoreHorizontal className="h-6 w-6" />
                                    </Button>
                                </SongActionDropdown>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                title={song.title}
                url={typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''}
            />

            {/* Waveform Visualization */}
            <div className="relative group">
                <div className="max-w-7xl mx-auto px-10 py-12">
                    <div ref={waveformRef} className="w-full grayscale hover:grayscale-0 transition-all duration-700" />
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto w-full px-10 grid grid-cols-1 lg:grid-cols-12 gap-20 py-10">
                {/* Left: Comments & Interaction */}
                <div className="lg:col-span-8 space-y-16">
                    <div className="space-y-10">
                        <div className="flex items-center justify-between">
                            <h3 className="text-4xl font-black tracking-tight flex items-center gap-4">
                                <MessageCircle className="h-8 w-8 text-violet-platinum" />
                                Conversación
                                <span className="text-lg font-bold text-white/20 ml-2">{comments.length}</span>
                            </h3>
                        </div>

                        <div className="flex items-center gap-6 glass-dark rounded-[2rem] p-6 border border-white/5 shadow-xl transition-all focus-within:border-violet-platinum/50">
                            <Avatar className="h-12 w-12 border border-white/10 shadow-lg">
                                <AvatarFallback>ME</AvatarFallback>
                            </Avatar>
                            <div className="relative flex-1">
                                <Input
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    placeholder="¿Qué te hace sentir esta pieza?"
                                    className="bg-transparent border-none focus-visible:ring-0 px-0 text-xl font-medium placeholder:text-white/20 italic"
                                />
                            </div>
                            <Button
                                onClick={handlePostComment}
                                disabled={isPosting || !commentText.trim()}
                                variant="ghost" className="h-12 px-6 rounded-xl text-violet-platinum-light hover:text-white hover:bg-violet-platinum/20 font-black gap-2 transition-all"
                            >
                                {isPosting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />} Enviar
                            </Button>
                        </div>

                        {loadingComments ? (
                            <div className="space-y-8">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex gap-6">
                                        <Skeleton className="h-12 w-12 rounded-full" />
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Skeleton className="h-4 w-1/4" />
                                                <Skeleton className="h-3 w-16" />
                                            </div>
                                            <Skeleton className="h-12 w-full rounded-xl" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : comments.length > 0 ? (
                            <div className="space-y-8">
                                {comments.map((comment) => (
                                    <div key={comment.id} className="flex gap-6 animate-in slide-in-from-left-5 duration-500">
                                        <Avatar className="h-12 w-12 border border-white/10">
                                            <AvatarImage src={comment.profiles?.avatar_url} />
                                            <AvatarFallback>{(comment.profiles?.full_name || "U")[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <p className="font-black text-violet-platinum-light tracking-tight">
                                                    {comment.profiles?.full_name || comment.profiles?.username || "Usuario"}
                                                </p>
                                                <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest italic">
                                                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale: es })}
                                                </p>
                                            </div>
                                            <p className="text-lg text-white/70 italic leading-relaxed">{comment.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={MessageCircle}
                                title="Silencio de conexión"
                                description="Sé el primero en describir lo que sientes."
                                className="py-20 opacity-60"
                            />
                        )}
                    </div>
                </div>

                {/* Right: Meta & Artist */}
                <div className="lg:col-span-4 space-y-12">
                    <div className="glass-dark rounded-[3rem] p-10 border border-white/5 space-y-8 shadow-2xl relative overflow-hidden group">
                        <div className="space-y-4">
                            <h4 className="text-white/20 text-xs font-black uppercase tracking-[0.3em]">Concepto y Créditos</h4>
                            <p className="text-xl text-white/80 leading-relaxed italic border-l-4 border-violet-platinum pl-6 font-medium">
                                {song.description || song.credits || "Esta pieza no tiene una descripción oficial aún. El sonido habla por sí mismo."}
                            </p>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-white/5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Plays</p>
                                    <p className="text-2xl font-black text-violet-platinum-light">{song.plays_count || 0}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Género</p>
                                    <p className="text-xl font-black text-violet-platinum-light uppercase tracking-tighter">{song.genre || "Universal"}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

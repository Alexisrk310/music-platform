"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Heart, ChevronUp, ChevronDown, X, Music, ListMusic } from "lucide-react"
import WaveSurfer from "wavesurfer.js"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useMusic } from "@/context/MusicContext"
import { motion, AnimatePresence } from "framer-motion"
import { QueueModal } from "./QueueModal"

export function Player() {
    const {
        currentSong,
        isPlaying,
        playSong,
        pauseSong,
        togglePlay,
        skipNext,
        skipPrevious,
        toggleShuffle,
        toggleRepeat,
        isShuffle,
        repeatMode,
        queue,
        currentIndex,
        removeFromQueue,
        toggleLike,
        isLiked,
        currentTime,
        duration,
        setProgress
    } = useMusic()

    const waveformRef = useRef<HTMLDivElement>(null)
    const audioRef = useRef<HTMLAudioElement>(null)
    const wavesurfer = useRef<WaveSurfer | null>(null)
    const [volume, setVolume] = useState(1)
    const [isExpanded, setIsExpanded] = useState(false)
    const [isPlayerReady, setIsPlayerReady] = useState(false)
    const [showQueue, setShowQueue] = useState(false)

    // Initialize WaveSurfer ONCE
    useEffect(() => {
        if (!waveformRef.current || !audioRef.current) return
        if (wavesurfer.current) return // Already initialized

        wavesurfer.current = WaveSurfer.create({
            container: waveformRef.current,
            waveColor: 'rgba(255, 255, 255, 0.2)',
            progressColor: '#8b5cf6',
            cursorColor: 'transparent',
            barWidth: 2,
            barGap: 3,
            height: 32,
            barRadius: 2,
            normalize: true,
            backend: 'MediaElement',
            media: audioRef.current,
        })

        // Events (set once)
        wavesurfer.current.on('ready', () => {
            setIsPlayerReady(true)
            setVolume(1)
        })

        wavesurfer.current.on('finish', () => {
            skipNext()
        })

        wavesurfer.current.on('audioprocess', () => {
            if (audioRef.current) {
                setProgress(audioRef.current.currentTime, audioRef.current.duration)
            }
        })

        return () => {
            if (wavesurfer.current) {
                wavesurfer.current.destroy()
                wavesurfer.current = null
            }
        }
    }, [waveformRef.current, audioRef.current]) // Re-run if refs change

    // Load new song when currentSong changes
    useEffect(() => {
        if (!wavesurfer.current || !currentSong || !audioRef.current) return

        setIsPlayerReady(false)

        // Pause current playback
        if (audioRef.current) {
            audioRef.current.pause()
        }

        // Load new song
        const audioUrl = currentSong.audio_url
        if (audioUrl) {
            wavesurfer.current.load(audioUrl).catch(err => {
                if (err.name !== 'AbortError') {
                    console.error("WaveSurfer load error:", err)
                }
            })
        }
    }, [currentSong?.id])

    // Handle Play/Pause changes AND auto-play new songs
    useEffect(() => {
        if (!audioRef.current) return

        const playAudio = async () => {
            try {
                if (isPlaying && isPlayerReady) {
                    await audioRef.current?.play()
                } else if (!isPlaying) {
                    audioRef.current?.pause()
                }
            } catch (e: any) {
                if (e.name !== 'AbortError') {
                    console.error("Playback error:", e)
                }
            }
        }

        playAudio()
    }, [isPlaying, isPlayerReady])

    // Handle Volume (sync initial)
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume
        }
        if (wavesurfer.current) {
            wavesurfer.current.setVolume(volume)
        }
    }, [volume, isPlayerReady])

    const handleVolumeChange = (value: number[]) => {
        const newVolume = value[0]
        setVolume(newVolume)
        if (audioRef.current) audioRef.current.volume = newVolume
        wavesurfer.current?.setVolume(newVolume)
    }

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60)
        const seconds = Math.floor(time % 60)
        return `${minutes}:${seconds.toString().padStart(2, "0")}`
    }

    if (!currentSong) return null

    return (
        <>
            <div className="fixed bottom-24 lg:bottom-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-2 lg:px-0">
                <audio ref={audioRef} crossOrigin="anonymous" />
                <motion.div
                    layout
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className={cn(
                        "pointer-events-auto relative glass-dark backdrop-blur-xl border shadow-2xl lg:shadow-4xl overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        "border-white/10 lg:border-white/5",
                        "rounded-3xl lg:rounded-[32px]",
                        "shadow-[0_8px_32px_rgba(0,0,0,0.4)] lg:shadow-[0_20px_60px_rgba(0,0,0,0.5)]",
                        isExpanded ? "w-full max-w-xl p-5 lg:p-6" : "w-full lg:w-auto lg:min-w-[360px] px-3 lg:px-6 py-2.5 lg:py-3"
                    )}
                >
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-violet-platinum/10 via-transparent to-transparent opacity-40" />

                    <div className="relative flex flex-col gap-6">
                        {/* Top Row: Info & Controls */}
                        <div className="flex items-center justify-between gap-4">
                            {/* Left: Info Section */}
                            <div className="flex items-center gap-4">
                                <motion.div
                                    layout
                                    className={cn(
                                        "rounded-xl overflow-hidden shadow-2xl border border-white/10 group relative flex-shrink-0 transition-all duration-700",
                                        isExpanded ? "h-16 w-16" : "h-10 w-10"
                                    )}
                                >
                                    {currentSong.cover_url ? (
                                        <img src={currentSong.cover_url} alt="Cover" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    ) : (
                                        <div className="h-full w-full bg-zinc-900 flex items-center justify-center">
                                            <Music className="h-1/2 w-1/2 text-white" />
                                        </div>
                                    )}
                                    <button
                                        onClick={() => setIsExpanded(!isExpanded)}
                                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px] z-10"
                                    >
                                        {isExpanded ? <ChevronDown className="h-5 w-5 text-white" /> : <ChevronUp className="h-4 w-4 text-white" />}
                                    </button>
                                </motion.div>

                                <div className="flex flex-col min-w-[100px] max-w-[180px]">
                                    <motion.span layout className="font-black text-sm truncate tracking-tight text-white leading-tight">
                                        {currentSong.title}
                                    </motion.span>
                                    <motion.span layout className="text-[9px] text-white/40 font-black uppercase tracking-[0.2em] truncate mt-0.5">
                                        {currentSong.profiles?.full_name || currentSong.profiles?.username || "Artista"}
                                    </motion.span>
                                </div>
                            </div>

                            {/* Mid Section: Compact Control (Visible when collapsed) */}
                            {!isExpanded && (
                                <div className="flex-1 flex justify-center animate-in fade-in zoom-in duration-500">
                                    <Button
                                        onClick={togglePlay}
                                        size="icon"
                                        className="h-10 w-10 rounded-full bg-white text-black hover:scale-110 transition-all shadow-xl"
                                    >
                                        {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current translate-x-0.5" />}
                                    </Button>
                                </div>
                            )}

                            {/* Right: Actions */}
                            <div className="flex items-center gap-2">
                                <Button
                                    onClick={() => toggleLike(currentSong.id)}
                                    variant="ghost" size="icon"
                                    className={cn(
                                        "h-9 w-9 rounded-xl bg-white/5 transition-all active:scale-90 border border-white/5 hover:bg-white/10",
                                        isLiked(currentSong.id) ? "text-red-500" : "text-white/20 hover:text-red-400"
                                    )}
                                >
                                    <Heart className={cn("h-4 w-4", isLiked(currentSong.id) && "fill-current")} />
                                </Button>

                                {isExpanded && (
                                    <div className="flex items-center gap-3 pl-3 border-l border-white/10 animate-in fade-in slide-in-from-right-4 duration-700">
                                        <Volume2 className="h-4 w-4 text-white/20" />
                                        <Slider
                                            value={[volume]}
                                            max={1}
                                            step={0.01}
                                            onValueChange={handleVolumeChange}
                                            className="w-20"
                                        />
                                    </div>
                                )}

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="h-9 w-9 rounded-xl bg-white/5 text-white/20 hover:text-white hover:bg-white/10 transition-all border border-white/5"
                                >
                                    {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>

                        {/* Unified Persistent Container (Waveform & Controls) */}
                        <motion.div
                            initial={false}
                            animate={{
                                height: isExpanded ? "auto" : 0,
                                opacity: isExpanded ? 1 : 0,
                                marginTop: isExpanded ? 0 : -32
                            }}
                            transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                            className="overflow-hidden relative"
                        >
                            <div className="flex flex-col gap-6 py-2">
                                <div className="flex items-center justify-center gap-8">
                                    <Button
                                        variant="ghost" size="icon"
                                        onClick={toggleShuffle}
                                        className={cn(
                                            "transition-colors",
                                            isShuffle ? "text-violet-platinum" : "text-white/20 hover:text-white/60"
                                        )}
                                    >
                                        <Shuffle className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost" size="icon"
                                        onClick={skipPrevious}
                                        className="text-white/40 hover:text-white h-10 w-10 text-white"
                                    >
                                        <SkipBack className="h-6 w-6 fill-current" />
                                    </Button>
                                    <Button
                                        onClick={togglePlay}
                                        size="icon"
                                        className="h-16 w-16 rounded-full bg-white text-black hover:scale-110 shadow-3xl transition-all"
                                    >
                                        {isPlaying ? <Pause className="h-8 w-8 fill-current" /> : <Play className="h-8 w-8 fill-current translate-x-1" />}
                                    </Button>
                                    <Button
                                        variant="ghost" size="icon"
                                        onClick={skipNext}
                                        className="text-white/40 hover:text-white h-10 w-10 text-white"
                                    >
                                        <SkipForward className="h-6 w-6 fill-current" />
                                    </Button>
                                    <Button
                                        variant="ghost" size="icon"
                                        onClick={toggleRepeat}
                                        className={cn(
                                            "transition-colors relative",
                                            repeatMode !== 'none' ? "text-violet-platinum" : "text-white/20 hover:text-white/60"
                                        )}
                                    >
                                        <Repeat className="h-4 w-4" />
                                        {repeatMode === 'one' && <span className="absolute -top-1 -right-1 text-[8px] font-bold">1</span>}
                                    </Button>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] text-white/20 font-black tracking-[0.2em] w-12 text-right">{formatTime(currentTime)}</span>
                                    <div className="flex-1 h-12 relative overflow-hidden rounded-xl cursor-pointer group/waveform bg-black/20 border border-white/5">
                                        <div ref={waveformRef} className="absolute inset-x-0 top-1/2 -translate-y-1/2" />
                                    </div>
                                    <span className="text-[10px] text-white/20 font-black tracking-[0.2em] w-12">{formatTime(duration)}</span>
                                </div>

                                {/* Tools Row (Queue Button) */}
                                <div className="flex justify-between items-center px-2 pt-2 border-t border-white/5">
                                    <div className="flex-1" />
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowQueue(true)}
                                        className="text-xs font-bold tracking-widest text-violet-platinum hover:text-white hover:bg-white/5 uppercase gap-2"
                                    >
                                        <ListMusic className="h-3 w-3" />
                                        Cola ({queue.length - currentIndex - 1})
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>

            <QueueModal
                isOpen={showQueue}
                onClose={() => setShowQueue(false)}
            />
        </>
    )
}

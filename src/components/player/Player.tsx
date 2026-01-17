"use client"

import { useEffect, useRef, useState } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Heart } from "lucide-react"
import WaveSurfer from "wavesurfer.js"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { useMusic } from "@/context/MusicContext"

export function Player() {
    const { currentSong, isPlaying, playSong, pauseSong, toggleLike, isLiked } = useMusic()
    const waveformRef = useRef<HTMLDivElement>(null)
    const wavesurfer = useRef<WaveSurfer | null>(null)
    const [localIsPlaying, setLocalIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [volume, setVolume] = useState(1)

    useEffect(() => {
        if (waveformRef.current) {
            wavesurfer.current = WaveSurfer.create({
                container: waveformRef.current,
                waveColor: "#1C1C26",
                progressColor: "#6F63F6",
                cursorColor: "#22D3EE",
                barWidth: 2,
                barRadius: 3,
                height: 40,
                normalize: true,
            })

            wavesurfer.current.on("error", (err) => {
                console.warn("WaveSurfer Error (handled):", err)
            })

            wavesurfer.current.on("play", () => setLocalIsPlaying(true))
            wavesurfer.current.on("pause", () => setLocalIsPlaying(false))
            wavesurfer.current.on("ready", () => setDuration(wavesurfer.current?.getDuration() || 0))
            wavesurfer.current.on("audioprocess", () => setCurrentTime(wavesurfer.current?.getCurrentTime() || 0))

            return () => wavesurfer.current?.destroy()
        }
    }, [])

    useEffect(() => {
        if (currentSong && wavesurfer.current) {
            wavesurfer.current.load(currentSong.audio_url)
                .then(() => {
                    if (isPlaying) wavesurfer.current?.play()
                })
                .catch(err => {
                    console.warn("WaveSurfer: Could not load audio.", err)
                })
        }
    }, [currentSong])

    useEffect(() => {
        if (wavesurfer.current) {
            if (isPlaying) {
                wavesurfer.current.play()
            } else {
                wavesurfer.current.pause()
            }
        }
    }, [isPlaying])

    const togglePlay = () => {
        if (localIsPlaying) {
            pauseSong()
        } else {
            if (currentSong) {
                playSong(currentSong)
            }
        }
    }

    const handleVolumeChange = (value: number[]) => {
        const newVolume = value[0]
        setVolume(newVolume)
        wavesurfer.current?.setVolume(newVolume)
    }

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60)
        const seconds = Math.floor(time % 60)
        return `${minutes}:${seconds.toString().padStart(2, "0")}`
    }

    if (!currentSong) return null

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl glass-dark rounded-3xl p-4 flex items-center gap-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-500 shadow-2xl border border-white/5">
            {/* Song Info */}
            <div className="flex items-center gap-4 min-w-[240px]">
                <div className="h-14 w-14 rounded-xl bg-violet-platinum/20 overflow-hidden flex-shrink-0 border border-white/10 shadow-lg">
                    {currentSong.cover_url ? (
                        <img src={currentSong.cover_url} alt="Cover" className="h-full w-full object-cover" />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center bg-white/5 uppercase font-black text-xs text-white/20">
                            {currentSong.title[0]}
                        </div>
                    )}
                </div>
                <div className="flex flex-col overflow-hidden max-w-[120px]">
                    <span className="font-black text-sm truncate text-white tracking-tight">{currentSong.title}</span>
                    <span className="text-[10px] text-muted-foreground truncate italic font-medium">
                        {currentSong.profiles?.full_name || currentSong.profiles?.username || "Artista Desconocido"}
                    </span>
                </div>
                <Button
                    onClick={() => toggleLike(currentSong.id)}
                    variant="ghost" size="icon"
                    className={cn(
                        "h-10 w-10 ml-2 transition-all active:scale-90",
                        isLiked(currentSong.id) ? "text-red-500 fill-current" : "text-muted-foreground hover:text-red-400"
                    )}
                >
                    <Heart className={cn("h-5 w-5", isLiked(currentSong.id) && "fill-current")} />
                </Button>
            </div>

            {/* Controls & Waveform */}
            <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-center gap-6">
                    <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8">
                        <Shuffle className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground h-9 w-9">
                        <SkipBack className="h-5 w-5 fill-current" />
                    </Button>
                    <Button
                        onClick={togglePlay}
                        size="icon"
                        className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-platinum to-violet-platinum-light glow-violet hover:scale-105 transition-transform"
                    >
                        {isPlaying ? <Pause className="h-6 w-6 fill-white" /> : <Play className="h-6 w-6 fill-white translate-x-0.5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground h-9 w-9">
                        <SkipForward className="h-5 w-5 fill-current" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8">
                        <Repeat className="h-4 w-4" />
                    </Button>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-[10px] text-muted-foreground font-mono w-8">{formatTime(currentTime)}</span>
                    <div ref={waveformRef} className="flex-1 cursor-pointer" />
                    <span className="text-[10px] text-muted-foreground font-mono w-8">{formatTime(duration)}</span>
                </div>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3 min-w-[140px] justify-end">
                <Volume2 className="h-4 w-4 text-muted-foreground" />
                <Slider
                    value={[volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-24"
                />
            </div>
        </div>
    )
}

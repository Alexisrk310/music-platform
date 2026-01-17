"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { createClient } from "@/lib/supabase"
import { toast } from "sonner"

export interface Song {
    id: string
    title: string
    audio_url: string
    cover_url: string | null
    artist_id: string
    duration: number | null
    profiles: {
        username: string | null
        full_name: string | null
    }
}

interface MusicContextType {
    currentSong: Song | null
    isPlaying: boolean
    currentTime: number
    duration: number
    likedSongs: Set<string>
    queue: Song[]
    currentIndex: number
    isShuffle: boolean
    repeatMode: 'none' | 'one' | 'all'
    playSong: (song: Song, list?: Song[]) => void
    addToQueue: (song: Song) => void
    removeFromQueue: (songId: string) => void
    pauseSong: () => void
    togglePlay: () => void
    skipNext: () => void
    skipPrevious: () => void
    toggleShuffle: () => void
    toggleRepeat: () => void
    seek: (time: number) => void
    setProgress: (time: number, duration: number) => void
    toggleLike: (songId: string) => Promise<void>
    isLiked: (songId: string) => boolean
    reorderQueue: (newQueue: Song[]) => void
}

const MusicContext = createContext<MusicContextType | undefined>(undefined)

export function MusicProvider({ children }: { children: ReactNode }) {
    const [currentSong, setCurrentSong] = useState<Song | null>(null)
    const [internalIsPlaying, setInternalIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [likedSongs, setLikedSongs] = useState<Set<string>>(new Set())

    // Queue State
    const [queue, setQueue] = useState<Song[]>([])
    const [currentIndex, setCurrentIndex] = useState(-1)
    const [isShuffle, setIsShuffle] = useState(false)
    const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none')
    const [originalQueue, setOriginalQueue] = useState<Song[]>([])

    const supabase = createClient()

    useEffect(() => {
        const fetchLikes = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data, error } = await (supabase
                .from('likes')
                .select('song_id')
                .eq('user_id', user.id) as any)

            if (!error && data) {
                setLikedSongs(new Set((data as any[]).map(l => l.song_id)))
            }
        }

        fetchLikes()

        // Load persisted state from localStorage
        try {
            const savedSong = localStorage.getItem('currentSong')
            const savedTime = localStorage.getItem('currentTime')
            const savedQueue = localStorage.getItem('queue')
            const savedIndex = localStorage.getItem('currentIndex')

            if (savedSong) {
                const song = JSON.parse(savedSong)
                setCurrentSong(song)
            }
            if (savedTime) {
                setCurrentTime(parseFloat(savedTime))
            }
            if (savedQueue) {
                const queue = JSON.parse(savedQueue)
                setQueue(queue)
                setOriginalQueue(queue)
            }
            if (savedIndex) {
                setCurrentIndex(parseInt(savedIndex))
            }
        } catch (e) {
            console.error('Error loading persisted state:', e)
        }
    }, [])

    // Persist currentSong to localStorage when it changes
    useEffect(() => {
        if (currentSong) {
            try {
                localStorage.setItem('currentSong', JSON.stringify(currentSong))
            } catch (e) {
                console.error('Error saving currentSong:', e)
            }
        }
    }, [currentSong])

    // Persist queue and index
    useEffect(() => {
        try {
            localStorage.setItem('queue', JSON.stringify(queue))
            localStorage.setItem('currentIndex', currentIndex.toString())
        } catch (e) {
            console.error('Error saving queue:', e)
        }
    }, [queue, currentIndex])

    // Persist currentTime periodically
    useEffect(() => {
        try {
            localStorage.setItem('currentTime', currentTime.toString())
        } catch (e) {
            console.error('Error saving currentTime:', e)
        }
    }, [currentTime])

    const playSong = (song: Song, list?: Song[]) => {
        // Handle Queue Logic
        if (list) {
            setOriginalQueue(list)
            if (isShuffle) {
                const shuffled = [...list].sort(() => Math.random() - 0.5)
                setQueue(shuffled)
                setCurrentIndex(shuffled.findIndex(s => s.id === song.id))
            } else {
                setQueue(list)
                setCurrentIndex(list.findIndex(s => s.id === song.id))
            }
        } else if (queue.length === 0) {
            setQueue([song])
            setOriginalQueue([song])
            setCurrentIndex(0)
        } else {
            // Check if song is already in queue
            const index = queue.findIndex(s => s.id === song.id)
            if (index !== -1) {
                setCurrentIndex(index)
            } else {
                // Add to queue as new single context if logic dictates, 
                // but standard behavior here is replacing or handling ad-hoc.
                // We'll reset queue for single play to ensure consistency if no list provided.
                setQueue([song])
                setOriginalQueue([song])
                setCurrentIndex(0)
            }
        }

        setCurrentSong(song)
        setCurrentTime(0)
        setInternalIsPlaying(true);

        // Increment play count (fire and forget)
        (supabase as any).rpc("increment_plays", { song_id: song.id }).then(({ error }: any) => {
            if (error) console.error("Error incrementing plays:", error)
        })
    }

    const pauseSong = () => {
        setInternalIsPlaying(false)
    }

    const togglePlay = () => {
        setInternalIsPlaying(prev => !prev)
    }

    const skipNext = () => {
        if (queue.length === 0) return

        let nextIndex = currentIndex + 1
        if (nextIndex >= queue.length) {
            if (repeatMode === 'all') {
                nextIndex = 0
            } else {
                return // End of queue
            }
        }

        setCurrentIndex(nextIndex)
        setCurrentSong(queue[nextIndex])
        setCurrentTime(0)
        setInternalIsPlaying(true)
    }

    const skipPrevious = () => {
        if (queue.length === 0) return

        let prevIndex = currentIndex - 1
        if (prevIndex < 0) {
            if (repeatMode === 'all') {
                prevIndex = queue.length - 1
            } else {
                prevIndex = 0 // Restart if at beginning
            }
        }

        setCurrentIndex(prevIndex)
        setCurrentSong(queue[prevIndex])
        setCurrentTime(0)
        setInternalIsPlaying(true)
    }

    const addToQueue = (song: Song) => {
        setQueue(prev => {
            if (prev.find(s => s.id === song.id)) {
                toast.info("La canción ya está en la cola")
                return prev
            }
            toast.success("Añadida a la cola", { description: song.title })
            return [...prev, song]
        })
        setOriginalQueue(prev => {
            if (prev.find(s => s.id === song.id)) return prev
            return [...prev, song]
        })
    }

    const removeFromQueue = (songId: string) => {
        setQueue(prev => {
            const index = prev.findIndex(s => s.id === songId)
            if (index === -1) return prev

            const next = prev.filter(s => s.id !== songId)

            // Adjust currentIndex
            if (index < currentIndex) {
                setCurrentIndex(currentIndex - 1)
            } else if (index === currentIndex) {
                if (next.length > 0) {
                    const newIdx = index % next.length
                    setCurrentIndex(newIdx)
                    setCurrentSong(next[newIdx])
                } else {
                    setCurrentIndex(-1)
                    setCurrentSong(null)
                    setInternalIsPlaying(false)
                }
            }
            return next
        })
        setOriginalQueue(prev => prev.filter(s => s.id !== songId))
    }

    const toggleShuffle = () => {
        setIsShuffle(prev => {
            const newValue = !prev
            if (newValue) {
                const shuffled = [...queue].sort(() => Math.random() - 0.5)
                setQueue(shuffled)
                if (currentSong) {
                    setCurrentIndex(shuffled.findIndex(s => s.id === currentSong.id))
                }
            } else {
                setQueue(originalQueue)
                if (currentSong) {
                    setCurrentIndex(originalQueue.findIndex(s => s.id === currentSong.id))
                }
            }
            return newValue
        })
    }

    const toggleRepeat = () => {
        setRepeatMode(prev => {
            if (prev === 'none') return 'all'
            if (prev === 'all') return 'one'
            return 'none'
        })
    }

    const seek = (time: number) => {
        setCurrentTime(time)
    }

    const setProgress = (time: number, total: number) => {
        setCurrentTime(time)
        setDuration(total)
    }

    const toggleLike = async (songId: string) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        if (likedSongs.has(songId)) {
            const { error } = await supabase
                .from('likes')
                .delete()
                .eq('user_id', user.id)
                .eq('song_id', songId)

            if (!error) {
                setLikedSongs(prev => {
                    const next = new Set(prev)
                    next.delete(songId)
                    return next
                })
            }
        } else {
            const { error } = await supabase
                .from('likes')
                .insert({ user_id: user.id, song_id: songId } as any)

            if (!error) {
                setLikedSongs(prev => {
                    const next = new Set(prev)
                    next.add(songId)
                    return next
                })
            }
        }
    }

    const isLiked = (songId: string) => likedSongs.has(songId)

    const reorderQueue = (newQueue: Song[]) => {
        setQueue(prev => {
            const history = prev.slice(0, currentIndex + 1)
            return [...history, ...newQueue]
        })
    }

    return (
        <MusicContext.Provider value={{
            currentSong,
            isPlaying: internalIsPlaying,
            currentTime,
            duration,
            likedSongs,
            queue,
            currentIndex,
            isShuffle,
            repeatMode,
            playSong,
            addToQueue,
            removeFromQueue,
            pauseSong,
            togglePlay,
            skipNext,
            skipPrevious,
            toggleShuffle,
            toggleRepeat,
            seek,
            setProgress,
            toggleLike,
            isLiked,
            reorderQueue
        }}>
            {children}
        </MusicContext.Provider>
    )
}

export function useMusic() {
    const context = useContext(MusicContext)
    if (context === undefined) {
        throw new Error("useMusic must be used within a MusicProvider")
    }
    return context
}

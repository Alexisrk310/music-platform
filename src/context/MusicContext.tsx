"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { createClient } from "@/lib/supabase"

interface Song {
    id: string
    title: string
    audio_url: string
    cover_url: string | null
    artist_id: string
    profiles: {
        username: string | null
        full_name: string | null
    }
}

interface MusicContextType {
    currentSong: Song | null
    isPlaying: boolean
    likedSongs: Set<string>
    playSong: (song: Song) => void
    pauseSong: () => void
    toggleLike: (songId: string) => Promise<void>
    isLiked: (songId: string) => boolean
}

const MusicContext = createContext<MusicContextType | undefined>(undefined)

export function MusicProvider({ children }: { children: ReactNode }) {
    const [currentSong, setCurrentSong] = useState<Song | null>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [likedSongs, setLikedSongs] = useState<Set<string>>(new Set())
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
    }, [])

    const playSong = (song: Song) => {
        setCurrentSong(song)
        setIsPlaying(true)
    }

    const pauseSong = () => {
        setIsPlaying(false)
    }

    const toggleLike = async (songId: string) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        if (likedSongs.has(songId)) {
            // Unlike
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
            // Like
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

    return (
        <MusicContext.Provider value={{
            currentSong,
            isPlaying,
            likedSongs,
            playSong,
            pauseSong,
            toggleLike,
            isLiked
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

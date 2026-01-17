import { createBrowserClient } from '@supabase/ssr'

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    updated_at: string
                    username: string | null
                    full_name: string | null
                    avatar_url: string | null
                    role: 'ADMIN' | 'ARTIST' | 'USER'
                    bio: string | null
                }
                Insert: {
                    id: string
                    updated_at?: string
                    username?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    role?: 'ADMIN' | 'ARTIST' | 'USER'
                    bio?: string | null
                }
                Update: {
                    id?: string
                    updated_at?: string
                    username?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    role?: 'ADMIN' | 'ARTIST' | 'USER'
                    bio?: string | null
                }
            }
            songs: {
                Row: {
                    id: string
                    created_at: string
                    title: string
                    audio_url: string
                    cover_url: string | null
                    artist_id: string
                    album_id: string | null
                    duration: number | null
                    credits: string | null
                    genre: string | null
                    description: string | null
                    plays_count: number
                    status: 'PENDING' | 'APPROVED' | 'REJECTED'
                }
                Insert: {
                    id?: string
                    created_at?: string
                    title: string
                    audio_url: string
                    cover_url?: string | null
                    artist_id: string
                    album_id?: string | null
                    duration?: number | null
                    credits?: string | null
                    genre?: string | null
                    description?: string | null
                    plays_count?: number
                    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
                }
                Update: {
                    id?: string
                    created_at?: string
                    title?: string
                    audio_url?: string
                    cover_url?: string | null
                    artist_id?: string
                    album_id?: string | null
                    duration?: number | null
                    credits?: string | null
                    genre?: string | null
                    description?: string | null
                    plays_count?: number
                    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
                }
            }
            albums: {
                Row: {
                    id: string
                    created_at: string
                    title: string
                    cover_url: string | null
                    artist_id: string
                    description: string | null
                }
                Insert: {
                    id?: string
                    created_at?: string
                    title: string
                    cover_url?: string | null
                    artist_id: string
                    description?: string | null
                }
                Update: {
                    id?: string
                    created_at?: string
                    title?: string
                    cover_url?: string | null
                    artist_id?: string
                    description?: string | null
                }
            }
            likes: {
                Row: {
                    id: string
                    created_at: string
                    user_id: string
                    song_id: string
                }
                Insert: {
                    id?: string
                    created_at?: string
                    user_id: string
                    song_id: string
                }
                Update: {
                    id?: string
                    created_at?: string
                    user_id?: string
                    song_id?: string
                }
            }
            comments: {
                Row: {
                    id: string
                    created_at: string
                    user_id: string
                    song_id: string
                    content: string
                    timestamp: number | null
                }
                Insert: {
                    id?: string
                    created_at?: string
                    user_id: string
                    song_id: string
                    content: string
                    timestamp?: number | null
                }
                Update: {
                    id?: string
                    created_at?: string
                    user_id?: string
                    song_id?: string
                    content?: string
                    timestamp?: number | null
                }
            }
            playlists: {
                Row: {
                    id: string
                    created_at: string
                    title: string
                    user_id: string
                    cover_url: string | null
                    description: string | null
                }
                Insert: {
                    id?: string
                    created_at?: string
                    title: string
                    user_id: string
                    cover_url?: string | null
                    description?: string | null
                }
                Update: {
                    id?: string
                    created_at?: string
                    title?: string
                    user_id?: string
                    cover_url?: string | null
                    description?: string | null
                }
            }
            playlist_songs: {
                Row: {
                    id: string
                    playlist_id: string
                    song_id: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    playlist_id: string
                    song_id: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    playlist_id?: string
                    song_id?: string
                    created_at?: string
                }
            }
        }
    }
}

export const createClient = () =>
    createBrowserClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

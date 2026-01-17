"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase"
import { Users, User, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"

interface FollowListModalProps {
    isOpen: boolean
    onClose: () => void
    userId: string
    initialTab?: 'followers' | 'following'
}

interface FollowUser {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
}

export function FollowListModal({ isOpen, onClose, userId, initialTab = 'followers' }: FollowListModalProps) {
    const [activeTab, setActiveTab] = useState(initialTab)
    const [followers, setFollowers] = useState<FollowUser[]>([])
    const [following, setFollowing] = useState<FollowUser[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        if (!isOpen) return
        setActiveTab(initialTab)
        const fetchData = async () => {
            setIsLoading(true)

            // Fetch Followers (users who follow this profile)
            const { data: followersData } = await supabase
                .from('follows')
                .select(`
                    follower_id,
                    profiles!follows_follower_id_fkey (
                        id,
                        username,
                        full_name,
                        avatar_url
                    )
                `)
                .eq('followed_id', userId)

            // Fetch Following (users this profile follows)
            const { data: followingData } = await supabase
                .from('follows')
                .select(`
                    followed_id,
                    profiles!follows_followed_id_fkey (
                        id,
                        username,
                        full_name,
                        avatar_url
                    )
                `)
                .eq('follower_id', userId)

            setFollowers(followersData?.map((item: any) => item.profiles).filter(Boolean) || [])
            setFollowing(followingData?.map((item: any) => item.profiles).filter(Boolean) || [])
            setIsLoading(false)
        }
        fetchData()
    }, [isOpen, userId, initialTab])

    const UserList = ({ users }: { users: FollowUser[] }) => (
        <div className="space-y-4 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
            {isLoading ? (
                [1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-2xl bg-white/5" />)
            ) : users.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground italic text-sm">
                    Sin usuarios aún.
                </div>
            ) : (
                users.map(user => (
                    <div
                        key={user.id}
                        onClick={() => {
                            onClose()
                            router.push(`/profile/${user.username}`)
                        }}
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 cursor-pointer transition-colors group"
                    >
                        <Avatar className="h-12 w-12 border border-white/10">
                            <AvatarImage src={user.avatar_url || ""} />
                            <AvatarFallback className="bg-violet-platinum/20 text-xs font-bold">{user.username[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="font-bold text-white group-hover:text-violet-platinum-light transition-colors">{user.full_name || user.username}</p>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">@{user.username}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-white transition-colors" />
                    </div>
                ))
            )}
        </div>
    )

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="border-none bg-transparent shadow-none sm:max-w-[420px] p-0">
                <div className="relative glass-dark border border-white/5 rounded-[32px] overflow-hidden p-8 space-y-6 shadow-3xl">
                    <div className="text-center space-y-1">
                        <DialogTitle className="text-2xl font-black tracking-tight text-white uppercase italic leading-none">
                            Comunidad
                        </DialogTitle>
                        <DialogDescription className="hidden">Lista de seguidores y seguidos</DialogDescription>
                    </div>

                    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-2xl p-1 mb-6">
                            <TabsTrigger
                                value="followers"
                                className="rounded-xl text-[10px] font-black uppercase tracking-[0.2em] data-[state=active]:bg-violet-platinum data-[state=active]:text-white transition-all"
                            >
                                Seguidores
                            </TabsTrigger>
                            <TabsTrigger
                                value="following"
                                className="rounded-xl text-[10px] font-black uppercase tracking-[0.2em] data-[state=active]:bg-violet-platinum data-[state=active]:text-white transition-all"
                            >
                                Siguiendo
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="followers" className="outline-none">
                            <UserList users={followers} />
                        </TabsContent>
                        <TabsContent value="following" className="outline-none">
                            <UserList users={following} />
                        </TabsContent>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    )
}

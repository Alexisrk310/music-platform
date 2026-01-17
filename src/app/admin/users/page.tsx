"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Users, Search, MoreHorizontal, UserCog, UserMinus, UserCheck, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const supabase = createClient()

    const fetchUsers = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false })

        if (!error && data) {
            setUsers(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const handleUpdateRole = async (userId: string, currentRole: string) => {
        const roles = ['USER', 'ARTIST', 'ADMIN']
        const nextRole = roles[(roles.indexOf(currentRole) + 1) % roles.length]

        const { error } = await (supabase as any)
            .from('profiles')
            .update({ role: nextRole })
            .eq('id', userId)

        if (!error) {
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: nextRole } : u))
        }
    }

    const filteredUsers = users.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="p-10 pb-20 space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-2">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                        <Users className="h-10 w-10 text-violet-platinum drop-shadow-lg" /> Gestión de Usuarios
                    </h1>
                    <p className="text-muted-foreground text-lg italic tracking-wide">Administra el acceso y roles de la comunidad.</p>
                </div>
                <div className="relative w-full lg:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-violet-platinum-light transition-colors" />
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 h-14 rounded-2xl bg-white/5 border-white/10 glass-dark focus:border-violet-platinum transition-all"
                        placeholder="Buscar por nombre, correo o ID..."
                    />
                </div>
            </div>

            <Card className="glass-dark border-white/10 overflow-hidden shadow-2xl">
                <CardHeader className="bg-white/5 border-b border-white/5 py-8 px-8">
                    <CardTitle className="text-3xl font-black tracking-tight">Directorio de Usuarios</CardTitle>
                    <CardDescription className="text-base italic">Gestiona los permisos y el estado de los {users.length} miembros registrados.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/2 border-b border-white/5">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Usuario</th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Rol</th>
                                        <th className="px-6 py-4 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <tr key={i}>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <Skeleton className="h-10 w-10 rounded-full" />
                                                    <div className="space-y-2">
                                                        <Skeleton className="h-4 w-32" />
                                                        <Skeleton className="h-3 w-24" />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <Skeleton className="h-5 w-16" />
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Skeleton className="h-9 w-9 rounded-lg" />
                                                    <Skeleton className="h-9 w-9 rounded-lg" />
                                                    <Skeleton className="h-9 w-9 rounded-lg" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/2 border-b border-white/5">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Usuario</th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase text-muted-foreground tracking-widest">Rol</th>
                                        <th className="px-6 py-4 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-white/2 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <Avatar className="h-10 w-10 border border-white/10">
                                                        <AvatarImage src={user.avatar_url} />
                                                        <AvatarFallback>{(user.full_name || "U")[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-bold group-hover:text-violet-platinum-light transition-colors">{user.full_name || "Sin nombre"}</p>
                                                        <p className="text-xs text-muted-foreground italic">@{user.username || "sin_usuario"}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <Badge variant="outline" className={cn(
                                                    "font-black tracking-widest text-[10px] px-2 uppercase",
                                                    user.role === "ADMIN" ? "border-violet-platinum text-violet-platinum-light" :
                                                        user.role === "ARTIST" ? "border-blue-400 text-blue-300" :
                                                            "border-white/20 text-muted-foreground"
                                                )}>
                                                    {user.role}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        onClick={() => handleUpdateRole(user.id, user.role)}
                                                        variant="ghost" size="icon" className="h-9 w-9 hover:text-violet-platinum-light"
                                                    >
                                                        <UserCog className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-red-400">
                                                        <UserMinus className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-9 w-9">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={3}>
                                                <EmptyState
                                                    icon={Users}
                                                    title="Sin usuarios"
                                                    description="No se encontraron coincidencias."
                                                    className="py-12 opacity-60"
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

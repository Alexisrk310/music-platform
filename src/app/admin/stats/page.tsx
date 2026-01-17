"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BarChart3, TrendingUp, UserPlus, PlayCircle, Clock, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function AdminStatsPage() {
    const mainStats = [
        { label: "Nuevos Usuarios", value: "+245", trend: "+12%", description: "Últimos 30 días", icon: UserPlus, color: "text-blue-400" },
        { label: "Reproducciones Totales", value: "4.2M", trend: "+8.5%", description: "Impacto mensual", icon: PlayCircle, color: "text-violet-platinum-light" },
        { label: "Tiempo de Escucha", value: "128k hrs", trend: "+15%", description: "Engagement de comunidad", icon: Clock, color: "text-emerald-400" },
    ]

    return (
        <div className="p-10 pb-20 space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-2">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                        <BarChart3 className="h-10 w-10 text-violet-platinum drop-shadow-lg" /> Analíticas de Plataforma
                    </h1>
                    <p className="text-muted-foreground text-lg italic tracking-wide">Métricas críticas de crecimiento y rendimiento.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="h-12 border-white/10 bg-white/5 rounded-xl font-bold">
                        <Calendar className="mr-2 h-4 w-4" /> Últimos 30 días
                    </Button>
                    <Button className="h-12 bg-violet-platinum rounded-xl font-bold glow-violet">
                        Exportar Reporte
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {mainStats.map((stat, i) => (
                    <Card key={i} className="glass-dark border-white/10 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <stat.icon className="h-16 w-16" />
                        </div>
                        <CardContent className="p-8 space-y-2">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">{stat.label}</p>
                            <h3 className="text-4xl font-black">{stat.value}</h3>
                            <div className="flex items-center gap-2 pt-2">
                                <Badge className="bg-emerald-500/10 text-emerald-400 border-none font-bold text-[10px]">{stat.trend}</Badge>
                                <span className="text-xs text-muted-foreground italic">{stat.description}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="glass-dark border-white/10 overflow-hidden min-h-[400px]">
                    <CardHeader className="bg-white/5 border-b border-white/5 py-8">
                        <CardTitle className="flex items-center gap-3 text-3xl font-black tracking-tight">
                            <TrendingUp className="h-7 w-7 text-violet-platinum-light" />
                            <span>Crecimiento de Usuarios</span>
                        </CardTitle>
                        <CardDescription className="text-base">Métricas mensuales de adquisición y retención de miembros.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-12 flex items-center justify-center">
                        <div className="text-muted-foreground/30 text-center italic">
                            <BarChart3 className="h-24 w-24 mx-auto mb-4 opacity-10" />
                            Visualización de Gráfico de Líneas (Próximamente)
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-dark border-white/10 overflow-hidden min-h-[400px]">
                    <CardHeader className="bg-white/5 border-b border-white/5 py-8">
                        <CardTitle className="text-3xl font-black tracking-tight">Artistas Populares</CardTitle>
                        <CardDescription className="text-base">Impacto y resonancia de los creadores este mes.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-white/5">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="p-6 flex items-center justify-between hover:bg-white/2 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-gray-800" />
                                        <div>
                                            <h4 className="font-bold">Artista de Éxito #{i}</h4>
                                            <p className="text-xs text-muted-foreground">1.{6 - i}M reproducciones totales</p>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="border-violet-platinum/30 text-violet-platinum-light">TOP 0{i}</Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

function Button({ children, className, variant = "primary" }: { children: React.ReactNode, className?: string, variant?: "primary" | "outline" }) {
    const base = "inline-flex items-center justify-center transition-all disabled:opacity-50"
    const variants = {
        primary: "bg-violet-platinum text-white hover:bg-violet-platinum-light",
        outline: "border border-white/10 hover:bg-white/5 text-white"
    }
    return <button className={`${base} ${variants[variant]} ${className}`}>{children}</button>
}

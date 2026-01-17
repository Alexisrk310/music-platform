"use client"

import React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Shield, Users, Music, TriangleAlert, BarChart3, AppWindow, ChevronRight, TrendingUp } from "lucide-react"

export default function AdminDashboard() {
    const panels = [
        { title: "Usuarios", description: "Gestión de roles y accesos.", icon: Users, href: "/admin/users", count: "8.2k", color: "text-blue-400" },
        { title: "Moderación", description: "Revisión de contenido pendiente.", icon: Music, href: "/admin/songs", count: "12", color: "text-orange-400" },
        { title: "Estadísticas", description: "Analíticas de crecimiento.", icon: BarChart3, href: "/admin/stats", count: "+12%", color: "text-violet-platinum-light" },
        { title: "Sistema", description: "Configuración y seguridad.", icon: AppWindow, href: "/admin/settings", count: "OK", color: "text-emerald-400" },
    ]

    return (
        <div className="p-10 pb-20 space-y-12 animate-in fade-in duration-700">
            <div className="space-y-1 px-2">
                <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                    <Shield className="h-10 w-10 text-violet-platinum drop-shadow-lg" /> Centro de Control
                </h1>
                <p className="text-muted-foreground text-lg italic tracking-wide">Vista general del ecosistema Violet Platinum.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {panels.map((panel, i) => (
                    <Link key={i} href={panel.href} className="group">
                        <Card className="glass-dark border-white/10 hover:border-violet-platinum/30 transition-all h-full overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                <panel.icon className="h-20 w-20" />
                            </div>
                            <CardContent className="p-8 flex flex-col h-full">
                                <div className={`h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 ${panel.color}`}>
                                    <panel.icon className="h-6 w-6" />
                                </div>
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-black">{panel.title}</h3>
                                        <Badge variant="outline" className="border-white/10 font-mono">{panel.count}</Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm italic leading-relaxed">{panel.description}</p>
                                </div>
                                <div className="mt-8 flex items-center gap-2 text-violet-platinum-light font-bold text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    Abrir Panel <ChevronRight className="h-3 w-3" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
                <Card className="lg:col-span-2 glass-dark border-white/10">
                    <CardHeader className="bg-white/5 border-b border-white/5">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-emerald-400" /> Rendimiento en Tiempo Real
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-12 flex flex-col items-center justify-center">
                        <div className="text-center space-y-4">
                            <div className="text-7xl font-black text-gradient">99.98%</div>
                            <div className="text-muted-foreground uppercase tracking-widest font-bold text-xs">Uptime del Sistema</div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-dark border-white/10 overflow-hidden">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TriangleAlert className="h-5 w-5 text-red-400" /> Alertas Críticas
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-white/5">
                            {[1, 2].map(i => (
                                <div key={i} className="p-6 flex items-start gap-4 hover:bg-white/2 transition-colors">
                                    <div className="h-2 w-2 rounded-full bg-red-500 mt-2 flex-shrink-0 animate-pulse" />
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold">Uso de almacenamiento al {80 + i}%</p>
                                        <p className="text-xs text-muted-foreground italic">Revisa los límites de S3 pronto.</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 text-center border-t border-white/5">
                            <Button variant="ghost" className="text-muted-foreground hover:text-white text-xs font-bold uppercase tracking-widest">Ver todos los logs</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

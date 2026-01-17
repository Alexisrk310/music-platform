"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { AppWindow, Shield, Database, Globe, Bell, Save, AlertTriangle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

export default function AdminSettingsPage() {
    return (
        <div className="p-10 pb-20 space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-2">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                        <AppWindow className="h-10 w-10 text-violet-platinum drop-shadow-lg" /> Configuración del Sistema
                    </h1>
                    <p className="text-muted-foreground text-lg italic tracking-wide">Control global sobre la infraestructura y el ecosistema.</p>
                </div>
                <Button className="h-14 px-8 bg-violet-platinum rounded-2xl font-black text-lg glow-violet">
                    <Save className="mr-2 h-5 w-5" /> GUARDAR TODO
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="glass-dark border-white/10 overflow-hidden shadow-2xl">
                        <CardHeader className="bg-white/5 border-b border-white/5 py-8">
                            <CardTitle className="text-3xl flex items-center gap-3">
                                <Globe className="h-7 w-7 text-violet-platinum" />
                                <span>Parámetros Globales</span>
                            </CardTitle>
                            <CardDescription className="text-base">Configuración crítica del servidor y visibilidad del ecosistema.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-10">
                            <div className="flex items-center justify-between p-6 rounded-[24px] bg-white/2 border border-white/5 hover:bg-white/5 transition-colors">
                                <div className="space-y-1">
                                    <Label className="text-xl font-black">Modo Mantenimiento</Label>
                                    <p className="text-sm text-muted-foreground italic">Desactiva el acceso público para realizar cambios estructurales.</p>
                                </div>
                                <Switch />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <Label htmlFor="max_upload" className="text-violet-platinum-light uppercase text-[10px] font-black tracking-[0.3em] pl-1">Límite de Carga (MB)</Label>
                                    <Input id="max_upload" defaultValue="100" className="bg-white/5 border-white/10 h-14 rounded-2xl focus-visible:ring-violet-platinum text-lg font-bold" />
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="system_name" className="text-violet-platinum-light uppercase text-[10px] font-black tracking-[0.3em] pl-1">Nombre del Ecosistema</Label>
                                    <Input id="system_name" defaultValue="Violet Platinum" className="bg-white/5 border-white/10 h-14 rounded-2xl focus-visible:ring-violet-platinum text-lg font-bold" />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="api_endpoint" className="text-violet-platinum-light uppercase text-[10px] font-black tracking-[0.3em] pl-1">API Endpoint Oficial</Label>
                                <Input id="api_endpoint" defaultValue="https://api.violetplatinum.music" className="bg-white/5 border-white/10 h-14 rounded-2xl focus-visible:ring-violet-platinum font-mono text-sm" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-dark border-white/10 overflow-hidden shadow-xl border-red-500/10">
                        <CardHeader className="bg-white/5 border-b border-white/5 py-6">
                            <CardTitle className="flex items-center gap-2 text-red-400 font-black tracking-tight">
                                <AlertTriangle className="h-5 w-5" /> Zona de Peligro
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-8 p-8 rounded-[32px] border border-red-500/20 bg-red-500/5 transition-all hover:bg-red-500-[0.07]">
                                <div className="space-y-2">
                                    <h4 className="font-black text-red-400 text-xl tracking-tight">Reiniciar Estadísticas</h4>
                                    <p className="text-sm text-red-300/60 italic leading-relaxed">Esta acción es irreversible. Se borrarán todos los contadores de reproducciones y tendencias globales.</p>
                                </div>
                                <Button className="bg-red-500 hover:bg-red-600 text-white font-black px-10 h-14 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-all">
                                    BORRAR DATOS
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-8">
                    <Card className="glass-dark border-white/10 shadow-lg overflow-hidden">
                        <CardHeader className="bg-white/5 border-b border-white/5">
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <Shield className="h-5 w-5 text-violet-platinum" />
                                <span>Seguridad</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-3">
                            {[
                                { label: "Validación de Email", active: true },
                                { label: "2FA para Artistas", active: false },
                                { label: "Registro Abierto", active: true },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group">
                                    <span className="font-bold text-white/70 group-hover:text-white transition-colors tracking-tight">{item.label}</span>
                                    <Switch checked={item.active} />
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="glass-dark border-white/10 shadow-lg overflow-hidden">
                        <CardHeader className="bg-white/5 border-b border-white/5">
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <Database className="h-5 w-5 text-violet-platinum" />
                                <span>Almacenamiento</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <div className="space-y-4">
                                <div className="flex justify-between items-end px-1">
                                    <span className="text-xs text-muted-foreground font-black uppercase tracking-widest">S3 / CDN Usage</span>
                                    <span className="font-black text-2xl text-violet-platinum-light tracking-tighter">84%</span>
                                </div>
                                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden p-0.5 border border-white/5">
                                    <div className="h-full bg-gradient-to-r from-violet-platinum to-indigo-500 rounded-full shadow-[0_0_15px_rgba(111,99,246,0.3)]" style={{ width: '84%' }} />
                                </div>
                            </div>
                            <Button variant="outline" className="w-full border-white/10 h-14 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-violet-platinum/10 hover:border-violet-platinum/20 transition-all">
                                LIMPIAR CACHE GLOBAL
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

function Switch({ checked = false }: { checked?: boolean }) {
    return (
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked={checked} className="sr-only peer" />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-platinum"></div>
        </label>
    )
}

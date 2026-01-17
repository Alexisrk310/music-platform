"use client"

import { useState, useRef } from "react"
import { Music, Upload, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient, Database } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function UploadPage() {
    const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")
    const [errorMessage, setErrorMessage] = useState("")
    const [title, setTitle] = useState("")
    const [credits, setCredits] = useState("")
    const [genre, setGenre] = useState("")
    const [description, setDescription] = useState("")
    const [audioFile, setAudioFile] = useState<File | null>(null)
    const [coverFile, setCoverFile] = useState<File | null>(null)
    const [uploadProgress, setUploadProgress] = useState(0)

    const audioInputRef = useRef<HTMLInputElement>(null)
    const coverInputRef = useRef<HTMLInputElement>(null)

    const supabase = createClient()
    const router = useRouter()

    const handleUpload = async () => {
        if (!title || !audioFile) {
            setErrorMessage("El título y el archivo de audio son obligatorios.")
            setStatus("error")
            return
        }

        setStatus("uploading")
        setErrorMessage("")
        setUploadProgress(10)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("Debes iniciar sesión para subir música.")

            // 1. Check artist role
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single()

            const userRole = (profile as any)?.role

            if (userRole !== 'ARTIST' && userRole !== 'ADMIN') {
                throw new Error("No tienes permisos de artista para subir música.")
            }

            setUploadProgress(30)

            // 2. Upload Audio
            const audioExt = audioFile.name.split('.').pop()
            const audioPath = `${user.id}/${Date.now()}.${audioExt}`
            const { error: audioError, data: audioData } = await supabase.storage
                .from('songs')
                .upload(audioPath, audioFile)

            if (audioError) throw audioError
            setUploadProgress(60)

            // 3. Upload Cover (Optional)
            let coverUrl = null
            if (coverFile) {
                const coverExt = coverFile.name.split('.').pop()
                const coverPath = `${user.id}/${Date.now()}.${coverExt}`
                const { error: coverError, data: coverData } = await supabase.storage
                    .from('covers')
                    .upload(coverPath, coverFile)

                if (coverError) throw coverError

                const { data: { publicUrl } } = supabase.storage
                    .from('covers')
                    .getPublicUrl(coverPath)
                coverUrl = publicUrl
            }
            setUploadProgress(80)

            // Get Audio Public URL
            const { data: { publicUrl: audioUrl } } = supabase.storage
                .from('songs')
                .getPublicUrl(audioPath)

            // 4. Insert Record
            const { error: dbError } = await (supabase.from('songs') as any)
                .insert([{
                    title,
                    audio_url: audioUrl,
                    cover_url: coverUrl,
                    artist_id: user.id,
                    credits,
                    genre,
                    description,
                    status: 'PENDING'
                }])

            if (dbError) throw dbError

            setUploadProgress(100)
            setStatus("success")

            setTimeout(() => {
                router.push("/artist/dashboard")
            }, 2000)

        } catch (err: any) {
            setErrorMessage(err.message || "Error al subir la canción")
            setStatus("error")
        }
    }

    return (
        <div className="relative min-h-full overflow-hidden pb-20">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-platinum/5 blur-[120px] rounded-full -mr-64 -mt-64 animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-platinum/5 blur-[100px] rounded-full -ml-32 -mb-32" />

            <div className="p-12 lg:p-20 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Asymmetric Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 max-w-[1400px]">
                    <div className="space-y-4">
                        <Badge className="bg-violet-platinum text-white border-none px-4 py-1 rounded-full text-[10px] font-black tracking-[0.2em] uppercase">Estudio de Creación</Badge>
                        <h1 className="text-6xl lg:text-8xl font-black tracking-tighter text-white leading-[0.9]">
                            Lanza tu <br />
                            <span className="text-gradient">Legado.</span>
                        </h1>
                        <p className="text-muted-foreground text-xl italic max-w-md font-medium leading-relaxed">
                            Define el futuro del sonido. Tu próxima obra maestra comienza con un solo archivo.
                        </p>
                    </div>

                    <div className="hidden lg:block pb-4 text-right">
                        {status === "uploading" ? (
                            <div className="space-y-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light mb-1">Subiendo Frecuencias...</p>
                                <div className="h-1 w-48 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-violet-platinum transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                                </div>
                            </div>
                        ) : (
                            <div className="flex gap-12">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-1">Estado</p>
                                    <p className="text-violet-platinum-light font-bold">Listo para acción</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-1">Almacenamiento</p>
                                    <p className="text-white font-bold tracking-tight">Capacidad OK</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Asymmetric Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 max-w-[1500px]">
                    {/* Left Column: Form Details */}
                    <div className="lg:col-span-7 space-y-16">
                        {status === "error" && (
                            <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-4 animate-in slide-in-from-top-2">
                                <AlertCircle className="h-6 w-6 shrink-0" />
                                <p className="font-bold">{errorMessage}</p>
                            </div>
                        )}

                        {status === "success" && (
                            <div className="p-12 rounded-[40px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex flex-col items-center gap-6 text-center animate-in zoom-in duration-500">
                                <div className="h-20 w-20 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                    <CheckCircle className="h-10 w-10" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black tracking-tight text-white mb-2">¡Lanzamiento Iniciado!</h3>
                                    <p className="text-lg italic opacity-80 font-medium">Tu música está en camino a la red. Redirigiendo...</p>
                                </div>
                            </div>
                        )}

                        <section className={cn("space-y-8 transition-opacity duration-500", status === "success" && "opacity-20 pointer-events-none")}>
                            <div className="flex items-center gap-4">
                                <div className="h-px bg-white/10 flex-1" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">01 Esencia</span>
                            </div>

                            <div className="space-y-10 group transition-all duration-500 hover:translate-x-2">
                                <div className="space-y-3">
                                    <Label htmlFor="title" className="text-sm font-black uppercase tracking-widest text-violet-platinum-light/60 ml-1">Título de la Obra</Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="¿Cómo se llamará esta historia?"
                                        disabled={status === "uploading"}
                                        className="bg-transparent border-0 border-b-2 border-white/5 h-20 text-4xl font-black rounded-none focus-visible:ring-0 focus-visible:border-violet-platinum transition-all placeholder:text-white/10"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-3">
                                        <Label htmlFor="credits" className="text-sm font-black uppercase tracking-widest text-white/40 ml-1">Créditos y Colaboraciones</Label>
                                        <Input
                                            id="credits"
                                            value={credits}
                                            onChange={(e) => setCredits(e.target.value)}
                                            placeholder="Nombres que hicieron esto posible..."
                                            disabled={status === "uploading"}
                                            className="bg-white/5 border-white/5 h-14 rounded-2xl focus:border-violet-platinum transition-all px-6"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <Label htmlFor="genre" className="text-sm font-black uppercase tracking-widest text-white/40 ml-1">Género Dominante</Label>
                                        <Input
                                            id="genre"
                                            value={genre}
                                            onChange={(e) => setGenre(e.target.value)}
                                            placeholder="Electronic, Lo-fi, Indie..."
                                            disabled={status === "uploading"}
                                            className="bg-white/5 border-white/5 h-14 rounded-2xl focus:border-violet-platinum transition-all px-6"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label htmlFor="description" className="text-sm font-black uppercase tracking-widest text-white/40 ml-1">Narrativa de la pista</Label>
                                    <Textarea
                                        id="description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Cuéntanos el alma detrás de la música..."
                                        disabled={status === "uploading"}
                                        className="bg-white/5 border-white/5 min-h-[160px] rounded-3xl focus:border-violet-platinum transition-all px-6 py-4 resize-none leading-relaxed"
                                    />
                                </div>
                            </div>
                        </section>

                        <section className={cn("space-y-8 pt-8 transition-opacity duration-500", status === "success" && "opacity-20 pointer-events-none")}>
                            <div className="flex items-center gap-4">
                                <div className="h-px bg-white/10 flex-1" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">02 Frecuencias</span>
                            </div>

                            <input
                                type="file"
                                ref={audioInputRef}
                                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                                accept="audio/*"
                                className="hidden"
                            />

                            <div
                                onClick={() => audioInputRef.current?.click()}
                                className={cn(
                                    "relative group cursor-pointer transition-all",
                                    audioFile ? "border-violet-platinum/40" : ""
                                )}
                            >
                                <div className="absolute -inset-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light rounded-[32px] blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200" />
                                <div className={cn(
                                    "relative bg-white/5 border border-white/10 rounded-[30px] p-16 flex flex-col items-center justify-center gap-6 hover:bg-white/[0.07] transition-all duration-500 overflow-hidden",
                                    audioFile && "bg-violet-platinum/[0.03] border-violet-platinum/20"
                                )}>
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-violet-platinum/50 to-transparent" />

                                    <div className={cn(
                                        "h-24 w-24 rounded-3xl bg-violet-platinum/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-2xl shadow-violet-platinum/20",
                                        audioFile && "bg-violet-platinum text-white"
                                    )}>
                                        <Upload className={cn("h-10 w-10", audioFile ? "text-white" : "text-violet-platinum-light")} />
                                    </div>
                                    <div className="text-center space-y-2">
                                        <p className="font-black text-3xl tracking-tight">
                                            {audioFile ? audioFile.name : "Suelta tu sonido"}
                                        </p>
                                        <p className="text-sm text-muted-foreground italic font-medium opacity-60">WAV o MP3 de alta fidelidad. Máximo 100MB.</p>
                                    </div>

                                    {/* Visual waveform placeholder */}
                                    <div className="flex items-end gap-1 h-8 opacity-20 mt-4">
                                        {[1, 2, 3, 4, 3, 2, 5, 8, 4, 3, 6, 2, 4, 7, 3].map((h, i) => (
                                            <div key={i} className={cn("w-1 bg-white rounded-full transition-all duration-700", audioFile && "bg-violet-platinum scale-y-125")} style={{ height: `${h * 10}%` }} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Right Column: Visuals & Actions (Staggered) */}
                    <div className="lg:col-span-5 lg:pt-32 space-y-12">
                        <section className={cn("space-y-8 transition-opacity duration-500", status === "success" && "opacity-20 pointer-events-none")}>
                            <div className="flex items-center gap-4">
                                <div className="h-px bg-white/10 flex-1" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">03 Identidad</span>
                            </div>

                            <input
                                type="file"
                                ref={coverInputRef}
                                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                                accept="image/*"
                                className="hidden"
                            />

                            <div className="space-y-8">
                                <div
                                    onClick={() => coverInputRef.current?.click()}
                                    className="aspect-square w-full rounded-[40px] bg-white/5 border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 group cursor-pointer relative overflow-hidden transition-all duration-700 hover:border-violet-platinum/40 shadow-inner"
                                >
                                    {coverFile ? (
                                        <img
                                            src={URL.createObjectURL(coverFile)}
                                            className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-500"
                                            alt="Preview"
                                        />
                                    ) : (
                                        <>
                                            <div className="absolute inset-0 bg-violet-platinum/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <ImageIcon className="h-16 w-16 text-white/10 group-hover:text-violet-platinum group-hover:scale-110 transition-all duration-500" />
                                            <div className="text-center group-hover:translate-y-[-4px] transition-transform">
                                                <span className="text-sm font-black uppercase tracking-widest text-white/20 group-hover:text-white transition-colors">Visualizar Arte</span>
                                                <p className="text-[10px] text-white/20 font-bold mt-1">1400x1400 .JPG .PNG</p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="p-8 rounded-[32px] glass-dark border border-white/5 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-violet-platinum shadow-[0_0_8px_rgba(111,99,246,0.8)] animate-pulse" />
                                        <span className="text-xs font-black uppercase tracking-widest text-white/60">Contrato Virtual</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground leading-relaxed italic">
                                        Al subir, confirmas que posees el 100% de los derechos de este sonido. Violet Platinum respeta la propiedad intelectual.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <div className={cn("sticky top-12 pt-12 transition-all duration-500", status === "success" && "opacity-0 scale-95 pointer-events-none")}>
                            <Button
                                onClick={handleUpload}
                                disabled={status === "uploading"}
                                className="w-full h-24 bg-gradient-to-r from-violet-platinum to-violet-platinum-light hover:scale-[1.02] active:scale-95 transition-all font-black text-2xl tracking-tighter rounded-[32px] glow-violet shadow-2xl group overflow-hidden relative"
                            >
                                <span className="relative z-10 flex items-center gap-4">
                                    {status === "uploading" ? (
                                        <><Loader2 className="h-8 w-8 animate-spin" /> PROCESANDO...</>
                                    ) : (
                                        <>INICIAR LANZAMIENTO <CheckCircle className="h-8 w-8 group-hover:rotate-12 transition-transform" /></>
                                    )}
                                </span>
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
                            </Button>
                            <p className="text-center mt-6 text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Tiempo estimado: 2-3 min</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

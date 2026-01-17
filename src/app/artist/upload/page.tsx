"use client"

import { useState, useRef, useEffect } from "react"
import { Music, Upload, Image as ImageIcon, CheckCircle, AlertCircle, Loader2, ArrowRight, ArrowLeft, Plus, X, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

const GENRES = [
    "Pop", "Rock", "Hip-hop", "Trap", "Reggaeton", "Electronic", "Techno", "House",
    "Jazz", "Classical", "Blues", "Country", "Folk", "Indie", "Lo-fi", "Metal",
    "Punk", "R&B", "Soul", "Ambient", "Latin", "Salsa", "Bachata", "Cumbia",
    "Merengue", "Urban", "World", "Other"
]

interface Track {
    title: string;
    file: File | null;
}

export default function UploadPage() {
    const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")
    const [errorMessage, setErrorMessage] = useState("")

    // Step 1 states
    const [collaborators, setCollaborators] = useState<string[]>([""])
    const [genre, setGenre] = useState("")
    const [description, setDescription] = useState("")
    const [releaseType, setReleaseType] = useState<"single" | "album">("single")
    const [albumName, setAlbumName] = useState("")
    const [albumTitle, setAlbumTitle] = useState("") // Title for the single or the album

    // Step 2 states: Tracks
    const [tracks, setTracks] = useState<Track[]>([{ title: "", file: null }])

    // Step 3 states
    const [coverFile, setCoverFile] = useState<File | null>(null)

    const [uploadProgress, setUploadProgress] = useState(0)
    const [currentStep, setCurrentStep] = useState(1)

    const mainContainerRef = useRef<HTMLDivElement>(null)
    const coverInputRef = useRef<HTMLInputElement>(null)
    const trackInputRefs = useRef<(HTMLInputElement | null)[]>([])

    const supabase = createClient()
    const router = useRouter()

    // Auto-scroll logic
    useEffect(() => {
        const mainElement = document.querySelector('main');
        if (mainElement) {
            mainElement.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentStep])

    const handleUpload = async () => {
        // Validation
        const validTracks = tracks.filter(t => t.title && t.file)
        if (validTracks.length === 0) {
            setErrorMessage("Debes tener al menos una pista con título y archivo de audio.")
            setStatus("error")
            return
        }

        setStatus("uploading")
        setErrorMessage("")
        setUploadProgress(5)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("Debes iniciar sesión para subir música.")

            // 1. Check artist role
            const { data: profile } = await supabase
                .from('profiles')
                .select('role, id')
                .eq('id', user.id)
                .single()

            if (!profile) throw new Error("No se encontró el perfil de usuario.")

            const userRole = (profile as any)?.role
            if (userRole !== 'ARTIST' && userRole !== 'ADMIN') {
                throw new Error("No tienes permisos de artista para subir música.")
            }

            setUploadProgress(15)

            // 2. Handle Album (Find or Create)
            let albumId = null
            let finalAlbumTitle = releaseType === "album" ? albumName : albumTitle

            if (releaseType === "album") {
                const searchName = albumName.trim()
                const { data: existingAlbums } = await (supabase.from('albums') as any)
                    .select('id')
                    .eq('artist_id', user.id)
                    .ilike('title', searchName)
                    .limit(1)

                if (existingAlbums && existingAlbums.length > 0) {
                    albumId = existingAlbums[0].id
                } else {
                    const { data: newAlbum, error: albumCreateError } = await (supabase.from('albums') as any)
                        .insert([{
                            title: searchName,
                            artist_id: user.id,
                            description: description || `Álbum: ${searchName}`,
                            status: 'PENDING'
                        }])
                        .select('id')
                        .single()

                    if (albumCreateError) throw new Error(`Error creando el álbum: ${albumCreateError.message}`)
                    albumId = newAlbum.id
                }
            }

            setUploadProgress(30)

            // 3. Upload Cover
            let coverUrl = null
            if (coverFile) {
                const coverExt = coverFile.name.split('.').pop()
                const coverPath = `${user.id}/${Date.now()}_cover.${coverExt}`
                const { error: coverError } = await supabase.storage
                    .from('covers')
                    .upload(coverPath, coverFile)

                if (coverError) throw new Error(`Error subiendo portada: ${coverError.message}`)
                const { data: { publicUrl } } = supabase.storage.from('covers').getPublicUrl(coverPath)
                coverUrl = publicUrl
            }

            setUploadProgress(40)

            // 4. Upload Songs and Insert Records
            const totalTracks = validTracks.length
            const creditsString = collaborators.filter(c => c.trim() !== "").join(", ")

            for (let i = 0; i < totalTracks; i++) {
                const track = validTracks[i]
                const audioExt = track.file!.name.split('.').pop()
                const audioPath = `${user.id}/${Date.now()}_track_${i}.${audioExt}`

                // Upload Audio
                const { error: audioError } = await supabase.storage
                    .from('songs')
                    .upload(audioPath, track.file!)

                if (audioError) throw new Error(`Error subiendo pista "${track.title}": ${audioError.message}`)

                const { data: { publicUrl: audioUrl } } = supabase.storage.from('songs').getPublicUrl(audioPath)

                // Insert Song Record
                const songData = {
                    title: track.title,
                    audio_url: audioUrl,
                    cover_url: coverUrl,
                    artist_id: user.id,
                    credits: creditsString,
                    genre,
                    description,
                    status: 'PENDING',
                    album_id: albumId
                }

                const { error: dbError } = await (supabase.from('songs') as any).insert([songData])
                if (dbError) throw new Error(`Error guardando "${track.title}": ${dbError.message}`)

                // Update Progress incrementally
                setUploadProgress(40 + ((i + 1) / totalTracks) * 60)
            }

            setStatus("success")
            setTimeout(() => router.push("/artist/dashboard"), 2500)

        } catch (err: any) {
            console.error("Upload Error:", err)
            setErrorMessage(err.message || "Error al completar el lanzamiento")
            setStatus("error")
        }
    }

    const nextStep = () => {
        if (currentStep === 1) {
            if (releaseType === "single" && !albumTitle) {
                setErrorMessage("El título es obligatorio para continuar.")
                setStatus("error")
                return
            }
            if (releaseType === "album" && !albumName.trim()) {
                setErrorMessage("Debes asignar un nombre al álbum.")
                setStatus("error")
                return
            }
        }
        if (currentStep === 2) {
            const hasEmpty = tracks.some(t => !t.title || !t.file)
            if (hasEmpty) {
                setErrorMessage("Todas las pistas agregadas deben tener título y archivo de audio.")
                setStatus("error")
                return
            }
        }
        setErrorMessage("")
        setStatus("idle")
        setCurrentStep((prev) => Math.min(prev + 1, 3))
    }

    const prevStep = () => {
        setErrorMessage("")
        setStatus("idle")
        setCurrentStep((prev) => Math.max(prev - 1, 1))
    }

    // Collaborator handlers
    const addCollaborator = () => setCollaborators([...collaborators, ""])
    const updateCollaborator = (index: number, value: string) => {
        const newCollaborators = [...collaborators]
        newCollaborators[index] = value
        setCollaborators(newCollaborators)
    }
    const removeCollaborator = (index: number) => {
        if (collaborators.length > 1) {
            setCollaborators(collaborators.filter((_, i) => i !== index))
        }
    }

    // Track handlers
    const addTrack = () => setTracks([...tracks, { title: "", file: null }])
    const removeTrack = (index: number) => {
        if (tracks.length > 1) setTracks(tracks.filter((_, i) => i !== index))
    }
    const updateTrackTitle = (index: number, title: string) => {
        const newTracks = [...tracks]
        newTracks[index].title = title
        setTracks(newTracks)
    }
    const updateTrackFile = (index: number, file: File | null) => {
        const newTracks = [...tracks]
        newTracks[index].file = file
        setTracks(newTracks)
    }

    return (
        <div ref={mainContainerRef} className="relative min-h-full overflow-hidden pb-20">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-platinum/5 blur-[120px] rounded-full -mr-64 -mt-64 animate-pulse md:block hidden" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-violet-platinum/5 blur-[100px] rounded-full -ml-32 -mb-32 md:block hidden" />

            <div className="p-8 lg:p-20 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 max-w-[1400px]">
                    <div className="space-y-4">
                        <Badge className="bg-violet-platinum text-white border-none px-4 py-1 rounded-full text-[10px] font-black tracking-[0.2em] uppercase">Estudio de Creación</Badge>
                        <h1 className="text-5xl lg:text-8xl font-black tracking-tighter text-white leading-[0.9]">
                            {releaseType === 'single' ? 'Nuevo' : 'Mi'} <br />
                            <span className="text-gradient">{releaseType === 'single' ? 'Lanzamiento' : 'Colección'}</span>
                        </h1>
                        <p className="text-muted-foreground text-lg italic max-w-md font-medium leading-relaxed">
                            {releaseType === 'single'
                                ? "Tu próxima obra maestra comienza con un solo archivo."
                                : "Organiza tus tracks y define tu legado musical."}
                        </p>
                    </div>

                    <div className="hidden lg:block pb-4 text-right">
                        {status === "uploading" ? (
                            <div className="space-y-4">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light mb-1">
                                    Subiendo tracks ({uploadProgress.toFixed(0)}%)
                                </p>
                                <div className="h-1.5 w-64 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-violet-platinum transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                                </div>
                            </div>
                        ) : (
                            <div className="flex gap-12">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-1">Paso Actual</p>
                                    <p className="text-violet-platinum-light text-2xl font-bold">0{currentStep} <span className="text-white/10">/ 03</span></p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-1">Estado</p>
                                    <p className="text-white text-2xl font-bold tracking-tight">{status === "success" ? "Completado" : "Borrador"}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 max-w-[1500px]">
                    {/* Main Content Area */}
                    <div className="lg:col-span-12 xl:col-span-7 space-y-16">
                        {status === "error" && (
                            <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-4 animate-in slide-in-from-top-2">
                                <AlertCircle className="h-6 w-6 shrink-0" />
                                <div className="flex-1">
                                    <p className="font-bold">{errorMessage}</p>
                                    <p className="text-[10px] mt-1 opacity-60">Revisa la consola si el error persiste.</p>
                                </div>
                            </div>
                        )}

                        {status === "success" && (
                            <div className="p-12 rounded-[40px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex flex-col items-center gap-6 text-center animate-in zoom-in duration-500">
                                <div className="h-24 w-24 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                    <CheckCircle className="h-12 w-12" />
                                </div>
                                <div>
                                    <h3 className="text-4xl font-black tracking-tight text-white mb-2">¡Música en Vuelo!</h3>
                                    <p className="text-lg italic opacity-80 font-medium">Tus pistas se están procesando. Volviendo al dashboard...</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-32">
                            {/* STEP 01: Esencia */}
                            <motion.section
                                initial={false}
                                animate={{
                                    opacity: currentStep === 1 ? 1 : 0.1,
                                    filter: currentStep === 1 ? "blur(0px)" : "blur(12px)",
                                    scale: currentStep === 1 ? 1 : 0.98
                                }}
                                className={cn("space-y-12 transition-all duration-700", status === "success" && "opacity-0")}
                                inert={currentStep !== 1 ? true : undefined}
                            >
                                <div className="flex items-center gap-6">
                                    <span className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-sm font-black text-violet-platinum">01</span>
                                    <h2 className="text-2xl font-black uppercase tracking-widest text-white/40">Concepto & Esencia</h2>
                                    <div className="h-px bg-white/5 flex-1" />
                                </div>

                                <div className="space-y-12 pl-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                            <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light/60">Formato del Lanzamiento</Label>
                                            <RadioGroup
                                                value={releaseType}
                                                onValueChange={(val) => {
                                                    setReleaseType(val as any);
                                                    if (val === 'single') setTracks([{ title: albumTitle || "", file: tracks[0]?.file || null }])
                                                }}
                                                className="grid grid-cols-2 gap-4"
                                            >
                                                <div className={cn(
                                                    "relative flex items-center justify-center p-6 rounded-3xl border-2 transition-all cursor-pointer group",
                                                    releaseType === 'single' ? "border-violet-platinum bg-violet-platinum/10" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                                                )}>
                                                    <RadioGroupItem value="single" id="single" className="sr-only" />
                                                    <Label htmlFor="single" className="flex flex-col items-center gap-2 cursor-pointer">
                                                        <Music className={cn("h-6 w-6", releaseType === 'single' ? "text-violet-platinum" : "text-white/20")} />
                                                        <span className="font-bold text-sm">Sencillo</span>
                                                    </Label>
                                                </div>
                                                <div className={cn(
                                                    "relative flex items-center justify-center p-6 rounded-3xl border-2 transition-all cursor-pointer group",
                                                    releaseType === 'album' ? "border-violet-platinum bg-violet-platinum/10" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                                                )}>
                                                    <RadioGroupItem value="album" id="album" className="sr-only" />
                                                    <Label htmlFor="album" className="flex flex-col items-center gap-2 cursor-pointer">
                                                        <Badge variant="outline" className="h-6 w-6 p-0 flex items-center justify-center rounded-lg border-white/20">LP</Badge>
                                                        <span className="font-bold text-sm">Álbum</span>
                                                    </Label>
                                                </div>
                                            </RadioGroup>
                                        </div>

                                        {releaseType === "album" && (
                                            <div className="space-y-6 animate-in zoom-in-95 duration-500">
                                                <Label htmlFor="album-name" className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light/60">Nombre del Proyecto</Label>
                                                <Input
                                                    id="album-name"
                                                    value={albumName}
                                                    onChange={(e) => setAlbumName(e.target.value)}
                                                    placeholder="Ej: Renaissance, Ultra..."
                                                    className="bg-white/5 border-white/10 h-16 rounded-2xl focus:border-violet-platinum text-lg font-black"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-6">
                                        <Label htmlFor="main-title" className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-platinum-light/60">
                                            {releaseType === 'single' ? 'Título de la Pista' : 'Concepto General'}
                                        </Label>
                                        <Input
                                            id="main-title"
                                            value={albumTitle}
                                            onChange={(e) => {
                                                setAlbumTitle(e.target.value);
                                                if (releaseType === 'single') updateTrackTitle(0, e.target.value);
                                            }}
                                            placeholder={releaseType === 'single' ? "¿Cómo se llama este hit?" : "Breve nombre del concepto"}
                                            className="bg-transparent border-0 border-b-2 border-white/5 h-24 text-5xl font-black rounded-none focus-visible:ring-0 focus-visible:border-violet-platinum transition-all placeholder:text-white/10"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Colaboradores</Label>
                                                <Button variant="ghost" size="sm" onClick={addCollaborator} className="h-8 text-[10px] font-black uppercase bg-white/5 hover:bg-violet-platinum">
                                                    <Plus className="h-3 w-3 mr-2" /> Agregar
                                                </Button>
                                            </div>
                                            <div className="space-y-4 max-h-[180px] overflow-y-auto pr-4 custom-scrollbar">
                                                {collaborators.map((c, i) => (
                                                    <div key={i} className="flex gap-4 group">
                                                        <Input
                                                            value={c}
                                                            onChange={(e) => updateCollaborator(i, e.target.value)}
                                                            placeholder="Nombre del artista..."
                                                            className="bg-white/5 border-white/5 h-12 rounded-xl focus:border-violet-platinum transition-all"
                                                        />
                                                        {collaborators.length > 1 && (
                                                            <Button variant="ghost" size="icon" onClick={() => removeCollaborator(i)} className="shrink-0 text-white/10 hover:text-red-400">
                                                                <X className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Vibra & Género</Label>
                                            <Select onValueChange={setGenre} value={genre}>
                                                <SelectTrigger className="bg-white/5 border-white/10 h-14 w-full rounded-2xl px-6 text-white text-lg font-bold">
                                                    <SelectValue placeholder="Género..." />
                                                </SelectTrigger>
                                                <SelectContent className="bg-zinc-900 border-white/10 text-white">
                                                    {GENRES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Narrativa</Label>
                                        <Textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Cuenta la historia de este lanzamiento..."
                                            className="bg-white/5 border-white/10 min-h-[180px] rounded-[32px] focus:border-violet-platinum p-8 resize-none text-lg leading-relaxed"
                                        />
                                    </div>

                                    {currentStep === 1 && (
                                        <div className="flex justify-end pt-8">
                                            <Button onClick={nextStep} className="h-20 px-12 bg-white text-black hover:bg-violet-platinum hover:text-white transition-all rounded-3xl font-black uppercase text-xs tracking-widest flex items-center gap-4 group">
                                                Definir Pistas <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </motion.section>

                            {/* STEP 02: Frecuencias (Track List) */}
                            <motion.section
                                initial={false}
                                animate={{
                                    opacity: currentStep === 2 ? 1 : 0.1,
                                    filter: currentStep === 2 ? "blur(0px)" : "blur(12px)",
                                    scale: currentStep === 2 ? 1 : 0.98
                                }}
                                className={cn("space-y-12 transition-all duration-700", status === "success" && "opacity-0")}
                                inert={currentStep !== 2 ? true : undefined}
                            >
                                <div className="flex items-center gap-6">
                                    <span className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-sm font-black text-violet-platinum">02</span>
                                    <h2 className="text-2xl font-black uppercase tracking-widest text-white/40">Frecuencias ({tracks.length})</h2>
                                    <div className="h-px bg-white/5 flex-1" />
                                </div>

                                <div className="space-y-8 pl-4">
                                    {tracks.map((track, index) => (
                                        <div key={index} className="relative group p-8 rounded-[40px] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all duration-500">
                                            <div className="absolute -left-3 top-1/2 -translate-y-1/2 h-12 w-1 bg-violet-platinum rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />

                                            <div className="flex flex-col gap-8">
                                                <div className="flex items-center justify-between gap-6">
                                                    <div className="flex-1 space-y-4">
                                                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Nombre de la Pista</Label>
                                                        <Input
                                                            value={track.title}
                                                            onChange={(e) => updateTrackTitle(index, e.target.value)}
                                                            placeholder={`Track #${index + 1}`}
                                                            className="bg-transparent border-0 border-b border-white/10 h-12 text-2xl font-black p-0 focus-visible:ring-0 focus-visible:border-violet-platinum"
                                                        />
                                                    </div>
                                                    {tracks.length > 1 && (
                                                        <Button variant="ghost" size="icon" onClick={() => removeTrack(index)} className="text-white/10 hover:text-red-500 hover:bg-red-500/10">
                                                            <Trash2 className="h-5 w-5" />
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <div
                                                        onClick={() => trackInputRefs.current[index]?.click()}
                                                        className={cn(
                                                            "flex-1 h-32 rounded-3xl border-2 border-dashed border-white/5 flex items-center justify-center cursor-pointer transition-all hover:border-violet-platinum/40",
                                                            track.file && "border-violet-platinum/40 bg-violet-platinum/5"
                                                        )}
                                                    >
                                                        <input
                                                            type="file"
                                                            accept="audio/*"
                                                            className="hidden"
                                                            ref={el => { trackInputRefs.current[index] = el; }}
                                                            onChange={(e) => updateTrackFile(index, e.target.files?.[0] || null)}
                                                        />
                                                        {track.file ? (
                                                            <div className="flex items-center gap-4 text-violet-platinum">
                                                                <CheckCircle className="h-6 w-6" />
                                                                <span className="font-black text-sm uppercase max-w-[200px] truncate">{track.file.name}</span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-center gap-2 opacity-20">
                                                                <Upload className="h-8 w-8" />
                                                                <span className="text-[10px] font-black uppercase">Archivo de Audio</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {releaseType === 'album' && (
                                        <Button
                                            onClick={addTrack}
                                            variant="outline"
                                            className="w-full h-20 rounded-[30px] border-dashed border-2 border-white/5 hover:border-violet-platinum/40 hover:bg-violet-platinum/5 transition-all group"
                                        >
                                            <Plus className="h-6 w-6 mr-4 group-hover:rotate-90 transition-transform" />
                                            <span className="font-black uppercase text-xs tracking-widest italic">Añadir otra pista</span>
                                        </Button>
                                    )}

                                    {currentStep === 2 && (
                                        <div className="flex justify-between pt-12">
                                            <Button onClick={prevStep} className="h-16 px-12 rounded-3xl border border-white/10 hover:bg-white/5 font-black uppercase text-xs">
                                                <ArrowLeft className="h-4 w-4 mr-4" /> Volver
                                            </Button>
                                            <Button onClick={nextStep} className="h-20 px-16 bg-white text-black hover:bg-violet-platinum hover:text-white transition-all rounded-3xl font-black uppercase text-xs tracking-widest flex items-center gap-4 group">
                                                Visualizar Identidad <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </motion.section>
                        </div>
                    </div>

                    {/* Left Column: Visuals & Submission (Always at Step 03 level) */}
                    <div className="lg:col-span-12 xl:col-span-5 relative">
                        <motion.section
                            initial={false}
                            animate={{
                                opacity: currentStep === 3 ? 1 : 0.1,
                                filter: currentStep === 3 ? "blur(0px)" : "blur(12px)",
                                scale: currentStep === 3 ? 1 : 0.98
                            }}
                            className="space-y-12 lg:sticky lg:top-12"
                            inert={currentStep !== 3 ? true : undefined}
                        >
                            <div className="flex items-center gap-6">
                                <span className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-sm font-black text-violet-platinum">03</span>
                                <h2 className="text-2xl font-black uppercase tracking-widest text-white/40">Identidad Visual</h2>
                            </div>

                            <input type="file" ref={coverInputRef} accept="image/*" className="hidden" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />

                            <div className="space-y-12">
                                <div
                                    onClick={() => currentStep === 3 && coverInputRef.current?.click()}
                                    className="aspect-square w-full rounded-[60px] bg-white/5 border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-6 group cursor-pointer relative overflow-hidden transition-all duration-700 hover:border-violet-platinum/60 shadow-inner"
                                >
                                    {coverFile ? (
                                        <>
                                            <img src={URL.createObjectURL(coverFile)} className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-700" alt="Cover Preview" />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
                                                <ImageIcon className="h-12 w-12 text-white" />
                                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Reemplazar Arte</span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="absolute inset-0 bg-violet-platinum/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <ImageIcon className="h-20 w-20 text-white/5 group-hover:text-violet-platinum group-hover:scale-110 group-hover:rotate-6 transition-all duration-700" />
                                            <div className="text-center group-hover:translate-y-[-8px] transition-transform">
                                                <span className="text-xl font-black uppercase tracking-[0.2em] text-white/10 group-hover:text-white transition-colors">Subir Portada</span>
                                                <p className="text-[10px] text-white/10 font-bold mt-2 uppercase tracking-widest">1400x1400 .JPG .PNG</p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="p-10 rounded-[40px] glass-dark border border-white/5 space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-3 w-3 rounded-full bg-violet-platinum shadow-[0_0_15px_rgba(111,99,246,1)] animate-pulse" />
                                        <span className="text-xs font-black uppercase tracking-[0.2em] text-white/60">Verificación de Autor</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground leading-relaxed italic font-medium opacity-60">
                                        Confirmas la propiedad legal de este material. Cualquier infracción resultará en la eliminación permanente del perfil.
                                    </p>
                                </div>

                                {currentStep === 3 && (
                                    <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-1000">
                                        <Button
                                            onClick={handleUpload}
                                            disabled={status === "uploading"}
                                            className="w-full h-28 bg-white text-black hover:bg-violet-platinum hover:text-white transition-all font-black text-3xl tracking-tighter rounded-[40px] shadow-2xl group relative overflow-hidden active:scale-95"
                                        >
                                            <span className="relative z-10 flex items-center justify-center gap-6">
                                                {status === "uploading" ? (
                                                    <><Loader2 className="h-10 w-10 animate-spin" /> PROCESANDO...</>
                                                ) : (
                                                    <>LANZAR AHORA <CheckCircle className="h-10 w-10 group-hover:rotate-12 transition-transform" /></>
                                                )}
                                            </span>
                                        </Button>

                                        <Button onClick={prevStep} disabled={status === "uploading"} className="w-full h-16 rounded-3xl border border-white/5 hover:bg-white/5 font-black uppercase text-xs tracking-widest text-white/20 hover:text-white">
                                            Revisar Tracks
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </motion.section>
                    </div>
                </div>
            </div>
        </div>
    )
}

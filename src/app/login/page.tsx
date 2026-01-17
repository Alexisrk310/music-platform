"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { LogIn, Github, Mail, User, Music as MusicIcon, Hash, Type } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [fullName, setFullName] = useState("")
    const [username, setUsername] = useState("")
    const [role, setRole] = useState("USER")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()
    const router = useRouter()

    const translateError = (error: string) => {
        const errors: Record<string, string> = {
            "missing email or phone": "Falta el correo electrónico o el teléfono",
            "Invalid login credentials": "Credenciales de inicio de sesión inválidas",
            "User already registered": "El usuario ya está registrado",
            "Password should be at least 6 characters": "La contraseña debe tener al menos 6 caracteres",
            "Email not confirmed": "Correo electrónico no confirmado",
            "Signup disabled": "El registro está deshabilitado",
            "Invalid email structure": "Estructura de correo electrónico inválida",
            "Database error saving new user": "Error en la base de datos al guardar el usuario",
        }
        return errors[error] || error
    }

    const handleAuth = async () => {
        setLoading(true)
        setError(null)

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (error) throw error
            } else {
                // Validation for signup
                if (!fullName.trim() || !username.trim()) {
                    throw new Error("Por favor completa todos los campos (Nombre y Usuario)")
                }

                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                        data: {
                            full_name: fullName,
                            username: username,
                            role: role,
                        }
                    },
                })
                if (error) throw error
                setError("¡Registro exitoso! Revisa tu correo para confirmar.")
                return
            }
            router.push("/")
            router.refresh()
        } catch (err: any) {
            setError(translateError(err.message || "Ocurrió un error inesperado"))
        } finally {
            setLoading(false)
        }
    }

    const handleSocialAuth = async (provider: 'github' | 'google') => {
        await supabase.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
    }

    return (
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-violet-platinum/5 via-transparent to-transparent">
            <Card className="glass-dark border-white/10 w-full max-w-md mx-auto overflow-hidden animate-in fade-in zoom-in duration-500">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-platinum to-violet-platinum-light" />
                <CardHeader className="space-y-1 pb-8">
                    <CardTitle className="text-3xl font-black text-center tracking-tight">
                        {isLogin ? "Bienvenido de nuevo" : "Crea tu cuenta"}
                    </CardTitle>
                    <CardDescription className="text-center text-muted-foreground italic">
                        {isLogin ? "Inicia sesión para tu experiencia musical premium" : "Únete a la comunidad de Violet Platinum"}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {error && (
                        <div className={`p-4 rounded-xl text-sm font-bold text-center ${error.includes("exitoso") ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                            {error}
                        </div>
                    )}

                    {!isLogin && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="fullName" className="flex items-center gap-2">
                                    <Type className="h-4 w-4 text-violet-platinum-light" /> Nombre Completo
                                </Label>
                                <Input
                                    id="fullName"
                                    placeholder="Tu nombre completo"
                                    className="bg-white/5 border-white/10 focus:border-violet-platinum h-12 rounded-xl"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="username" className="flex items-center gap-2">
                                    <Hash className="h-4 w-4 text-violet-platinum-light" /> Nombre de Usuario
                                </Label>
                                <Input
                                    id="username"
                                    placeholder="nombre_usuario"
                                    className="bg-white/5 border-white/10 focus:border-violet-platinum h-12 rounded-xl"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-bold text-white/50 mb-2 block">¿Qué describe mejor tu propósito?</Label>
                                <RadioGroup
                                    defaultValue="USER"
                                    value={role}
                                    onValueChange={setRole}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    <div>
                                        <RadioGroupItem value="USER" id="role-user" className="peer sr-only" />
                                        <Label
                                            htmlFor="role-user"
                                            className="flex flex-col items-center justify-between rounded-xl border-2 border-white/5 bg-white/5 p-4 hover:bg-white/10 peer-data-[state=checked]:border-violet-platinum peer-data-[state=checked]:bg-violet-platinum/10 transition-all cursor-pointer"
                                        >
                                            <User className="mb-3 h-6 w-6 text-muted-foreground peer-data-[state=checked]:text-violet-platinum" />
                                            <span className="text-sm font-bold tracking-tight">Oyente</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="ARTIST" id="role-artist" className="peer sr-only" />
                                        <Label
                                            htmlFor="role-artist"
                                            className="flex flex-col items-center justify-between rounded-xl border-2 border-white/5 bg-white/5 p-4 hover:bg-white/10 peer-data-[state=checked]:border-violet-platinum peer-data-[state=checked]:bg-violet-platinum/10 transition-all cursor-pointer"
                                        >
                                            <MusicIcon className="mb-3 h-6 w-6 text-muted-foreground peer-data-[state=checked]:text-violet-platinum" />
                                            <span className="text-sm font-bold tracking-tight">Artista</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="email">Correo electrónico</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="correo@ejemplo.com"
                            className="bg-white/5 border-white/10 focus:border-violet-platinum h-12 rounded-xl"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Contraseña</Label>
                            {isLogin && (
                                <button className="text-xs text-violet-platinum-light hover:underline font-medium">¿Olvidaste tu contraseña?</button>
                            )}
                        </div>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            className="bg-white/5 border-white/10 focus:border-violet-platinum h-12 rounded-xl"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <Button
                        onClick={handleAuth}
                        disabled={loading}
                        className="w-full h-12 rounded-xl bg-violet-platinum hover:bg-violet-platinum-light glow-violet font-bold text-lg transition-all"
                    >
                        {loading ? (
                            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>{isLogin ? <LogIn className="mr-2 h-5 w-5" /> : null} {isLogin ? "Iniciar Sesión" : "Registrarse"}</>
                        )}
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/5" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-[#13131C] px-2 text-muted-foreground">O continúa con</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Button onClick={() => handleSocialAuth('github')} variant="outline" className="h-12 border-white/10 hover:bg-white/5 rounded-xl">
                            <Github className="mr-2 h-5 w-5" /> Github
                        </Button>
                        <Button onClick={() => handleSocialAuth('google')} variant="outline" className="h-12 border-white/10 hover:bg-white/5 rounded-xl">
                            <Mail className="mr-2 h-5 w-5" /> Google
                        </Button>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-wrap items-center justify-center pb-8">
                    <p className="text-sm text-muted-foreground">
                        {isLogin ? "¿No tienes una cuenta?" : "¿Ya tienes una cuenta?"}{" "}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-violet-platinum-light font-bold hover:underline"
                        >
                            {isLogin ? "Regístrate" : "Inicia Sesión"}
                        </button>
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}

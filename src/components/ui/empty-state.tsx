import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
    icon?: LucideIcon
    title: string
    description?: string
    className?: string
}

export function EmptyState({ icon: Icon, title, description, className }: EmptyStateProps) {
    return (
        <div className={cn(
            "flex flex-col items-center justify-center py-20 px-6 text-center space-y-4 animate-in fade-in duration-700",
            className
        )}>
            {Icon && (
                <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center border border-white/5 shadow-xl mb-2 group-hover:scale-110 transition-transform duration-500">
                    <Icon className="h-10 w-10 text-white/20" />
                </div>
            )}
            <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tight text-white/80">{title}</h3>
                {description && (
                    <p className="text-muted-foreground text-sm italic font-medium max-w-[250px] mx-auto">
                        {description}
                    </p>
                )}
            </div>
            {/* Minimalist decorative element */}
            <div className="h-px w-12 bg-gradient-to-r from-transparent via-white/10 to-transparent pt-4" />
        </div>
    )
}

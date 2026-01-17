"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { X, Music, GripVertical, Play } from "lucide-react"
import { useMusic } from "@/context/MusicContext"
import { cn } from "@/lib/utils"
import { Reorder, useDragControls } from "framer-motion"
import { useState, useEffect } from "react"
import { Song } from "@/context/MusicContext"

interface QueueModalProps {
    isOpen: boolean
    onClose: () => void
}

export function QueueModal({ isOpen, onClose }: QueueModalProps) {
    const { queue, currentIndex, removeFromQueue, playSong, reorderQueue } = useMusic()
    const [items, setItems] = useState<Song[]>([])

    // Sync local state with global queue, focusing on upcoming songs
    useEffect(() => {
        if (queue.length > 0) {
            setItems(queue.slice(currentIndex + 1))
        } else {
            setItems([])
        }
    }, [queue, currentIndex])

    const handleReorder = (newItems: Song[]) => {
        setItems(newItems)
        reorderQueue(newItems)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-black/90 border border-white/10 text-white backdrop-blur-xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold tracking-tight">Cola de Reproducción</DialogTitle>
                    <DialogDescription className="text-white/40">
                        Arrastra para reordenar o click para reproducir
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="h-[60vh] pr-4 mt-4">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-white/20 gap-4">
                            <Music className="h-10 w-10" />
                            <p className="text-sm font-medium">La cola está vacía</p>
                        </div>
                    ) : (
                        <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-2">
                            {items.map((song) => {
                                let isDragging = false
                                let dragStartTime = 0

                                return (
                                    <Reorder.Item key={song.id} value={song}>
                                        <div
                                            className="flex items-center gap-3 group p-3 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/5 cursor-pointer select-none relative"
                                            onPointerDown={(e) => {
                                                // Only track for non-grip clicks
                                                if (!(e.target as HTMLElement).closest('.drag-handle')) {
                                                    isDragging = false
                                                    dragStartTime = Date.now()
                                                }
                                            }}
                                            onPointerMove={() => {
                                                isDragging = true
                                            }}
                                            onClick={(e) => {
                                                const clickDuration = Date.now() - dragStartTime
                                                // Only play if it was a quick click (not a drag)
                                                if (!isDragging && clickDuration < 200) {
                                                    playSong(song)
                                                }
                                                isDragging = false
                                            }}
                                        >
                                            <div
                                                className="drag-handle cursor-grab active:cursor-grabbing text-white/20 hover:text-white/60 p-1"
                                                onPointerDown={(e) => {
                                                    e.stopPropagation()
                                                    isDragging = true
                                                }}
                                            >
                                                <GripVertical className="h-4 w-4" />
                                            </div>

                                            <div className="h-10 w-10 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-900 flex items-center justify-center border border-white/5 relative group/img">
                                                {song.cover_url ? (
                                                    <img src={song.cover_url} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <Music className="h-4 w-4 text-white" />
                                                )}
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <Play className="h-4 w-4 text-white fill-current" />
                                                </div>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate text-white/90 group-hover:text-white">{song.title}</p>
                                                <p className="text-[10px] text-white/40 font-black uppercase tracking-widest truncate">
                                                    {song.profiles?.full_name || song.profiles?.username || "Artista"}
                                                </p>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    removeFromQueue(song.id)
                                                }}
                                                className="h-8 w-8 text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-white/10"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </Reorder.Item>
                                )
                            })}
                        </Reorder.Group>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

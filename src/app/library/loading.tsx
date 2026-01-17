import { Skeleton } from "@/components/ui/skeleton"

export default function LibraryLoading() {
    return (
        <div className="p-10 space-y-16 animate-pulse">
            {/* Minimalist Centered Header Skeleton */}
            <div className="flex flex-col items-center text-center space-y-4">
                <Skeleton className="h-12 w-64 rounded-xl" />
                <Skeleton className="h-6 w-48 rounded-lg" />
            </div>

            <div className="space-y-12">
                <div className="flex justify-center">
                    <Skeleton className="h-12 w-full max-w-2xl rounded-none" />
                </div>

                <div className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* Immersive Spotlight Skeleton */}
                        <Skeleton className="md:col-span-12 lg:col-span-5 h-[450px] rounded-[3rem]" />

                        {/* Playlist Tiles Skeleton */}
                        <div className="md:col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 self-center">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="h-[210px] rounded-[2.5rem]" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

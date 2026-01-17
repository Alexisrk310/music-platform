import { Skeleton } from "@/components/ui/skeleton"

export default function ProfileLoading() {
    return (
        <div className="flex flex-col animate-pulse pb-20">
            {/* Profile Header Banner Skeleton */}
            <div className="relative h-96 w-full bg-white/5">
                <div className="absolute bottom-0 left-0 w-full p-10 flex items-end gap-8">
                    <Skeleton className="h-44 w-44 rounded-full border-4 border-[#0A0A11]" />
                    <div className="flex-1 pb-2 space-y-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-16 w-64 rounded-xl" />
                            <Skeleton className="h-6 w-32 rounded-full" />
                        </div>
                        <div className="flex items-center gap-6">
                            <Skeleton className="h-6 w-32 rounded-md" />
                            <Skeleton className="h-6 w-32 rounded-md" />
                        </div>
                        <div className="flex items-center gap-4 pt-2">
                            <Skeleton className="h-12 w-32 rounded-xl" />
                            <Skeleton className="h-12 w-12 rounded-xl" />
                            <Skeleton className="h-12 w-12 rounded-xl" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Content Skeleton */}
            <div className="px-10 py-10 space-y-10">
                <Skeleton className="h-12 w-full max-w-md rounded-none border-b border-white/5" />

                <div className="space-y-6">
                    <Skeleton className="h-8 w-48 rounded-lg" />
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-3 overflow-hidden">
                                <Skeleton className="h-12 w-12 rounded-lg" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-5 w-1/2 rounded" />
                                    <Skeleton className="h-3 w-1/4 rounded" />
                                </div>
                                <Skeleton className="h-6 w-24 rounded" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

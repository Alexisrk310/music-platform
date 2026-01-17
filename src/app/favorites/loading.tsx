import { Skeleton } from "@/components/ui/skeleton"

export default function FavoritesLoading() {
    return (
        <div className="flex flex-col min-h-full">
            {/* Header Hero Skeleton */}
            <div className="h-[400px] relative p-10 flex items-end gap-10 bg-white/5">
                <Skeleton className="h-64 w-64 rounded-3xl" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-20 w-80 rounded-2xl" />
                    <Skeleton className="h-6 w-48 rounded-lg" />
                </div>
            </div>

            {/* Controls Bar Skeleton */}
            <div className="px-10 py-8 flex items-center gap-6">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-10 w-10 rounded-xl" />
            </div>

            {/* Songs List Skeleton */}
            <div className="px-10 pb-20 space-y-4">
                <Skeleton className="h-8 w-full rounded" />
                <div className="space-y-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Skeleton key={i} className="h-16 w-full rounded-xl" />
                    ))}
                </div>
            </div>
        </div>
    )
}

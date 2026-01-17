import { SongDiscoverySkeleton } from "@/components/music/SongDiscovery"
import { SongListSkeleton } from "@/components/music/SongList"
import { MaestrosSkeleton } from "@/components/music/Maestros"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
    return (
        <div className="p-10 pb-32 space-y-20">
            {/* Hero Skeleton */}
            <section className="relative h-[500px] w-full rounded-[3rem] overflow-hidden bg-white/5 border border-white/10 shadow-2xl">
                <div className="absolute inset-y-0 left-0 w-1/2 flex flex-col justify-center p-16 space-y-8">
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-32 rounded-full" />
                        <Skeleton className="h-24 w-full rounded-3xl" />
                        <Skeleton className="h-12 w-2/3 rounded-2xl" />
                    </div>
                    <div className="flex gap-6 pt-4">
                        <Skeleton className="h-14 w-40 rounded-2xl" />
                        <Skeleton className="h-14 w-40 rounded-2xl" />
                    </div>
                </div>
            </section>

            {/* Discover Section Skeleton */}
            <section className="space-y-10">
                <div className="flex items-end justify-between px-4">
                    <div className="space-y-2">
                        <Skeleton className="h-12 w-64 rounded-xl" />
                        <Skeleton className="h-6 w-48 rounded-lg" />
                    </div>
                    <Skeleton className="h-6 w-32 rounded-lg" />
                </div>
                <SongDiscoverySkeleton />
            </section>

            {/* Main Content Grid Skeleton */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-20">
                <div className="lg:col-span-2 space-y-16">
                    <div className="space-y-10">
                        <Skeleton className="h-12 w-72 rounded-xl" />
                        <SongDiscoverySkeleton />
                    </div>
                    <div className="space-y-10">
                        <Skeleton className="h-8 w-48 rounded-lg" />
                        <SongListSkeleton />
                    </div>
                </div>
                <MaestrosSkeleton />
            </section>
        </div>
    )
}

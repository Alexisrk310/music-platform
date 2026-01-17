import { Skeleton } from "@/components/ui/skeleton"

export default function ArtistDashboardLoading() {
    return (
        <div className="p-10 pb-20 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-2">
                <div className="space-y-2">
                    <Skeleton className="h-12 w-72 rounded-xl" />
                    <Skeleton className="h-6 w-48 rounded-lg" />
                </div>
                <Skeleton className="h-14 w-48 rounded-2xl" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-28 w-full rounded-3xl" />
                ))}
            </div>

            <div className="space-y-6">
                <Skeleton className="h-10 w-64 rounded-lg ml-2" />
                <div className="glass-dark rounded-3xl border border-white/10 overflow-hidden">
                    <div className="p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                <div className="flex items-center gap-4">
                                    <Skeleton className="h-10 w-10 rounded-lg" />
                                    <Skeleton className="h-5 w-40 rounded" />
                                </div>
                                <Skeleton className="h-6 w-24 rounded-full" />
                                <Skeleton className="h-5 w-16 rounded" />
                                <Skeleton className="h-8 w-24 rounded-lg" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

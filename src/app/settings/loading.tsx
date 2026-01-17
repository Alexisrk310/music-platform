import { Skeleton } from "@/components/ui/skeleton"

export default function SettingsLoading() {
    return (
        <div className="p-12 lg:p-24 space-y-20">
            {/* Decentralized Header Skeleton */}
            <div className="max-w-[1200px] space-y-6">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-24 w-full max-w-2xl rounded-3xl" />
                <Skeleton className="h-12 w-2/3 max-w-lg rounded-2xl" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-32 items-start max-w-[1600px]">
                {/* Floating Sidebar Skeleton */}
                <div className="lg:col-span-3 space-y-12">
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-24 ml-4 mb-6" />
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Skeleton key={i} className="h-14 w-full rounded-3xl" />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content Islands Skeleton */}
                <div className="lg:col-span-9 space-y-24">
                    <section className="space-y-12">
                        <div className="flex items-center gap-6">
                            <Skeleton className="h-12 w-12 rounded-xl" />
                            <Skeleton className="h-10 w-64 rounded-lg" />
                        </div>
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                            <div className="space-y-10">
                                <div className="flex items-center gap-8 p-4">
                                    <Skeleton className="h-32 w-32 rounded-full" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-8 w-48 rounded-lg" />
                                        <Skeleton className="h-4 w-64 rounded-md" />
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    <Skeleton className="h-20 w-full rounded-[24px]" />
                                    <Skeleton className="h-20 w-full rounded-[24px]" />
                                </div>
                            </div>
                            <div className="space-y-8 lg:pt-14">
                                <Skeleton className="h-[220px] w-full rounded-[32px]" />
                                <Skeleton className="h-20 w-full rounded-[24px]" />
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}

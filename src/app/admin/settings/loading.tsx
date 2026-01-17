import { Skeleton } from "@/components/ui/skeleton"

export default function AdminSettingsLoading() {
    return (
        <div className="p-10 pb-20 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-2">
                <div className="space-y-2">
                    <Skeleton className="h-12 w-80 rounded-xl" />
                    <Skeleton className="h-6 w-64 rounded-lg" />
                </div>
                <Skeleton className="h-14 w-40 rounded-2xl" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-[400px] w-full rounded-[32px]" />
                    <Skeleton className="h-[200px] w-full rounded-[32px]" />
                </div>
                <div className="space-y-8">
                    <Skeleton className="h-[300px] w-full rounded-[32px]" />
                    <Skeleton className="h-[300px] w-full rounded-[32px]" />
                </div>
            </div>
        </div>
    )
}

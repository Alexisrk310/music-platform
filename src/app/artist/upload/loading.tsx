import { Skeleton } from "@/components/ui/skeleton"

export default function UploadLoading() {
    return (
        <div className="p-12 lg:p-20 space-y-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4">
                    <Skeleton className="h-6 w-32 rounded-full" />
                    <Skeleton className="h-24 w-[600px] rounded-3xl" />
                    <Skeleton className="h-12 w-80 rounded-xl" />
                </div>
                <div className="hidden lg:flex gap-12">
                    <Skeleton className="h-12 w-32 rounded-lg" />
                    <Skeleton className="h-12 w-32 rounded-lg" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
                <div className="lg:col-span-7 space-y-16">
                    <div className="space-y-10">
                        <Skeleton className="h-20 w-full rounded-none border-b-2 border-white/5" />
                        <div className="grid grid-cols-2 gap-10">
                            <Skeleton className="h-14 w-full rounded-2xl" />
                            <Skeleton className="h-14 w-full rounded-2xl" />
                        </div>
                        <Skeleton className="h-40 w-full rounded-3xl" />
                    </div>
                </div>
                <div className="lg:col-span-12 lg:col-span-5 lg:pt-32 space-y-12">
                    <Skeleton className="aspect-square h-full w-full rounded-[40px]" />
                </div>
            </div>
        </div>
    )
}

import { createClientServer } from "@/lib/supabase-server"
import SearchUI from "@/app/search/SearchUI"

export default async function SearchPage() {
    const supabase = await createClientServer()

    // Fetch some initial approved tracks to show for discovery
    const { data: initialTracks } = await supabase
        .from('songs')
        .select('*, profiles(username, full_name)')
        .eq('status', 'APPROVED')
        .limit(6)
        .order('created_at', { ascending: false }) as { data: any[] | null }

    return <SearchUI initialTracks={initialTracks || []} />
}

import { createClientServer } from "@/lib/supabase-server"
import { notFound } from "next/navigation"
import SongClientPage from "./SongClientPage"

export default async function SongPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const { id } = params;
    const supabase = await createClientServer()

    // Fetch the song with its artist profile
    const { data: song, error } = await supabase
        .from('songs')
        .select('*, profiles(username, full_name)')
        .eq('id', id)
        .single() as { data: any, error: any }

    if (error || !song) {
        return notFound()
    }

    // Check if song is approved (or if the user should be allowed to see it anyway - e.g. admin or the artist themselves)
    // For now, simplicity: if not approved and not explicitly allowed, we could show a "Pending" message or 404.
    // RLS in Supabase already helps with this, but we can add a secondary check here for a better UI.
    const isPubliclyVisible = song.status === 'APPROVED'

    // In a real app, we'd check the session here too.
    // For this demonstration, we'll just respect the status for the public view.
    if (!isPubliclyVisible) {
        // We could still allow viewing if they have the right role, but let's keep it simple for the moderation demo.
        // If it's not approved, the metadata should reflect it.
    }

    return <SongClientPage song={song} isPubliclyVisible={isPubliclyVisible} />
}

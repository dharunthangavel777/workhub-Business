import { supabase } from "./supabase";

/**
 * Uploads a file to Supabase Storage and returns the public URL.
 * Defaults to the 'avatars' bucket for profile images.
 */
export const uploadFile = async (path: string, file: File, bucket: string = 'avatars'): Promise<string> => {
    // 60 second timeout for the entire operation
    const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Upload timed out after 60 seconds")), 60000)
    );

    try {
        if (!file) throw new Error("No file provided for upload");

        console.log(`[Supabase Storage] Starting: ${path} in bucket: ${bucket}`, { name: file.name, size: file.size });

        const uploadProcess = (async () => {
            // Remove leading slash from path if present (Supabase prefers no leading slash)
            const cleanPath = path.startsWith('/') ? path.substring(1) : path;

            const { data, error } = await supabase.storage
                .from(bucket)
                .upload(cleanPath, file, {
                    upsert: true,
                    cacheControl: '3600'
                });

            if (error) {
                console.error("[Supabase Storage] Upload Error:", error);
                throw error;
            }

            console.log("[Supabase Storage] Upload successful:", data);

            // Get the public URL for the uploaded file
            const { data: { publicUrl } } = supabase.storage
                .from(bucket)
                .getPublicUrl(cleanPath);

            console.log("[Supabase Storage] Public URL:", publicUrl);
            return publicUrl;
        })();

        const downloadUrl = await Promise.race([uploadProcess, timeout]) as string;
        return downloadUrl;
    } catch (error: any) {
        console.error("[Supabase Storage] Utility Error:", error);

        if (error.message?.includes('storage/unauthorized') || error.status === 403) {
            throw new Error("Permission Denied: Ensure Supabase Storage RLS rules allow uploads for 'anon' role.");
        }
        
        throw error;
    }
};

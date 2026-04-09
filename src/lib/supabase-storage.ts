import { supabase } from "./supabase";

/**
 * Uploads a file to a Supabase storage bucket
 * @param bucket Bucket name (e.g. 'logos' or 'designs')
 * @param file The file to upload
 * @param path Folder path within bucket (optional)
 * @returns Public URL of the uploaded file
 */
export async function uploadFile(bucket: string, file: File, path: string = ""): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = path ? `${path}/${fileName}` : fileName;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return publicUrl;
}

/**
 * Deletes a file from Supabase storage using its public URL
 * @param bucket Bucket name
 * @param publicUrl Public URL of the file
 */
export async function deleteFileFromUrl(bucket: string, publicUrl: string) {
  try {
    // Extract path from public URL
    // Format: .../storage/v1/object/public/bucket/path/to/file
    const searchPart = `/public/${bucket}/`;
    const pathIndex = publicUrl.indexOf(searchPart);
    
    if (pathIndex !== -1) {
      const filePath = publicUrl.substring(pathIndex + searchPart.length);
      await supabase.storage.from(bucket).remove([filePath]);
    }
  } catch (err) {
    console.error("Error deleting file from storage:", err);
  }
}

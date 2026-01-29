import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export type ResourceType = 'image' | 'video' | 'raw' | 'auto';

interface UploadResult {
    url: string;
    publicId: string;
    format: string;
    resourceType: string;
}

/**
 * Upload a file to Cloudinary
 * @param fileBuffer - Buffer of the file to upload
 * @param fileName - Original file name
 * @param resourceType - Type of resource (image, video, raw, auto)
 * @returns Upload result with URL and metadata
 */
export async function uploadToCloudinary(
    fileBuffer: Buffer,
    fileName: string,
    resourceType: ResourceType = 'auto'
): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'time-capsule',
                resource_type: resourceType,
                public_id: `${Date.now()}-${fileName.replace(/\.[^/.]+$/, '')}`,
            },
            (error, result) => {
                if (error) {
                    reject(new Error(`Cloudinary upload failed: ${error.message}`));
                } else if (result) {
                    resolve({
                        url: result.secure_url,
                        publicId: result.public_id,
                        format: result.format,
                        resourceType: result.resource_type,
                    });
                } else {
                    reject(new Error('Cloudinary upload returned no result'));
                }
            }
        );

        uploadStream.end(fileBuffer);
    });
}

/**
 * Delete a file from Cloudinary
 * @param publicId - Public ID of the file to delete
 * @param resourceType - Type of resource
 */
export async function deleteFromCloudinary(
    publicId: string,
    resourceType: ResourceType = 'image'
): Promise<boolean> {
    try {
        await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        });
        return true;
    } catch (error) {
        console.error('Failed to delete from Cloudinary:', error);
        return false;
    }
}

/**
 * Get the resource type from file extension
 */
export function getResourceTypeFromExtension(fileName: string): ResourceType {
    const ext = fileName.toLowerCase().split('.').pop();

    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
    const videoExtensions = ['mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv'];
    const audioExtensions = ['mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac'];

    if (ext && imageExtensions.includes(ext)) return 'image';
    if (ext && videoExtensions.includes(ext)) return 'video';
    if (ext && audioExtensions.includes(ext)) return 'video'; // Cloudinary treats audio as video

    return 'auto';
}

export { cloudinary };

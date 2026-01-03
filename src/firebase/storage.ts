// Firebase Cloud Storage Functions
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject,
} from 'firebase/storage';
import { storage } from './config';
import * as FileSystem from 'expo-file-system';

// Upload image to Firebase Storage
export const uploadImage = async (
    uri: string,
    userId: string,
    folder: 'closet' | 'looks' = 'closet'
): Promise<string> => {
    // Generate unique filename
    const filename = `${userId}/${folder}/${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);

    // Read file as blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Firebase Storage
    await uploadBytes(storageRef, blob);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
};

// Delete image from Firebase Storage
export const deleteImage = async (imageUrl: string): Promise<void> => {
    try {
        const storageRef = ref(storage, imageUrl);
        await deleteObject(storageRef);
    } catch (error) {
        console.error('Error deleting image:', error);
        // Image may not exist, continue without throwing
    }
};

// Get image URL from storage path
export const getImageUrl = async (path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    return getDownloadURL(storageRef);
};

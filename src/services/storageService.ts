export const uploadPostImage = async (localUri: string): Promise<string | null> => {
  try {
    // 1. Create form data for Cloudinary
    const data = new FormData();
    data.append('file', {
      uri: localUri,
      type: 'image/jpeg',
      name: `upload_${Date.now()}.jpg`,
    } as any);
    
    // Your unsigned preset from TrustLocal
    data.append('upload_preset', 'trustlocal_preset'); 

    // 2. Upload to Cloudinary (using your cloud name)
    const response = await fetch('https://api.cloudinary.com/v1_1/annve69e/image/upload', {
      method: 'POST',
      body: data,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'multipart/form-data',
      },
    });

    const json = await response.json();
    
    if (json.secure_url) {
      return json.secure_url; // Returns the live HTTPS URL
    }
    
    return null;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return null;
  }
};
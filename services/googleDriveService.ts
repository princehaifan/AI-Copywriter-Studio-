// This service assumes that the GOOGLE_CLIENT_ID is available as an environment variable.
// In a real-world scenario, you would need a build process (like Vite or Webpack) 
// to properly handle environment variables. For this project, we are assuming it's been set.

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const GOOGLE_DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

if (!GOOGLE_CLIENT_ID) {
  console.warn("GOOGLE_CLIENT_ID environment variable not set. 'Save to Google Docs' feature will not work.");
}

interface DocResponse {
  id: string;
  name: string;
  webViewLink: string;
}

export async function createGoogleDoc(title: string, content: string, token: string): Promise<DocResponse> {
  const metadata = {
    name: title,
    mimeType: 'application/vnd.google-apps.document',
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([content], { type: 'text/plain' }));

  try {
    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Google Drive API error:', errorData);
      const errorMessage = errorData?.error?.message || `Status: ${response.status}`;
      throw new Error(`Failed to create Google Doc. ${errorMessage}`);
    }

    const data: DocResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating Google Doc:', error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('An unknown error occurred while creating the Google Doc.');
  }
}

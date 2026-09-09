import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';

import { getSession } from '@/lib/auth';

/**
 * Issues short-lived client upload tokens so the browser sends image files
 * straight to Vercel Blob.
 *
 * This bypasses the 4.5 MB request-body limit on serverless functions, which a
 * server-action upload of several phone photos would exceed.
 */
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: 'Image storage is not configured. Add BLOB_READ_WRITE_TOKEN.' },
      { status: 501 },
    );
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Only a signed-in admin may upload.
        const session = await getSession();
        if (!session) throw new Error('Not signed in.');

        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
          maximumSizeInBytes: 12 * 1024 * 1024, // 12 MB per image
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ admin: session.email, pathname }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log('[blob] uploaded', blob.pathname);
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

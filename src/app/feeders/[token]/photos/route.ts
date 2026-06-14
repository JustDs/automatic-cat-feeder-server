import type { NextRequest } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const S3 = new S3Client({
  region: 'auto',
  endpoint: process.env.OBJECT_STORAGE_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.OBJECT_STORAGE_ACCESS_KEY_ID!,
    secretAccessKey: process.env.OBJECT_STORAGE_SECRET_ACCESS_KEY!,
  },
})

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  const { token } = await params

  const timestamp = Date.now()

  const uploadUrl = await getSignedUrl(
    S3,
    new PutObjectCommand({
      'Bucket': `automatic-cat-feeder`,
      'Key': `photos/${token}/${timestamp}.jpg`,
      'ContentType': 'image/jpeg',
    }),
    { expiresIn: 60 },
  )

  return Response.json({ uploadUrl })
}

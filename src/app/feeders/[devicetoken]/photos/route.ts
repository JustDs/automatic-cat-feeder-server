import type { NextRequest } from 'next/server'
import { InferInsertModel, eq } from 'drizzle-orm'
import { db, schema } from '@/lib/db'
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

export async function POST(request: NextRequest, { params }: { params: Promise<{ deviceToken: string }> }): Promise<Response> {
  const { deviceToken } = await params

  const device = await db.query.devices.findFirst({ where: { token: deviceToken } }) ?? null
  if (device === null) {
    return Response.json({ message: 'device permission denied' }, { status: 403 })
  }

  const photo: InferInsertModel<typeof schema.photos> = {
    deviceId: device.id,
  }
  const [{ id: photoId }] = await db.insert(schema.photos).values(photo).returning({ id: schema.photos.id })

  const photoPath = `photos/${device.token}/${photoId}.jpg`
  const photoUrl = `${process.env.OBJECT_STORAGE_BASE_URL}/${photoPath}`

  const uploadUrl = await getSignedUrl(
    S3,
    new PutObjectCommand({
      'Bucket': `automatic-cat-feeder`,
      'Key': photoPath,
      'ContentType': 'image/jpeg',
    }),
    { expiresIn: 60 },
  )

  await db.update(schema.photos).set({ url: photoUrl }).where(eq(schema.photos.id, photoId))

  return Response.json({ uploadUrl })
}

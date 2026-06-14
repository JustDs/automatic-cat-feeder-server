import { defineRelations } from 'drizzle-orm'

import * as schema from './schema'

export const relations = defineRelations(schema, r => ({
  devices: {
    photos: r.many.photos(),
  },
  photos: {
    device: r.one.devices({
      from: r.photos.deviceId,
      to: r.devices.id,
    }),
  },
}))

import { registerAs } from '@nestjs/config'
import { IConfigCache } from 'lib/nest-core'

export default registerAs(
  'cache',
  (): IConfigCache => ({
    namespace: 'Cache',
    redis: {
      url: process.env.CACHE_REDIS_URL,
      ttl: 5 * 60 * 1000,
    },
    memory: {
      ttl: 5 * 60 * 1000,
      lruSize: 5000,
    },
  }),
)

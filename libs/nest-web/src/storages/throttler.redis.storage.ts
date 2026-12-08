import { createClient, RedisClientType } from '@keyv/redis'
import { Logger } from '@nestjs/common'
import { ThrottlerStorage } from '@nestjs/throttler'
import { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface'

const INCREMENT_SCRIPT = `
local blockExists = redis.call('EXISTS', KEYS[2])

if blockExists == 1 then
  local blockTtl = redis.call('PTTL', KEYS[2])
  local blockedHits = tonumber(redis.call('GET', KEYS[1]) or '0')
  local blockedTtl = redis.call('PTTL', KEYS[1])

  return { blockedHits, blockedTtl, 1, math.max(0, blockTtl) }
end

local hits = redis.call('INCR', KEYS[1])
local ttl = redis.call('PTTL', KEYS[1])

if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end

if hits > tonumber(ARGV[2]) then
  redis.call('SET', KEYS[2], '1', 'PX', ARGV[3])
  return { hits, ttl, 1, tonumber(ARGV[3]) }
end

return { hits, ttl, 0, 0 }
`

export class ThrottlerRedisStorage implements ThrottlerStorage {
  private readonly logger = new Logger(ThrottlerRedisStorage.name)
  private readonly redis: RedisClientType
  private readonly namespace: string

  constructor(namespace: string, redisUrl: string) {
    this.namespace = namespace
    this.redis = createClient({
      url: redisUrl,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: retries => Math.min(retries * 100, 3000),
      },
    })

    this.redis.on('error', err => {
      this.logger.error(`Redis error: ${err.message}`)
    })
  }

  async connect(): Promise<void> {
    if (!this.redis.isOpen) {
      await this.redis.connect()
    }
  }

  async disconnect(): Promise<void> {
    if (this.redis.isOpen) {
      await this.redis.quit()
    }
  }

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const windowMs = Math.max(1, Math.ceil(ttl))
    const blockMs = Math.max(1, Math.ceil(blockDuration || ttl))
    const base = `throttle:${throttlerName}:${key}`

    try {
      const result = (await this.redis.eval(INCREMENT_SCRIPT, {
        keys: [`${base}:hits`, `${base}:block`],
        arguments: [String(windowMs), String(limit), String(blockMs)],
      })) as number[]

      const [totalHits, windowTtlMs, blocked, blockTtlMs] = result

      return {
        totalHits: Number(totalHits),
        timeToExpire: Math.max(0, Math.ceil(Number(windowTtlMs) / 1000)),
        isBlocked: Number(blocked) === 1,
        timeToBlockExpire: Math.max(0, Math.ceil(Number(blockTtlMs) / 1000)),
      }
    } catch (err: unknown) {
      this.logger.error(
        `Rate limit check failed, allowing request: ${
          err instanceof Error ? err.message : String(err)
        }`,
      )

      return {
        totalHits: 0,
        timeToExpire: 0,
        isBlocked: false,
        timeToBlockExpire: 0,
      }
    }
  }

  key(name: string): string {
    return `${this.namespace}:${name}`
  }

  /**
   * Atomically stores the key only if it does not exist yet.
   * Returns true when this call created it, false when it already existed.
   */
  async setIfAbsent(name: string, ttlMs: number, value: string = '1'): Promise<boolean> {
    const result = await this.redis.set(this.key(name), value, {
      condition: 'NX',
      expiration: { type: 'PX', value: Math.max(1, Math.ceil(ttlMs)) },
    })
    return result === 'OK'
  }

  async evalScript<T>(script: string, keys: string[], args: Array<string | number>): Promise<T> {
    return (await this.redis.eval(script, {
      keys: keys.map(k => this.key(k)),
      arguments: args.map(String),
    })) as T
  }
}

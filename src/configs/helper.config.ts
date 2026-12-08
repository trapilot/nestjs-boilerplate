import { registerAs } from '@nestjs/config'
import { APP_LANGUAGE_FALLBACK, APP_LANGUAGE_LIST, AppUtil, IConfigHelper } from 'lib/nest-core'

export default registerAs(
  'helper',
  (): IConfigHelper => ({
    salt: {
      length: 8,
    },
    jwt: {
      defaultSecretKey: process.env.APP_SECRET_KEY ?? 'APP=8CdW7PdmXqYqRe5E/Q==',
      defaultExpirationTime: AppUtil.ms('1h'),
      notBeforeExpirationTime: 0,
    },
    http: {
      maxRedirects: 5,
      timeout: 5_000,
    },
    message: {
      fallback: APP_LANGUAGE_FALLBACK,
      availableList: APP_LANGUAGE_LIST,
    },
    mail: {
      transport: process.env.MAIL_TRANSPORT ?? 'file',
      failover: process.env.MAIL_FAILOVER ?? 'file',
      from: process.env?.MAIL_FROM,
      noReply: process.env?.MAIL_NO_REPLY,
      availableList: {
        smtp: {
          url: process.env.SMTP_URL,
        },
      },
    },
  }),
)

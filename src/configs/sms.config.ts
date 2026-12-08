import { registerAs } from '@nestjs/config'
import { AppUtil, IConfigSms } from 'lib/nest-core'

export default registerAs(
  'sms',
  (): IConfigSms => ({
    twilio: {
      sender: process.env.TWILIO_SENDER,
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      sandbox: AppUtil.isLocal(),
    },
  }),
)

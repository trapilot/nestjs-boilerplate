import { HttpStatus, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  FileMailTransport,
  Mailer,
  MailSendOptions,
  ResendTransport,
  SmtpTransport,
} from '@nestjs/mail'
import { CircuitBreaker, OnCircuitEvent } from '../decorators'
import { AppException } from '../exceptions'
import { IMailerSendResult } from '../interfaces'
import { AppUtil, FileUtil } from '../utils'

@Injectable()
export class MailerService {
  constructor(private readonly mailer: Mailer) {}

  static resolveTransport(config: ConfigService) {
    const mailTransport = config.get('helper.mail.defailtTransport', 'file')

    switch (mailTransport) {
      case 'file':
        return new FileMailTransport({
          directory: 'public/temporary',
        })
      case 'smtp':
        return new SmtpTransport({
          url: config.getOrThrow<string>('helper.mail.transport.smtp.url'),
          pool: true,
          ...(config.get<string>('helper.mail.transport.smtp.ca_file') && {
            tls: {
              ca: FileUtil.readText(config.get<string>('helper.mail.transport.smtp.ca_file')),
            },
          }),
        })
      case 'resend':
        return new ResendTransport({
          apiKey: config.getOrThrow<string>('helper.mail.transport.resend.apiKey'),
        })
      default:
        throw new Error(
          `MAIL_TRANSPORT must be "file", "smtp" or "resend" (got "${mailTransport}")`,
        )
    }
  }

  async send(payload: MailSendOptions): Promise<IMailerSendResult> {
    try {
      return await this._send(payload)
    } catch (error: unknown) {
      if (error instanceof AppException) {
        throw error
      }

      throw new AppException({
        message: `Failed to send email: ${AppUtil.catchMessage(error)}`,
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
      })
    }
  }

  @CircuitBreaker({
    circuitGroup: 'mailer',
    options: { timeout: 3000 },
  })
  async sendResilient(payload: MailSendOptions): Promise<void> {
    await this._send(payload)
  }

  private async _send(payload: MailSendOptions): Promise<IMailerSendResult> {
    await this.mailer.send(payload)

    return {
      dryRun: false,
      message: 'OK',
    }
  }

  @OnCircuitEvent({ eventName: 'open', circuitGroup: 'mailer:smtp' })
  onCircuitOpen() {
    console.error('[MAIL] Circuit OPEN')
  }

  @OnCircuitEvent({ eventName: 'halfOpen', circuitGroup: 'mailer:smtp' })
  onCircuitHalfOpen() {
    console.warn('[MAIL] Circuit HALF_OPEN')
  }

  @OnCircuitEvent({ eventName: 'close', circuitGroup: 'mailer:smtp' })
  onCircuitClose() {
    console.log('[MAIL] Circuit CLOSED')
  }

  @OnCircuitEvent({ eventName: 'failure', circuitGroup: 'mailer:smtp' })
  onFailure({ err, latencyMs }: { err: Error; latencyMs: number }) {
    console.error('[MAIL] Failure', err.message, latencyMs)
  }

  @OnCircuitEvent({ eventName: 'success', circuitGroup: 'mailer:smtp' })
  onSuccess({ latencyMs }: { latencyMs: number }) {
    console.log('[MAIL] Success', latencyMs)
  }
}

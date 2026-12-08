import { OmitType } from '@nestjs/swagger'
import { AppContentRequestCreateDto } from './app-content.request.create.dto'

export class AppContentRequestUpdateDto extends OmitType(AppContentRequestCreateDto, [
  'type',
] as const) {}

import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsNotEmpty, IsObject, IsOptional } from 'class-validator'
import { ToObject, ToString } from 'lib/nest-core'
import { RequestSentenceDto } from 'lib/nest-web'
import { EnumAppContentType } from '../enums/app-content.enum'

export class AppContentRequestCreateDto {
  @IsNotEmpty()
  @IsObject()
  @ToObject({ type: RequestSentenceDto })
  @ApiProperty({ required: true, type: RequestSentenceDto })
  title: object

  @IsOptional()
  @IsObject()
  @ToObject({ type: RequestSentenceDto })
  @ApiProperty({ required: true, type: RequestSentenceDto })
  content: object

  @IsNotEmpty()
  @IsEnum(EnumAppContentType)
  @ToString()
  @ApiProperty({ required: true, enum: EnumAppContentType, enumName: 'EnumAppContentType' })
  type: EnumAppContentType

  @IsOptional()
  @ApiProperty({ required: false, type: 'string', format: 'binary' })
  thumbnail?: string
}

import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { EnumAuthScopeType } from 'lib/nest-auth'
import { ApiRequestData, IResponseData } from 'lib/nest-web'
import { APP_CONTENT_DOC_OPERATION } from '../constants/app-content.doc.constant'
import { AppContentResponseDetailDto } from '../dtos/app-content.response.detail.dto'
import { EnumAppContentType } from '../enums/app-content.enum'
import { AppContentService } from '../services/app-content.service'

@ApiTags(APP_CONTENT_DOC_OPERATION)
@Controller({ version: '1', path: '/app-contents' })
export class AppContentAppController {
  constructor(protected readonly appContentService: AppContentService) {}

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.CUSTOMER,
      user: {
        synchronize: false,
        require: false,
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Get('/terms-and-conditions')
  async getTAC(): Promise<IResponseData> {
    const content = await this.appContentService.getFirst({
      where: {
        type: EnumAppContentType.TERM_AND_CONDITION,
        isActive: true,
      },
      orderBy: [{ sorting: 'desc' }, { id: 'desc' }],
    })
    return { data: content }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.CUSTOMER,
      user: {
        synchronize: false,
        require: false,
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Get('/about-us')
  async getAboutUs(): Promise<IResponseData> {
    const content = await this.appContentService.getFirst({
      where: {
        type: EnumAppContentType.ABOUT_US,
        isActive: true,
      },
      orderBy: [{ sorting: 'desc' }, { id: 'desc' }],
    })
    return { data: content }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.CUSTOMER,
      user: {
        synchronize: false,
        require: false,
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Get('/privacy-policy')
  async getPrivatePolicy(): Promise<IResponseData> {
    const content = await this.appContentService.getFirst({
      where: {
        type: EnumAppContentType.PRIVACY,
        isActive: true,
      },
      orderBy: [{ sorting: 'desc' }, { id: 'desc' }],
    })
    return { data: content }
  }
}

import { Controller, Delete, Get, Post, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { Prisma } from '@runtime/prisma-client'
import { EnumAuthAbilityAction, EnumAuthAbilitySubject } from 'app/enums/user.enum'
import { AuthJwtPayload, EnumAuthScopeType } from 'lib/nest-auth'
import { EnumFileExtensionDocument } from 'lib/nest-core'
import {
  ApiRequestData,
  ApiRequestPaging,
  IResponseData,
  IResponsePaging,
  RequestBody,
  RequestBookType,
  RequestFilterDto,
  RequestListDto,
  RequestParam,
  RequestQueryFilterEqual,
  RequestQueryList,
} from 'lib/nest-web'
import { EnumActivityLogAction } from 'modules/activity-log/enums/activity-log.enum'
import { IActivityLogStagedEvent } from 'modules/activity-log/interfaces/activity-log.interface'
import { ActivityLogService } from 'modules/activity-log/services/activity-log.service'
import {
  APP_CONTENT_DOC_ADMIN_QUERY_LIST,
  APP_CONTENT_DOC_OPERATION,
} from '../constants/app-content.doc.constant'
import { AppContentRequestCreateDto } from '../dtos/app-content.request.create.dto'
import { AppContentRequestUpdateDto } from '../dtos/app-content.request.update.dto'
import {
  AppContentResponseDetailDto,
  AppContentResponseListDto,
} from '../dtos/app-content.response.detail.dto'
import { AppContentService } from '../services/app-content.service'

@ApiTags(APP_CONTENT_DOC_OPERATION)
@Controller({ path: '/app-contents' })
export class AppContentAdminController {
  constructor(
    protected readonly appContentService: AppContentService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  /** Prepares an admin content event from the row (prepare validates the contract). */
  private prepareActivityLog(
    action: EnumActivityLogAction,
    row: { id: number; isActive?: boolean | null },
    withStatus = false,
  ): IActivityLogStagedEvent {
    return this.activityLogService.prepare({
      action,
      metadata: { id: row.id, ...(withStatus ? { isActive: row.isActive ?? false } : {}) },
    })
  }

  @ApiRequestPaging({
    summary: APP_CONTENT_DOC_OPERATION,
    queries: APP_CONTENT_DOC_ADMIN_QUERY_LIST,
    sortable: false,
    searchable: false,
    exportable: false,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: false,
        require: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseListDto,
    },
  })
  @Get('/')
  async list(
    @RequestQueryList({
      defaultPerPage: 50,
      defaultOrderBy: 'isActive:desc|sorting:desc|id:desc',
      availableOrderBy: ['id', 'sorting', 'isActive'],
    })
    { _search, _kwargs }: RequestListDto,
    @RequestBookType() bookType: EnumFileExtensionDocument,
    @RequestQueryFilterEqual('type') _type: RequestFilterDto,
  ): Promise<IResponsePaging> {
    const kwargs: Prisma.AppContentFindManyArgs = {
      ..._kwargs,
      where: {
        ..._search,
        ..._type,
        isVisible: true,
      },
      include: {
        createdByUser: true,
        updatedByUser: true,
      },
    }

    return await this.appContentService.getPage(kwargs, {
      document: bookType,
    })
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: false,
        require: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Get('/:id')
  async get(@RequestParam('id') id: number): Promise<IResponseData> {
    const content = await this.appContentService.findOrFail(id, {
      include: {
        createdByUser: true,
        updatedByUser: true,
      },
    })
    return { data: content }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    deprecated: true,
    docExclude: true,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: true,
        require: true,
        active: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ, EnumAuthAbilityAction.CREATE],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Post('/')
  async create(
    @RequestBody() body: AppContentRequestCreateDto,
    @AuthJwtPayload('user.id') createdBy: number,
  ): Promise<IResponseData> {
    const created = await this.appContentService.create({
      ...body,
      createdBy,
    })
    // Autoincrement id: the event can only be prepared once the row exists
    this.activityLogService.stagePrepared([
      this.prepareActivityLog(EnumActivityLogAction.adminContentCreate, created),
    ])
    return { data: created }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: true,
        require: true,
        active: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ, EnumAuthAbilityAction.UPDATE],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Put('/:id')
  async update(
    @RequestBody() body: AppContentRequestUpdateDto,
    @RequestParam('id') id: number,
    @AuthJwtPayload('user.id') updatedBy: number,
  ): Promise<IResponseData> {
    const updated = await this.appContentService.update(id, {
      ...body,
      updatedBy,
    })
    this.activityLogService.stagePrepared([
      this.prepareActivityLog(EnumActivityLogAction.adminContentUpdate, updated),
    ])

    return { data: updated }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    deprecated: true,
    docExclude: true,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: true,
        require: true,
        active: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ, EnumAuthAbilityAction.DELETE],
          },
        ],
      },
    },
  })
  @Delete('/:id')
  async delete(@RequestParam('id') id: number): Promise<IResponseData> {
    const content = await this.appContentService.findOrFail(id)
    const events = [this.prepareActivityLog(EnumActivityLogAction.adminContentDelete, content)]
    await this.appContentService.delete(id)
    this.activityLogService.stagePrepared(events)
    return { data: { id } }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: true,
        require: true,
        active: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ, EnumAuthAbilityAction.UPDATE],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Put('/:id/active')
  async active(
    @RequestParam('id') id: number,
    @AuthJwtPayload('user.id') updatedBy: number,
  ): Promise<IResponseData> {
    const updated = await this.appContentService.change(id, {
      isActive: true,
      updatedBy,
    })
    this.activityLogService.stagePrepared([
      this.prepareActivityLog(EnumActivityLogAction.adminContentUpdateStatus, updated, true),
    ])

    return { data: updated }
  }

  @ApiRequestData({
    summary: APP_CONTENT_DOC_OPERATION,
    docExclude: false,
    docExpansion: false,
    jwtAccessToken: {
      scope: EnumAuthScopeType.USER,
      user: {
        synchronize: true,
        require: true,
        active: true,
        abilities: [
          {
            subject: EnumAuthAbilitySubject.APP_CONTENT,
            actions: [EnumAuthAbilityAction.READ, EnumAuthAbilityAction.UPDATE],
          },
        ],
      },
    },
    response: {
      dto: AppContentResponseDetailDto,
    },
  })
  @Put('/:id/inactive')
  async inactive(
    @RequestParam('id') id: number,
    @AuthJwtPayload('user.id') updatedBy: number,
  ): Promise<IResponseData> {
    const updated = await this.appContentService.change(id, {
      isActive: false,
      updatedBy,
    })
    this.activityLogService.stagePrepared([
      this.prepareActivityLog(EnumActivityLogAction.adminContentUpdateStatus, updated, true),
    ])

    return { data: updated }
  }
}

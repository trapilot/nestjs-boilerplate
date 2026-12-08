import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common'
import { AppContent, Prisma } from '@runtime/prisma-client'
import {
  IPrismaExportOptions,
  IPrismaReturnList,
  IPrismaReturnPaging,
  PrismaService,
} from 'lib/nest-prisma'
import { TAppContent } from '../interfaces/app-content.interface'

@Injectable()
export class AppContentService {
  constructor(private readonly prisma: PrismaService) {}

  async getOne(kwargs: Prisma.AppContentFindUniqueArgs): Promise<AppContent> {
    return this.prisma.appContent.findUnique(kwargs)
  }

  async getFirst(kwargs?: Prisma.AppContentFindFirstArgs): Promise<AppContent> {
    return await this.prisma.appContent.findFirst(kwargs)
  }

  async getMany(kwargs?: Prisma.AppContentFindManyArgs): Promise<AppContent[]> {
    return await this.prisma.appContent.findMany(kwargs)
  }

  async getList(
    kwargs: Prisma.AppContentFindManyArgs,
    options?: IPrismaExportOptions,
  ): Promise<IPrismaReturnList> {
    return await this.prisma.appContent.list(kwargs, options)
  }

  async getPage(
    kwargs: Prisma.AppContentFindManyArgs,
    options?: IPrismaExportOptions,
  ): Promise<IPrismaReturnPaging> {
    return await this.prisma.appContent.paginate(kwargs, options)
  }

  async findOrFail(
    id: number,
    kwargs: Omit<Prisma.AppContentFindUniqueOrThrowArgs, 'where'> = {},
  ): Promise<TAppContent> {
    return await this.prisma.appContent
      .findUniqueOrThrow({ ...kwargs, where: { id } })
      .catch((_err: unknown) => {
        throw new NotFoundException({
          statusCode: HttpStatus.NOT_FOUND,
          message: 'module.content.notFound',
        })
      })
  }

  async create(data: Prisma.AppContentUncheckedCreateInput): Promise<TAppContent> {
    const created = await this.prisma.appContent.create({ data })
    return created
  }

  async update(id: number, data: Prisma.AppContentUncheckedUpdateInput): Promise<TAppContent> {
    const content = await this.findOrFail(id)

    const updated = await this.prisma.appContent.update({
      data,
      where: { id: content.id },
    })
    return updated
  }

  async delete(id: number): Promise<TAppContent> {
    const content = await this.getOne({ where: { id } })
    if (content) {
      const exists = await this.prisma.appContent.exists({
        where: { isActive: true, type: content.type },
      })
      if (exists) {
        throw new NotFoundException({
          statusCode: HttpStatus.NOT_FOUND,
          message: 'module.content.requiredOne',
        })
      }

      return await this.prisma.appContent.update({
        where: { id: content.id },
        data: { isActive: false },
      })
    }
    return content
  }

  async change(id: number, data: Prisma.AppContentUncheckedUpdateInput): Promise<TAppContent> {
    const content = await this.findOrFail(id)
    return await this.prisma.appContent.update({
      data,
      where: { id: content.id },
    })
  }
}

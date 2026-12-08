import { Controller, Get } from '@nestjs/common'
import { ApiExcludeController, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Registry } from '@prometheus-io/client'

@ApiTags('Metrics')
@ApiExcludeController()
@Controller('/metrics')
export class MetricsController {
  constructor(private readonly registry: Registry) {}

  @Get()
  @ApiOperation({ summary: 'Get Prometheus metrics' })
  @ApiOkResponse({ type: Object })
  async getMetrics(): Promise<string> {
    return await this.registry.metrics()
  }
}

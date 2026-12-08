import { Module } from '@nestjs/common'
import { AppContentService } from './services/app-content.service'

@Module({
  providers: [AppContentService],
  exports: [AppContentService],
  imports: [],
})
export class AppContentModule {}

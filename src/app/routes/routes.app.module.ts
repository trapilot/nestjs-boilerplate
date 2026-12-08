import { Module } from '@nestjs/common'
import { AppContentModule } from 'modules/app-content/app-content.module'
import { AppContentAppController } from 'modules/app-content/controllers/app-content.app.controller'
import { CountryAppController } from 'modules/country/controllers/country.app.controller'
import { CountryModule } from 'modules/country/country.module'
import { CustomerAppController } from 'modules/customer/controllers/customer.app.controller'
import { CustomerAuthController } from 'modules/customer/controllers/customer.auth.controller'
import { CustomerModule } from 'modules/customer/customer.module'
import { DistrictAppController } from 'modules/district/controllers/district.app.controller'
import { DistrictModule } from 'modules/district/district.module'

@Module({
  controllers: [
    CustomerAuthController,
    CustomerAppController,
    AppContentAppController,
    CountryAppController,
    DistrictAppController,
  ],
  imports: [CustomerModule, AppContentModule, CountryModule, DistrictModule],
})
export class RoutesAppModule {}

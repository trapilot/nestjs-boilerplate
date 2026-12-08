import { StrUtil } from 'lib/nest-core'

export const CUSTOMER_DOC_OPERATION = 'Customer'
export const CUSTOMER_DOC_AUTH_OPERATION = 'Authentication'

export const CUSTOMER_AUTH_EOPT_DISABLE = StrUtil.isNotTrue(
  process.env.CUSTOMER_SIGN_UP_EOPT_ENABLE,
)
export const CUSTOMER_AUTH_POPT_DISABLE = StrUtil.isNotTrue(
  process.env.CUSTOMER_SIGN_UP_POPT_ENABLE,
)
export const CUSTOMER_AUTH_GOOGLE_DISABLE = StrUtil.isNotTrue(
  process.env.CUSTOMER_SIGN_UP_GOOGLE_ENABLE,
)
export const CUSTOMER_AUTH_APPLE_DISABLE = StrUtil.isNotTrue(
  process.env.CUSTOMER_SIGN_UP_APPLE_ENABLE,
)

export const CUSTOMER_DOC_ADMIN_QUERY_LIST = [
  {
    name: 'phone',
    allowEmptyValue: true,
    required: false,
    type: 'string',
  },
  {
    name: 'email',
    allowEmptyValue: true,
    required: false,
    type: 'string',
  },
  {
    name: 'name',
    allowEmptyValue: true,
    required: false,
    type: 'string',
  },
  {
    name: 'isActive',
    allowEmptyValue: true,
    required: false,
    type: 'boolean',
  },
]

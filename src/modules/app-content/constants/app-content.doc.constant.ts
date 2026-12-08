import { EnumAppContentType } from '../enums/app-content.enum'

export const APP_CONTENT_DOC_OPERATION = 'App Content'

export const APP_CONTENT_DOC_ADMIN_QUERY_LIST = [
  // {
  //   name: 'categoryId',
  //   allowEmptyValue: false,
  //   required: false,
  //   type: 'number',
  // },
  {
    name: 'type',
    allowEmptyValue: false,
    required: false,
    type: 'string',
    enum: [
      EnumAppContentType.ABOUT_US,
      EnumAppContentType.PRIVACY,
      EnumAppContentType.TERM_AND_CONDITION,
    ],
    enumName: 'EnumContentType',
  },
]

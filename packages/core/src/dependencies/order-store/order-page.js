import {findInvalidFields, isNonNegativeInteger, isObject} from '../../validation/validation.js'
import {OrderStoreError} from './order-store.js'
import {OrderRecord} from './order-record.js'

export const OrderPage = {
  make: (page) => {
    if (!isObject(page)) throw OrderStoreError.invalidRecord('order page', 'is not an object')
    const invalidFields = findInvalidFields(page, shape)
    if (invalidFields.length) throw OrderStoreError.invalidRecord('order page', `has invalid fields: ${invalidFields.join(', ')}`)
    const {list, total} = page
    if (total < list.length) throw OrderStoreError.invalidRecord('order page', 'total is less than list length')
    return {list: list.map(OrderRecord.make), total}
  },

  getList: ({list}) => list,

  getTotal: ({total}) => total,

  getUniqueUserIds: ({list}) => {
    const userIds = list.map(({user}) => user)
    const uniqueUserIds = new Set(userIds)
    return Array.from(uniqueUserIds)
  },

  isEmpty: ({list}) => list.length === 0,
}

const shape = {
  list: Array.isArray,
  total: isNonNegativeInteger,
}

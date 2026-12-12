import {isNonNegativeInteger} from '../../validation/validation.js'
import {makeRecord} from '../records.js'
import {OrderStoreError} from './order-store.js'
import {OrderRecord} from './order-record.js'

export const OrderPage = {
  make: (page) => {
    const {list, total} = makeRecord(page, {
      name: 'order page',
      ErrorType: OrderStoreError,
      shape: {
        list: Array.isArray,
        total: isNonNegativeInteger,
      },
      constraints: {
        'total is less than list length': ({list, total}) => total >= list.length,
      },
    })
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

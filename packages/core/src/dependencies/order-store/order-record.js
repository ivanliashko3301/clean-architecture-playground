import {findInvalidFields, isIsoDate, isNonNegativeNumber, isObject, isString, oneOf, pickFields} from '../../validation/validation.js'
import {OrderStoreError} from './order-store.js'

export const OrderRecord = {
  paymentStatuses: ['paid', 'unpaid'],

  fulfillmentStatuses: ['pending', 'fulfilled'],

  make: (record) => {
    if (!isObject(record)) throw OrderStoreError.invalidRecord('order', 'is not an object')
    const invalidFields = findInvalidFields(record, shape)
    if (invalidFields.length) throw OrderStoreError.invalidRecord('order', `has invalid fields: ${invalidFields.join(', ')}`)
    return pickFields(record, shape)
  },
}

const shape = {
  id: isString,
  createdDate: isIsoDate,
  updatedDate: isIsoDate,
  user: isString,
  sum: isNonNegativeNumber,
  paymentStatus: oneOf(...OrderRecord.paymentStatuses),
  fulfillmentStatus: oneOf(...OrderRecord.fulfillmentStatuses),
  shippingAddress: isString,
}

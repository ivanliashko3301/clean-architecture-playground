import {isIsoDate, isNonNegativeNumber, isString, oneOf} from '../../validation/validation.js'
import {makeRecord} from '../records.js'
import {OrderStoreError} from './order-store.js'

export const OrderRecord = {
  paymentStatuses: ['paid', 'unpaid'],

  fulfillmentStatuses: ['pending', 'fulfilled'],

  make: (record) => makeRecord(record, {
    name: 'order',
    ErrorType: OrderStoreError,
    shape: {
      id: isString,
      createdDate: isIsoDate,
      updatedDate: isIsoDate,
      user: isString,
      sum: isNonNegativeNumber,
      paymentStatus: oneOf(...OrderRecord.paymentStatuses),
      fulfillmentStatus: oneOf(...OrderRecord.fulfillmentStatuses),
      shippingAddress: isString,
    },
  }),
}

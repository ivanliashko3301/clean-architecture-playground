import {AsyncFunctionSpy} from '@borshch/utilities'
import {OrderRecord} from './order-record.js'
import {OrderPage} from './order-page.js'

export class OrderStoreMock {
  getOrder = new AsyncFunctionSpy()
  listOrders = new AsyncFunctionSpy()
  saveOrder = new AsyncFunctionSpy()
  removeOrder = new AsyncFunctionSpy()
}

export const OrderRecordStub = {
  make: ({
    id = 'orderId',
    createdDate = '2024-01-01T00:00:00.000Z',
    updatedDate = '2024-01-01T00:00:00.000Z',
    user = 'userId',
    sum = 0,
    paymentStatus = 'unpaid',
    fulfillmentStatus = 'pending',
    shippingAddress = '',
  } = {}) => OrderRecord.make({id, createdDate, updatedDate, user, sum, paymentStatus, fulfillmentStatus, shippingAddress}),

  makeMany: (count) => Array(count).fill(undefined).map(() => OrderRecordStub.make()),

  makeWithIds: (...ids) => ids.map((id) => OrderRecordStub.make({id})),

  makeCorrupted: (record = {}) => ({...OrderRecordStub.make(), ...record}),
}

export const OrderPageStub = {
  make: ({list = [], total = list.length} = {}) => OrderPage.make({list, total}),

  makeCorrupted: (page = {}) => ({list: [], total: page.list?.length ?? 0, ...page}),
}

import {assert} from 'chai'
import {OrderRecord} from './order-record.js'
import {OrderRecordStub} from './test-fixtures.js'
import {assertInvalidRecord} from '../test-fixtures.js'
import {OrderStoreError} from './order-store.js'

suite('order record', () => {
  suite('make', () => {
    test('return valid record', () => {
      const record = OrderRecordStub.make()
      assert.deepEqual(OrderRecord.make(record), record)
    })

    test('keep only known fields', () => {
      const record = OrderRecordStub.make()
      assert.deepEqual(OrderRecord.make({...record, unknown: 'field'}), record)
    })

    test('reject not an object', () => {
      for (const value of [undefined, null, 'order', 1, []])
        assertInvalidRecord(OrderRecord.make, value, {type: OrderStoreError, message: 'Invalid order record: is not an object'})
    })

    test('reject invalid fields', () => {
      const invalidFields = {
        id: [undefined, 1],
        createdDate: [undefined, '2024-12-24', '2024-12-24T30:57:03.444Z'],
        updatedDate: [undefined, 'yesterday'],
        user: [undefined, {id: 'userId'}],
        sum: [undefined, '1', -1, NaN, Infinity],
        paymentStatus: [undefined, 'refunded'],
        fulfillmentStatus: [undefined, 'shipped'],
        shippingAddress: [undefined, null],
      }

      for (const [field, values] of Object.entries(invalidFields))
        for (const value of values)
          assertInvalidRecord(
            OrderRecord.make,
            OrderRecordStub.makeCorrupted({[field]: value}),
            {type: OrderStoreError, message: `Invalid order record: has invalid fields: ${field}`},
          )
    })

    test('list all invalid fields', () => {
      assertInvalidRecord(
        OrderRecord.make,
        OrderRecordStub.makeCorrupted({id: 1, sum: -1}),
        {type: OrderStoreError, message: 'Invalid order record: has invalid fields: id, sum'},
      )
    })
  })
})

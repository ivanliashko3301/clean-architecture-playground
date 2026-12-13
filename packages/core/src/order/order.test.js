import {assert} from 'chai'
import {InputError} from '../errors/input-error.js'
import {assertCoreError} from '../errors/test-fixtures.js'
import {Order} from './order.js'
import {OrderStub} from './test-fixtures.js'
import {OrderRecordStub} from '../dependencies/order-store/test-fixtures.js'
import {UserRecordStub} from '../dependencies/user-store/test-fixtures.js'

suite('order', () => {
  suite('make', () => {
    test('make initial order', () => {
      assert.deepEqual(Order.make(), {
        data: undefined,
        originalData: undefined,
        busy: false,
        error: undefined,
        hasChanges: false,
        fieldErrors: {},
      })
    })

    test('use data as original data by default', () => {
      const order = Order.make({data: {paymentStatus: 'paid'}})
      assert.deepEqual(order.originalData, {paymentStatus: 'paid'})
      assert.notStrictEqual(order.originalData, order.data)
      assert.isFalse(order.hasChanges)
    })

    test('have changes, when data differs from original data', () => {
      const order = Order.make({
        data: {paymentStatus: 'paid'},
        originalData: {paymentStatus: 'unpaid'},
      })
      assert.isTrue(order.hasChanges)
    })

    test('have changes, when nested data differs from original data', () => {
      const order = Order.make({
        data: {user: {name: 'new name'}},
        originalData: {user: {name: 'old name'}},
      })
      assert.isTrue(order.hasChanges)
    })

    test('support empty values in data', () => {
      const order = Order.make({data: {shippingAddress: null}})
      assert.isFalse(order.hasChanges)
    })
  })

  suite('set loaded', () => {
    test('present order with its user as data and original data', () => {
      const orderRecord = OrderRecordStub.make()
      const userRecord = UserRecordStub.make()
      const order = Order.setLoaded(Order.make(), {orderRecord, userRecord})
      assert.deepEqual(order.data, {...orderRecord, user: userRecord})
      assert.deepEqual(order.originalData, {...orderRecord, user: userRecord})
      assert.notStrictEqual(order.originalData, order.data)
    })

    test('stop being busy', () => {
      const order = Order.setLoaded(Order.make({busy: true}), {
        orderRecord: OrderRecordStub.make(),
        userRecord: UserRecordStub.make(),
      })
      assert.isFalse(order.busy)
    })

    test('reset field errors', () => {
      const withErrors = Order.updateField(OrderStub.makeLoaded(), {name: 'paymentStatus', value: 'refunded'})
      const order = Order.setLoaded(withErrors, {
        orderRecord: OrderRecordStub.make(),
        userRecord: UserRecordStub.make(),
      })
      assert.deepEqual(order.fieldErrors, {})
    })

    test('reset changes', () => {
      const withChanges = Order.updateField(
        OrderStub.makeLoaded({order: {paymentStatus: 'unpaid'}}),
        {name: 'paymentStatus', value: 'paid'},
      )
      const order = Order.setLoaded(withChanges, {
        orderRecord: OrderRecordStub.make(),
        userRecord: UserRecordStub.make(),
      })
      assert.isFalse(order.hasChanges)
    })
  })

  suite('set busy', () => {
    test('set busy state', () => {
      assert.isTrue(Order.setBusy(Order.make(), true).busy)
      assert.isFalse(Order.setBusy(Order.make({busy: true}), false).busy)
    })
  })

  suite('is saving', () => {
    test('false for loaded order', () => {
      assert.isFalse(Order.isSaving(OrderStub.makeLoaded()))
    })

    test('true while loaded order is busy', () => {
      assert.isTrue(Order.isSaving(Order.setBusy(OrderStub.makeLoaded(), true)))
    })

    test('false while order is being rendered', () => {
      assert.isFalse(Order.isSaving(Order.make({busy: true})))
    })
  })

  suite('set failed', () => {
    test('present error and stop being busy', () => {
      const order = Order.setFailed(
        Order.make({busy: true}),
        {message: 'Oj vej', code: 'code', stack: 'stack'},
      )
      assert.deepEqual(order.error, {message: 'Oj vej', code: 'code'})
      assert.isFalse(order.busy)
    })
  })

  suite('has changes', () => {
    test('false for loaded order', () => {
      assert.isFalse(Order.hasChanges(OrderStub.makeLoaded()))
    })

    test('true after field change', () => {
      const order = Order.updateField(
        OrderStub.makeLoaded({order: {paymentStatus: 'unpaid'}}),
        {name: 'paymentStatus', value: 'paid'},
      )
      assert.isTrue(Order.hasChanges(order))
    })

    test('false before order is loaded', () => {
      assert.isFalse(Order.hasChanges(Order.make()))
    })
  })

  suite('has field errors', () => {
    test('false without field errors', () => {
      assert.isFalse(Order.hasFieldErrors(Order.make()))
    })

    test('true with field errors', () => {
      const order = Order.updateField(OrderStub.makeLoaded(), {name: 'shippingAddress', value: ''})
      assert.isTrue(Order.hasFieldErrors(order))
    })
  })

  suite('is editable', () => {
    test('false before order is loaded', () => {
      assert.isFalse(Order.isEditable(Order.make()))
      assert.isFalse(Order.isEditable(Order.make({busy: true})))
    })

    test('true when order is loaded', () => {
      assert.isTrue(Order.isEditable(OrderStub.makeLoaded()))
    })

    test('false while order is being saved', () => {
      assert.isFalse(Order.isEditable(Order.setBusy(OrderStub.makeLoaded(), true)))
    })

    test('false when loading failed', () => {
      const failed = Order.setFailed(Order.make({busy: true}), {message: 'Oj vej'})
      assert.isFalse(Order.isEditable(failed))
    })
  })

  suite('to order record', () => {
    test('return loaded order record', () => {
      const orderRecord = OrderRecordStub.make({id: 'orderId', user: 'userId'})
      const order = OrderStub.makeLoaded({order: orderRecord, user: {id: 'userId'}})
      assert.deepEqual(Order.toOrderRecord(order), orderRecord)
    })

    test('include changed fields', () => {
      const orderRecord = OrderRecordStub.make({paymentStatus: 'unpaid', shippingAddress: 'old address'})
      const order = [
        {name: 'paymentStatus', value: 'paid'},
        {name: 'shippingAddress', value: 'new address'},
      ].reduce(Order.updateField, OrderStub.makeLoaded({order: orderRecord}))
      assert.deepEqual(
        Order.toOrderRecord(order),
        {...orderRecord, paymentStatus: 'paid', shippingAddress: 'new address'},
      )
    })

    test('reference user by id', () => {
      const order = OrderStub.makeLoaded({user: {id: 'anotherUserId'}})
      assert.equal(Order.toOrderRecord(order).user, 'anotherUserId')
    })
  })

  suite('update field', () => {
    test('update field value', () => {
      const order = OrderStub.makeLoaded({order: {paymentStatus: 'unpaid'}})
      const updated = Order.updateField(order, {name: 'paymentStatus', value: 'paid'})
      assert.deepEqual(updated.data, {...order.data, paymentStatus: 'paid'})
    })

    test('keep original data', () => {
      const order = OrderStub.makeLoaded({order: {paymentStatus: 'unpaid'}})
      const updated = Order.updateField(order, {name: 'paymentStatus', value: 'paid'})
      assert.deepEqual(updated.originalData, order.originalData)
    })

    test('determine changes against original data', () => {
      const initial = OrderStub.makeLoaded({order: {paymentStatus: 'unpaid'}})
      const changed = Order.updateField(initial, {name: 'paymentStatus', value: 'paid'})
      const reverted = Order.updateField(changed, {name: 'paymentStatus', value: 'unpaid'})
      assert.isTrue(changed.hasChanges)
      assert.isFalse(reverted.hasChanges)
    })

    ;[
      ['paymentStatus', 'paid'], ['paymentStatus', 'unpaid'],
      ['fulfillmentStatus', 'pending'], ['fulfillmentStatus', 'fulfilled'],
      ['shippingAddress', 'address'],
    ].forEach(([name, value]) => {
      test(`accept valid value: ${name} = ${value}`, () => {
        const order = Order.updateField(OrderStub.makeLoaded(), {name, value})
        assert.deepEqual(order.fieldErrors, {})
      })
    })

    ;[
      ['paymentStatus', 'refunded', {code: 'not-allowed-value', message: 'Payment status must be one of: paid, unpaid'}],
      ['fulfillmentStatus', 'shipped', {
        code: 'not-allowed-value',
        message: 'Fulfillment status must be one of: pending, fulfilled',
      }],
      ['shippingAddress', '', {code: 'required', message: 'Shipping address is required'}],
      ['shippingAddress', '  ', {code: 'required', message: 'Shipping address is required'}],
      ['shippingAddress', undefined, {code: 'required', message: 'Shipping address is required'}],
    ].forEach(([name, value, fieldError]) => {
      test(`present field error for invalid value: ${name} = ${JSON.stringify(value)}`, () => {
        const order = Order.updateField(OrderStub.makeLoaded(), {name, value})
        assert.deepEqual(order.fieldErrors, {[name]: fieldError})
        assert.equal(order.data[name], value)
      })
    })

    test('keep errors of other fields', () => {
      const withErrors = [
        {name: 'paymentStatus', value: 'refunded'},
        {name: 'shippingAddress', value: ''},
        {name: 'paymentStatus', value: 'paid'},
      ].reduce(Order.updateField, OrderStub.makeLoaded())
      assert.deepEqual(Object.keys(withErrors.fieldErrors), ['shippingAddress'])
    })

    ;['id', 'createdDate', 'updatedDate', 'user', 'sum', 'unknown'].forEach((name) => {
      test(`reject not editable field: ${name}`, () => {
        assertCoreError(() => Order.updateField(OrderStub.makeLoaded(), {name, value: 'value'}), {
          type: InputError,
          message: `Order field "${name}" is not editable`,
          code: 'field-not-editable',
        })
      })
    })

    ;[
      ['not loaded', () => Order.make()],
      ['loading', () => Order.make({busy: true})],
      ['saving', () => Order.setBusy(OrderStub.makeLoaded(), true)],
    ].forEach(([state, makeOrder]) => {
      test(`reject update of ${state} order`, () => {
        assertCoreError(
          () => Order.updateField(makeOrder(), {name: 'paymentStatus', value: 'paid'}),
          {type: InputError, message: 'Order is not editable', code: 'order-not-editable'},
        )
      })
    })
  })
})

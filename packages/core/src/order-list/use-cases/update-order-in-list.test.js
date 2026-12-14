import {assert} from 'chai'
import {assertCoreErrorAsync} from '../../errors/test-fixtures.js'
import {InputError} from '../../errors/input-error.js'
import {OrderRecordStub} from '../../dependencies/order-store/test-fixtures.js'
import {setupRenderedOrderList} from '../test-fixtures.js'

suite('update order in list', () => {
  test('update order data', async () => {
    const {orderList, presentation} = await setupRenderedOrderList({
      orders: [OrderRecordStub.make({id: 'id', paymentStatus: 'unpaid', fulfillmentStatus: 'pending'})],
    })

    await orderList.updateOrder('id', {paymentStatus: 'paid'})
    assert.equal(presentation.get().orders.at(0).paymentStatus, 'paid')

    await orderList.updateOrder('id', {paymentStatus: 'unpaid'})
    assert.equal(presentation.get().orders.at(0).paymentStatus, 'unpaid')

    await orderList.updateOrder('id', {fulfillmentStatus: 'fulfilled'})
    assert.equal(presentation.get().orders.at(0).fulfillmentStatus, 'fulfilled')

    await orderList.updateOrder('id', {fulfillmentStatus: 'pending'})
    assert.equal(presentation.get().orders.at(0).fulfillmentStatus, 'pending')

    await orderList.updateOrder('id', {paymentStatus: 'paid', fulfillmentStatus: 'fulfilled'})
    assert.deepInclude(presentation.get().orders.at(0), {paymentStatus: 'paid', fulfillmentStatus: 'fulfilled'})
  })

  test('update order by id', async () => {
    const {orderList, presentation} = await setupRenderedOrderList({
      orders: [
        OrderRecordStub.make({id: 'notUpdatingId', paymentStatus: 'unpaid'}),
        OrderRecordStub.make({id: 'id', paymentStatus: 'unpaid'}),
        OrderRecordStub.make({id: 'anotherId', paymentStatus: 'unpaid'}),
      ],
    })

    await orderList.updateOrder('id', {paymentStatus: 'paid'})
    assert.equal(presentation.get().orders.at(1).paymentStatus, 'paid')

    await orderList.updateOrder('anotherId', {paymentStatus: 'paid'})
    assert.equal(presentation.get().orders.at(2).paymentStatus, 'paid')

    assert.equal(presentation.get().orders.at(0).paymentStatus, 'unpaid')
  })

  test('reject updating order, which is being removed', async () => {
    const {orderList, presentation, notifier, orderStore} = await setupRenderedOrderList({
      orders: [OrderRecordStub.make({id: 'id', paymentStatus: 'unpaid'})],
    })
    notifier.confirm.defer()
    orderStore.removeOrder.defer()
    const removing = orderList.removeOrder('id')
    await notifier.confirm.resolve(0, true)
    const removingPresentation = presentation.get()

    await assertCoreErrorAsync(() => orderList.updateOrder('id', {paymentStatus: 'paid'}), {
      type: InputError,
      message: 'Order "id" is being updated',
      code: 'order-is-updating',
    })
    assert.deepEqual(presentation.get(), removingPresentation)
    await orderStore.removeOrder.resolve(0)
    await removing
  })

  test('reject updating order, which is not in the list', async () => {
    const {orderList} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})

    await assertCoreErrorAsync(() => orderList.updateOrder('unknownId', {paymentStatus: 'paid'}), {
      type: InputError,
      message: 'Order "unknownId" is not in the list',
      code: 'order-not-in-list',
    })
  })

  ;[undefined, null, 'paid'].forEach((updates) => {
    test(`reject updates, which are not an object: ${JSON.stringify(updates)}`, async () => {
      const {orderList} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})

      await assertCoreErrorAsync(() => orderList.updateOrder('id', updates), {
        type: InputError,
        message: 'Order updates must be an object',
        code: 'invalid-updates',
      })
    })
  })

  test('reject not updatable fields', async () => {
    const {orderList, presentation} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})
    const renderedPresentation = presentation.get()

    await assertCoreErrorAsync(
      () => orderList.updateOrder('id', {paymentStatus: 'paid', id: 'newId', updating: true, user: 'name', unknown: 1}),
      {
        type: InputError,
        message: 'Order list fields are not updatable: id, updating, user, unknown',
        code: 'field-not-updatable',
      },
    )
    assert.deepEqual(presentation.get(), renderedPresentation)
  })

  test('reject invalid field values', async () => {
    const {orderList, presentation} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})
    const renderedPresentation = presentation.get()

    await assertCoreErrorAsync(
      () => orderList.updateOrder('id', {paymentStatus: 'refunded', fulfillmentStatus: 'shipped'}),
      {
        type: InputError,
        message: 'Order list fields have invalid values: paymentStatus, fulfillmentStatus',
        code: 'invalid-field-value',
      },
    )
    assert.deepEqual(presentation.get(), renderedPresentation)
  })
})

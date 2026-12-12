import {assert} from 'chai'
import {InputError} from '../../errors/input-error.js'
import {setupLoadedOrder, setupOrder} from '../test-fixtures.js'
import {OrderRecordStub} from '../../dependencies/order-store/test-fixtures.js'
import {UserRecordStub} from '../../dependencies/user-store/test-fixtures.js'

suite('Save order', () => {
  test('present loader', async () => {
    const {order, presentation} = await setupLoadedOrder()

    await order.save()
    assert.isTrue(presentation.get().busy)
  })

  ;[
    {id: '1', userId: 'userId'},
    {id: '2', userId: 'anotherUserId'},
  ].forEach(({id, userId}) => {
    test('save order to data store', async () => {
      const orderRecord = OrderRecordStub.make({id, user: userId})
      const {order, orderStore} = await setupLoadedOrder({order: orderRecord, user: UserRecordStub.make({id: userId})})

      await order.save()

      assert.deepEqual(orderStore.saveOrder.lastCall, [orderRecord])
    })
  })

  test('save changed fields to data store', async () => {
    const orderRecord = OrderRecordStub.make({paymentStatus: 'unpaid', shippingAddress: 'old address'})
    const {order, orderStore} = await setupLoadedOrder({order: orderRecord})
    order.changeField('paymentStatus', 'paid')
    order.changeField('shippingAddress', 'new address')

    await order.save()

    assert.deepEqual(orderStore.saveOrder.lastCall, [
      {...orderRecord, paymentStatus: 'paid', shippingAddress: 'new address'},
    ])
  })

  ;['Oj vej', 'Oj vavoj'].forEach((message) => {
    test('show error notification, when saving failed', async () => {
      const {order, presentation, orderStore, notifier} = await setupLoadedOrder()
      orderStore.saveOrder.fails(new Error(message))

      await order.save()

      assert.deepEqual(notifier.showNotification.lastCall, [{type: 'error', message}])
      assert.isFalse(presentation.get().busy)
    })
  })

  test('close order form after successful saving', async () => {
    const {order, navigator} = await setupLoadedOrder()

    await order.save()

    assert.deepEqual(navigator.close.called, true)
  })

  test('reject saving, when order has field errors', async () => {
    const {order, presentation, orderStore, navigator} = await setupLoadedOrder()
    order.changeField('paymentStatus', 'refunded')
    const presentationWithErrors = presentation.get()

    const error = await order.save().catch((error) => error)

    assert.instanceOf(error, InputError)
    assert.equal(error.message, 'Order with field errors cannot be saved')
    assert.equal(error.code, 'order-has-field-errors')
    assert.isFalse(orderStore.saveOrder.called)
    assert.isFalse(navigator.close.called)
    assert.deepEqual(presentation.get(), presentationWithErrors)
  })

  test('save, when field errors are fixed', async () => {
    const {order, orderStore} = await setupLoadedOrder()
    order.changeField('paymentStatus', 'refunded')
    order.changeField('paymentStatus', 'paid')

    await order.save()

    assert.isTrue(orderStore.saveOrder.called)
  })

  test('reject saving, when order is not loaded', async () => {
    const {order, orderStore} = setupOrder()

    const error = await order.save().catch((error) => error)

    assert.instanceOf(error, InputError)
    assert.equal(error.message, 'Order is not editable')
    assert.equal(error.code, 'order-not-editable')
    assert.isFalse(orderStore.saveOrder.called)
  })

  test('reject saving, while order is being saved', async () => {
    const {order, orderStore} = await setupLoadedOrder()
    orderStore.saveOrder.defer()
    const saving = order.save()

    const error = await order.save().catch((error) => error)

    assert.instanceOf(error, InputError)
    assert.equal(error.code, 'order-not-editable')
    assert.equal(orderStore.saveOrder.callCount, 1)
    await orderStore.saveOrder.resolve(0)
    await saving
  })
})

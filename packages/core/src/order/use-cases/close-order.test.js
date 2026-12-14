import {assert} from 'chai'
import {setupLoadedOrder} from '../test-fixtures.js'
import {OrderRecordStub} from '../../dependencies/order-store/test-fixtures.js'

suite('Close order', () => {
  test('close order form', async () => {
    const {order, navigator} = await setupLoadedOrder()

    await order.close()

    assert.deepEqual(navigator.close.called, true)
  })

  test('do not close, when has changes and closing is not confirmed', async () => {
    const {order, notifier, navigator} = await setupLoadedOrder({order: OrderRecordStub.make({paymentStatus: 'unpaid'})})
    order.changeField('paymentStatus', 'paid')
    notifier.confirm
      .for('Changes will be lost. Are you sure you want to close this order?', {type: 'warning'})
      .returns(false)

    await order.close()

    assert.deepEqual(navigator.close.called, false)
  })

  test('close, when has changes and closing is confirmed', async () => {
    const {order, notifier, navigator} = await setupLoadedOrder({order: OrderRecordStub.make({paymentStatus: 'unpaid'})})
    order.changeField('paymentStatus', 'paid')
    notifier.confirm
      .for('Changes will be lost. Are you sure you want to close this order?', {type: 'warning'})
      .returns(true)

    await order.close()

    assert.deepEqual(navigator.close.called, true)
  })
})

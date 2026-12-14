import {assert} from 'chai'
import {assertCoreErrorAsync} from '../../errors/test-fixtures.js'
import {InputError} from '../../errors/input-error.js'
import {NavigatorError} from '../../dependencies/navigator/navigator.js'
import {OrderRecordStub} from '../../dependencies/order-store/test-fixtures.js'
import {setupRenderedOrderList} from '../test-fixtures.js'

suite('open order', () => {
  test('navigate to order', async () => {
    const {orderList, navigator} = await setupRenderedOrderList({
      orders: [OrderRecordStub.make({id: 'id'}), OrderRecordStub.make({id: 'anotherId'})],
    })

    await orderList.openOrder('id')
    assert.deepEqual(navigator.open.lastCall, ['/order?id=id'])

    await orderList.openOrder('anotherId')
    assert.deepEqual(navigator.open.lastCall, ['/order?id=anotherId'])
  })

  test('reject opening order, which is being removed', async () => {
    const {orderList, navigator, notifier, orderStore} = await setupRenderedOrderList({
      orders: [OrderRecordStub.make({id: 'id'})],
    })
    notifier.confirm.defer()
    orderStore.removeOrder.defer()
    const removing = orderList.removeOrder('id')
    await notifier.confirm.resolve(0, true)

    await assertCoreErrorAsync(() => orderList.openOrder('id'), {
      type: InputError,
      message: 'Order "id" is being updated',
      code: 'order-is-updating',
    })
    assert.isFalse(navigator.open.called)
    await orderStore.removeOrder.resolve(0)
    await removing
  })

  test('reject opening order, which is not in the list', async () => {
    const {orderList, navigator} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})

    await assertCoreErrorAsync(() => orderList.openOrder('unknownId'), {
      type: InputError,
      message: 'Order "unknownId" is not in the list',
      code: 'order-not-in-list',
    })
    assert.isFalse(navigator.open.called)
  })

  test('present error when navigation failed', async () => {
    const {orderList, navigator, notifier} = await setupRenderedOrderList({orders: [OrderRecordStub.make({id: 'id'})]})

    navigator.open.fails(new NavigatorError('Oj vej', {code: '001'}))
    await orderList.openOrder('id')
    assert.deepEqual(notifier.showNotification.lastCall, [{type: 'error', message: 'Oj vej'}])

    navigator.open.fails(new NavigatorError('Oj vavoj', {code: '002'}))
    await orderList.openOrder('id')
    assert.deepEqual(notifier.showNotification.lastCall, [{type: 'error', message: 'Oj vavoj'}])
  })
})

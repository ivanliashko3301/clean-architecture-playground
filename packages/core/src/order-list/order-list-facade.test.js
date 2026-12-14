import {assert} from 'chai'
import {setupOrderList} from './test-fixtures.js'
import {OrderPageStub, OrderRecordStub} from '../dependencies/order-store/test-fixtures.js'

suite('order list facade', () => {
  test('notify presentation subscribers about order list changes', async () => {
    const {orderList, presentation, orderStore} = setupOrderList()
    orderStore.listOrders.returns(OrderPageStub.make({list: [OrderRecordStub.make({id: '1'})]}))
    const notifications = []
    presentation.subscribe(({loading, orders}) => notifications.push({loading, ids: orders.map(({id}) => id)}))

    await orderList.render()

    assert.deepEqual(notifications, [
      {loading: false, ids: []},
      {loading: true, ids: []},
      {loading: false, ids: ['1']},
    ])
  })

  test('stop notifying unsubscribed presentation subscriber', async () => {
    const {orderList, presentation} = setupOrderList()
    let count = 0
    const subscriber = () => count++
    presentation.subscribe(subscriber)

    presentation.unsubscribe(subscriber)
    await orderList.render()

    assert.equal(count, 0)
  })
})

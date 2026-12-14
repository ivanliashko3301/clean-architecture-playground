import {assert} from 'chai'
import {setupOrder} from './test-fixtures.js'

suite('order facade', () => {
  test('notify presentation subscribers about order changes', async () => {
    const {order, presentation} = setupOrder()
    const statuses = []
    presentation.subscribe(({status}) => statuses.push(status))

    await order.render('id')

    assert.deepEqual(statuses, ['loading', 'editing'])
  })

  test('stop notifying unsubscribed presentation subscriber', async () => {
    const {order, presentation} = setupOrder()
    const statuses = []
    const subscriber = ({status}) => statuses.push(status)
    presentation.subscribe(subscriber)

    presentation.unsubscribe(subscriber)
    await order.render('id')

    assert.deepEqual(statuses, [])
  })
})

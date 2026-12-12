import {assert} from 'chai'
import {assertCoreErrorAsync} from '../../errors/test-fixtures.js'
import {InputError} from '../../errors/input-error.js'
import {OrderStoreError} from '../../dependencies/order-store/order-store.js'
import {OrderListPresentationStub, setupOrderList} from '../test-fixtures.js'
import {OrderRecordStub, OrderPageStub} from '../../dependencies/order-store/test-fixtures.js'
import {UserRecordStub} from '../../dependencies/user-store/test-fixtures.js'

suite('update order list', () => {
  test('present empty list', async () => {
    const {orderList, presentation, orderStore} = setupOrderList({
      presentation: OrderListPresentationStub.make({offset: 0, limit: 20}),
    })
    orderStore.listOrders.defer()

    const updating = orderList.update()
    assert.deepEqual(presentation.get(), {loading: true, list: [], error: undefined, offset: 0, limit: 20, total: 0})
    assert.deepEqual(orderStore.listOrders.lastCall[0], {offset: 0, limit: 20})

    await orderStore.listOrders.resolve(0, OrderPageStub.make({list: [], total: 0}))
    await updating
    assert.deepEqual(presentation.get(), {loading: false, list: [], error: undefined, offset: 0, limit: 20, total: 0})
  })

  ;[
    {message: 'Oj vej', code: '001'},
    {message: 'Oj vavoj', code: '100'},
  ].forEach(({message, code}) => {
    test('present error, when data getting failed and list is empty', async () => {
      const {orderList, presentation, orderStore} = setupOrderList()
      orderStore.listOrders.fails(new OrderStoreError(message, {code}))

      await orderList.update()

      assert.deepInclude(presentation.get(), {
        loading: false,
        error: {message, code},
      })
    })
  })

  ;[{
    page: OrderPageStub.makeCorrupted({total: -1}),
    users: [],
    message: 'Invalid order page record: has invalid fields: total',
  }, {
    page: OrderPageStub.make({list: [OrderRecordStub.make()]}),
    users: [UserRecordStub.makeCorrupted({name: null})],
    message: 'Invalid user record: has invalid fields: name',
  }, {
    page: OrderPageStub.make({list: [OrderRecordStub.make()]}),
    users: undefined,
    message: 'Invalid user records: is not a list',
  }].forEach(({page, users, message}) => {
    test('present error, when data store returns invalid data', async () => {
      const {orderList, presentation, orderStore, userStore} = setupOrderList()
      orderStore.listOrders.returns(page)
      userStore.getUsers.returns(users)

      await orderList.update()

      assert.deepInclude(presentation.get(), {
        loading: false,
        error: {message, code: 'invalid-record'},
      })
    })
  })

  test('hide error from previous loading', async () => {
    const {orderList, presentation, orderStore} = setupOrderList()
    orderStore.listOrders.defer()

    const firstUpdating = orderList.update()
    await orderStore.listOrders.reject(0, new OrderStoreError('Oj vej', {code: '001'}))
    await firstUpdating
    assert.deepInclude(presentation.get(), {
      loading: false,
      error: {
        message: 'Oj vej',
        code: '001',
      },
    })

    const secondUpdating = orderList.update()
    assert.deepInclude(presentation.get(), {
      loading: true,
      error: undefined,
    })

    await orderStore.listOrders.resolve(1, OrderPageStub.make())
    await secondUpdating
  })

  ;[
    {message: 'Oj vej', code: '001'},
    {message: 'Oj vavoj', code: '100'},
  ].forEach(({message, code}) => {
    test('show error notification, when data getting failed and list is not empty', async () => {
      const {orderList, presentation, orderStore, notifier} = setupOrderList({
        presentation: OrderListPresentationStub.make({list: [OrderListPresentationStub.makeOrder()]}),
      })
      orderStore.listOrders.fails(new OrderStoreError(message, {code}))

      await orderList.update()

      assert.deepEqual(notifier.showNotification.lastCall, [{type: 'error', message}])
      assert.deepInclude(presentation.get(), {loading: false, error: undefined})
    })
  })

  ;[{
    initialMetadata: {offset: 0, limit: 1},
    orderCount: 1,
    total: 1,
    offset: 1,
  }, {
    initialMetadata: {offset: 1, limit: 2},
    orderCount: 2,
    total: 3,
    offset: 3,
  }].forEach(({initialMetadata, orderCount, offset, total}) => {
    test('update order list meta data', async () => {
      const {orderList, presentation, orderStore} = setupOrderList({
        presentation: OrderListPresentationStub.make(initialMetadata),
      })
      orderStore.listOrders
        .for(initialMetadata)
        .returns(OrderPageStub.make({list: OrderRecordStub.makeMany(orderCount), total}))

      await orderList.update()

      assert.deepInclude(presentation.get(), {offset, total})
    })
  })

  ;[{
    orderData: {
      id: 'id',
      createdDate: '2023-11-12T08:12:01.010Z',
      user: 'userId',
      sum: 0.5,
      paymentStatus: 'unpaid',
      fulfillmentStatus: 'pending',
    },
    userData: {id: 'userId', name: 'User Name'},
  }, {
    orderData: {
      id: 'anotherId',
      createdDate: '2024-07-10T11:55:20.390Z',
      user: 'anotherUserId',
      sum: 5.6,
      paymentStatus: 'paid',
      fulfillmentStatus: 'fulfilled',
    },
    userData: {id: 'anotherUserId', name: 'another user name'},
  }].forEach(({orderData, userData}) => {
    test('present order data', async () => {
      const {orderList, presentation, orderStore, userStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({offset: 0, limit: 1}),
      })
      orderStore.listOrders.for({offset: 0, limit: 1})
        .returns(OrderPageStub.make({list: [OrderRecordStub.make(orderData)]}))
      userStore.getUsers.for([userData.id])
        .returns([UserRecordStub.make((userData))])

      await orderList.update()

      assert.deepEqual(presentation.get().list, [{
        id: orderData.id,
        createdDate: orderData.createdDate,
        sum: orderData.sum,
        paymentStatus: orderData.paymentStatus,
        fulfillmentStatus: orderData.fulfillmentStatus,
        user: userData.name,
        updating: false,
      }])
    })
  })

  test('present all orders data', async () => {
    const {orderList, presentation, orderStore, userStore} = setupOrderList({
      presentation: OrderListPresentationStub.make({offset: 0, limit: 1}),
    })
    orderStore.listOrders.for({offset: 0, limit: 1}).returns(OrderPageStub.make({
      list: [OrderRecordStub.make({
        id: 'id',
        createdDate: '2023-11-12T08:12:01.010Z',
        user: 'userId',
        sum: 0.5,
        paymentStatus: 'unpaid',
        fulfillmentStatus: 'pending',
      }), OrderRecordStub.make({
        id: 'anotherId',
        createdDate: '2024-07-10T11:55:20.390Z',
        user: 'anotherUserId',
        sum: 5.6,
        paymentStatus: 'paid',
        fulfillmentStatus: 'fulfilled',
      })],
    }))
    userStore.getUsers
      .for(['userId', 'anotherUserId'])
      .returns([
        UserRecordStub.make({id: 'userId', name: 'user name'}),
        UserRecordStub.make({id: 'anotherUserId', name: 'another user name'}),
      ])

    await orderList.update()

    assert.deepEqual(presentation.get().list, [{
      id: 'id',
      createdDate: '2023-11-12T08:12:01.010Z',
      user: 'user name',
      sum: 0.5,
      paymentStatus: 'unpaid',
      fulfillmentStatus: 'pending',
      updating: false,
    }, {
      id: 'anotherId',
      createdDate: '2024-07-10T11:55:20.390Z',
      user: 'another user name',
      sum: 5.6,
      paymentStatus: 'paid',
      fulfillmentStatus: 'fulfilled',
      updating: false,
    }])
  })

  test('present orders of the same user', async () => {
    const {orderList, presentation, orderStore, userStore} = setupOrderList({
      presentation: OrderListPresentationStub.make({offset: 0, limit: 1}),
    })
    orderStore.listOrders
      .for({offset: 0, limit: 1})
      .returns(OrderPageStub.make({
        list: [OrderRecordStub.make({user: 'userId'}), OrderRecordStub.make({user: 'userId'})],
      }))
    userStore.getUsers.for(['userId']).returns([UserRecordStub.make({id: 'userId', name: 'user name'})])

    await orderList.update()

    assert.deepEqual(presentation.get().list.at(0).user, 'user name')
    assert.deepEqual(presentation.get().list.at(1).user, 'user name')
    assert.deepEqual(userStore.getUsers.theOnlyCall[0], ['userId'])
  })

  test('loads more items to list by default', async () => {
    const {orderList, presentation, orderStore} = setupOrderList({
      presentation: OrderListPresentationStub.make({offset: 0, limit: 1}),
    })
    orderStore.listOrders.for({offset: 0, limit: 1}).returns(OrderPageStub.make({
      list: [OrderRecordStub.make({id: 'id'})],
    }))
    orderStore.listOrders.for({offset: 1, limit: 1}).returns(OrderPageStub.make({
      list: [OrderRecordStub.make({id: 'anotherId'})],
    }))

    await orderList.update()
    const {list: listAfterFirstUpdate} = presentation.get()
    assert.equal(listAfterFirstUpdate.length, 1)
    assert.equal(listAfterFirstUpdate.at(0).id, 'id')

    await orderList.update()
    const {list: listAfterSecondUpdate} = presentation.get()
    assert.equal(listAfterSecondUpdate.length, 2)
    assert.equal(listAfterSecondUpdate.at(0).id, 'id')
    assert.equal(listAfterSecondUpdate.at(1).id, 'anotherId')
  })

  ;[{
    initialOrder: {paymentStatus: 'unpaid'},
    updatedOrder: {paymentStatus: 'paid'},
  }, {
    initialOrder: {fulfillmentStatus: 'pending'},
    updatedOrder: {fulfillmentStatus: 'fulfilled'},
  }, {
    initialOrder: {paymentStatus: 'unpaid', fulfillmentStatus: 'pending'},
    updatedOrder: {paymentStatus: 'paid', fulfillmentStatus: 'fulfilled'},
  }].forEach(({initialOrder, updatedOrder}) => {
    test('refresh order list item', async () => {
      const {orderList, presentation, orderStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({
          offset: 1,
          limit: 1,
          list: [OrderListPresentationStub.makeOrder(initialOrder)],
        }),
      })
      orderStore.listOrders.for({offset: 0, limit: 1})
        .returns(OrderPageStub.make({list: [OrderRecordStub.make(updatedOrder)]}))

      await orderList.update({refresh: true})

      const {list} = presentation.get()
      assert.deepInclude(list.at(0), updatedOrder)
    })
  })

  test('refresh all order list items', async () => {
    const {orderList, presentation, orderStore} = setupOrderList({
      presentation: OrderListPresentationStub.make({
        offset: 2,
        limit: 1,
        list: [
          OrderListPresentationStub.makeOrder({paymentStatus: 'unpaid'}),
          OrderListPresentationStub.makeOrder({fulfillmentStatus: 'pending'}),
        ],
      }),
    })
    orderStore.listOrders.for({offset: 0, limit: 2}).returns(OrderPageStub.make({
      list: [
        OrderRecordStub.make({paymentStatus: 'paid'}),
        OrderRecordStub.make({fulfillmentStatus: 'fulfilled'}),
      ],
    }))

    await orderList.update({refresh: true})

    const {list} = presentation.get()
    assert.deepInclude(list.at(0), {paymentStatus: 'paid'})
    assert.deepInclude(list.at(1), {fulfillmentStatus: 'fulfilled'})
  })

  ;[
    {currentOffset: 2},
    {currentOffset: 3},
  ].forEach(({currentOffset}) => {
    test('refresh order list of different length', async () => {
      const {orderList, presentation, orderStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({
          offset: currentOffset,
          limit: 1,
          list: OrderListPresentationStub.makeOrders(currentOffset),
        }),
      })
      orderStore.listOrders.for({offset: 0, limit: currentOffset}).returns(OrderPageStub.make({
        list: OrderRecordStub.makeMany(currentOffset),
      }))

      await orderList.update({refresh: true})

      const {list, offset} = presentation.get()
      assert.equal(list.length, currentOffset)
      assert.equal(offset, currentOffset)
    })
  })

  test('reject updating, while order list is loading', async () => {
    const {orderList, orderStore} = setupOrderList({presentation: OrderListPresentationStub.make({limit: 1})})
    orderStore.listOrders.defer()
    const updating = orderList.update()

    await assertCoreErrorAsync(() => orderList.update(), {
      type: InputError,
      message: 'Order list is already loading',
      code: 'order-list-is-loading',
    })
    assert.equal(orderStore.listOrders.callCount, 1)
    await orderStore.listOrders.resolve(0, OrderPageStub.make())
    await updating
  })

  test('refresh empty order list with first page', async () => {
    const {orderList, presentation, orderStore} = setupOrderList({presentation: OrderListPresentationStub.make({limit: 2})})
    orderStore.listOrders.for({offset: 0, limit: 2})
      .returns(OrderPageStub.make({list: OrderRecordStub.makeMany(2), total: 5}))

    await orderList.update({refresh: true})

    const {list, offset} = presentation.get()
    assert.equal(list.length, 2)
    assert.equal(offset, 2)
  })

  test('continue after refreshed orders, when loading more', async () => {
    const {orderList, presentation, orderStore} = setupOrderList({presentation: OrderListPresentationStub.make({limit: 2})})
    orderStore.listOrders.for({offset: 0, limit: 2})
      .returns(OrderPageStub.make({list: OrderRecordStub.makeMany(2), total: 5}))
    orderStore.listOrders.for({offset: 2, limit: 2})
      .returns(OrderPageStub.make({list: OrderRecordStub.makeMany(2), total: 5}))

    await orderList.update({refresh: true})
    await orderList.update()

    const {list, offset} = presentation.get()
    assert.equal(list.length, 4)
    assert.equal(offset, 4)
  })

  suite('aborting', () => {
    const ids = (presentation) => presentation.get().list.map(({id}) => id)
    const makePage = (...ids) => OrderPageStub.make({list: ids.map((id) => OrderRecordStub.make({id})), total: 10})

    test('pass abort signal to data store requests', async () => {
      const {orderList, orderStore, userStore} = setupOrderList()
      orderStore.listOrders.returns(makePage('1'))

      await orderList.update()

      const [, {signal: ordersSignal}] = orderStore.listOrders.theOnlyCall
      const [, {signal: usersSignal}] = userStore.getUsers.theOnlyCall
      assert.instanceOf(ordersSignal, AbortSignal)
      assert.strictEqual(usersSignal, ordersSignal)
      assert.isFalse(ordersSignal.aborted)
    })

    ;[{}, {refresh: true}].forEach((options) => {
      test(`abort ${options.refresh ? 'refreshing' : 'loading'}, when refreshing`, async () => {
        const {orderList, orderStore} = setupOrderList()
        orderStore.listOrders.defer()
        const updating = orderList.update(options)

        const refreshing = orderList.update({refresh: true})

        const [[, {signal: abortedSignal}], [, {signal}]] = orderStore.listOrders.calls
        assert.isTrue(abortedSignal.aborted)
        assert.isFalse(signal.aborted)
        await orderStore.listOrders.resolve(0, OrderPageStub.make())
        await orderStore.listOrders.resolve(1, OrderPageStub.make())
        await Promise.all([updating, refreshing])
      })
    })

    test('reject loading next page, while refreshing', async () => {
      const {orderList, orderStore} = setupOrderList()
      orderStore.listOrders.defer()
      const refreshing = orderList.update({refresh: true})

      await assertCoreErrorAsync(() => orderList.update(), {
        type: InputError,
        message: 'Order list is already loading',
        code: 'order-list-is-loading',
      })
      const [, {signal}] = orderStore.listOrders.theOnlyCall
      assert.isFalse(signal.aborted)
      await orderStore.listOrders.resolve(0, OrderPageStub.make())
      await refreshing
    })

    test('ignore aborted page, which arrives after refreshed one', async () => {
      const {orderList, presentation, orderStore, userStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({limit: 2, list: ['1', '2'].map((id) => OrderListPresentationStub.makeOrder({id}))}),
      })
      orderStore.listOrders.defer()
      userStore.getUsers.defer()
      const loading = orderList.update()
      const refreshing = orderList.update({refresh: true})

      await orderStore.listOrders.resolve(1, makePage('refreshed1', 'refreshed2'))
      await userStore.getUsers.resolve(0, [])
      await refreshing
      await orderStore.listOrders.resolve(0, makePage('stale'))
      await loading

      assert.deepEqual(ids(presentation), ['refreshed1', 'refreshed2'])
      assert.deepInclude(presentation.get(), {offset: 2, loading: false})
    })

    test('ignore aborted page, which arrives before refreshed one', async () => {
      const {orderList, presentation, orderStore, userStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({limit: 2, list: ['1', '2'].map((id) => OrderListPresentationStub.makeOrder({id}))}),
      })
      orderStore.listOrders.defer()
      userStore.getUsers.defer()
      const loading = orderList.update()
      const refreshing = orderList.update({refresh: true})

      await orderStore.listOrders.resolve(0, makePage('stale'))
      await loading
      assert.deepEqual(ids(presentation), ['1', '2'])
      assert.isTrue(presentation.get().loading)

      await orderStore.listOrders.resolve(1, makePage('refreshed1', 'refreshed2'))
      await userStore.getUsers.resolve(0, [])
      await refreshing

      assert.deepEqual(ids(presentation), ['refreshed1', 'refreshed2'])
      assert.deepInclude(presentation.get(), {offset: 2, loading: false})
    })

    test('ignore aborted page, when refreshed while loading its users', async () => {
      const {orderList, presentation, orderStore, userStore} = setupOrderList({
        presentation: OrderListPresentationStub.make({limit: 2, list: ['1', '2'].map((id) => OrderListPresentationStub.makeOrder({id}))}),
      })
      orderStore.listOrders.defer()
      userStore.getUsers.defer()

      const loading = orderList.update()
      const stalePage = orderStore.listOrders.resolve(0, makePage('stale'))
      await stalePage
      const refreshing = orderList.update({refresh: true})
      const stalePageUsers = userStore.getUsers.resolve(0, [])
      await stalePageUsers
      await loading

      assert.deepEqual(ids(presentation), ['1', '2'])

      const refreshedPage = orderStore.listOrders.resolve(1, makePage('refreshed'))
      await refreshedPage
      const refreshedPageUsers = userStore.getUsers.resolve(1, [])
      await refreshedPageUsers
      await refreshing

      assert.deepEqual(ids(presentation), ['refreshed'])
    })

    test('ignore failure of aborted request', async () => {
      const {orderList, presentation, orderStore, notifier} = setupOrderList({
        presentation: OrderListPresentationStub.make({list: OrderListPresentationStub.makeOrders(2)}),
      })
      orderStore.listOrders.defer()
      const loading = orderList.update()
      const refreshing = orderList.update({refresh: true})

      await orderStore.listOrders.reject(0, new OrderStoreError('Oj vej', {code: '001'}))
      await loading

      assert.isFalse(notifier.showNotification.called)
      assert.deepInclude(presentation.get(), {error: undefined, loading: true})
      await orderStore.listOrders.resolve(1, OrderPageStub.make())
      await refreshing
    })
  })
})

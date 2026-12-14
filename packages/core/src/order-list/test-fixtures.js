import {OrderStoreMock, OrderPageStub} from '../dependencies/order-store/test-fixtures.js'
import {UserStoreMock} from '../dependencies/user-store/test-fixtures.js'
import {NavigatorMock} from '../dependencies/navigator/test-fixtures.js'
import {NotifierMock} from '../dependencies/notifier/test-fixtures.js'
import {OrderListFacade} from './order-list-facade.js'
import {OrderList} from './order-list.js'

export const setupOrderList = () => {
  const orderStore = new OrderStoreMock()
  const userStore = new UserStoreMock()
  const navigator = new NavigatorMock()
  const notifier = new NotifierMock()
  userStore.getUsers.returns([])
  orderStore.listOrders.returns(OrderPageStub.make())
  const orderList = OrderListFacade({orderStore, userStore, navigator, notifier})
  return {
    orderList,
    presentation: orderList.presentation,
    orderStore, userStore, navigator, notifier,
  }
}

export const setupRenderedOrderList = async ({orders = [], users = [], total = orders.length, pageSize} = {}) => {
  const setup = setupOrderList()
  setup.orderStore.listOrders.returns(OrderPageStub.make({list: orders, total}))
  setup.userStore.getUsers.returns(users)
  await setup.orderList.render({pageSize})
  setup.orderStore.listOrders.returns(OrderPageStub.make())
  setup.userStore.getUsers.returns([])
  return setup
}

export const OrderListStub = {
  make: ({
    limit,
    list = [],
    offset = list.length,
    total = list.length,
    loading = false,
    error = undefined,
  } = {}) => ({...OrderList.make({limit}), list, offset, total, loading, error}),

  makeOrder: ({
    id = 'orderId',
    createdDate = '2024-01-01T00:00:00.000Z',
    userName = 'User Name',
    sum = 0,
    paymentStatus = 'unpaid',
    fulfillmentStatus = 'pending',
    updating = false,
  } = {}) => ({id, createdDate, userName, sum, paymentStatus, fulfillmentStatus, updating}),

  makeOrders: (count) => Array(count).fill(undefined).map(() => OrderListStub.makeOrder()),
}

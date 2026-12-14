import {OrderStoreMock, OrderRecordStub} from '../dependencies/order-store/test-fixtures.js'
import {UserStoreMock, UserRecordStub} from '../dependencies/user-store/test-fixtures.js'
import {NavigatorMock} from '../dependencies/navigator/test-fixtures.js'
import {NotifierMock} from '../dependencies/notifier/test-fixtures.js'
import {OrderFacade} from './order-facade.js'
import {Order} from './order.js'

export const setupOrder = () => {
  const orderStore = new OrderStoreMock()
  const userStore = new UserStoreMock()
  const navigator = new NavigatorMock()
  const notifier = new NotifierMock()
  orderStore.getOrder.returns(OrderRecordStub.make())
  userStore.getUser.returns(UserRecordStub.make())
  const order = OrderFacade({orderStore, userStore, navigator, notifier})
  return {
    order,
    presentation: order.presentation,
    orderStore, userStore, navigator, notifier,
  }
}

export const setupLoadedOrder = async ({order: orderRecord = OrderRecordStub.make(), user = UserRecordStub.make()} = {}) => {
  const setup = setupOrder()
  setup.orderStore.getOrder.for(orderRecord.id).returns(orderRecord)
  setup.userStore.getUser.for(orderRecord.user).returns(user)
  await setup.order.render(orderRecord.id)
  return setup
}

export const OrderStub = {
  make: ({data, originalData = data && {...data}, busy = false, error, fieldErrors = {}} = {}) =>
    ({...Order.make({data, originalData, busy, error}), fieldErrors}),

  makeData: ({order, user} = {}) => ({...OrderRecordStub.make(order), user: UserRecordStub.make(user)}),

  makeLoaded: ({order, user} = {}) => OrderStub.make({data: OrderStub.makeData({order, user})}),
}

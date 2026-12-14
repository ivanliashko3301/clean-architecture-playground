import {Atom} from '@borshch/utilities'
import {OrderList} from './order-list.js'
import {OrderListPresentation} from './order-list-presentation.js'
import {RenderOrderList} from './use-cases/render-order-list.js'
import {UpdateOrderList} from './use-cases/update-order-list.js'
import {OpenOrder} from './use-cases/open-order.js'
import {RemoveOrderFromList} from './use-cases/remove-order-from-list.js'
import {UpdateOrderInList} from './use-cases/update-order-in-list.js'

export const OrderListFacade = ({orderStore, userStore, navigator, notifier}) => {
  const orderList = Atom.of(OrderList.make())
  const updateOrderList = UpdateOrderList({orderList, orderStore, userStore, notifier})

  return {
    presentation: orderList.view(OrderListPresentation.fromOrderList),
    render: RenderOrderList({orderList, updateOrderList}),
    update: updateOrderList,
    openOrder: OpenOrder({orderList, navigator, notifier}),
    removeOrder: RemoveOrderFromList({orderList, orderStore, notifier}),
    updateOrder: UpdateOrderInList({orderList}),
  }
}

import {OrderList} from '../order-list.js'
import {assertOrderAvailable} from '../assert-order-available.js'

export const UpdateOrderInList = ({orderList}) => async (id, updates) => {
  assertOrderAvailable(orderList, id)
  orderList.update(OrderList.updateOrder, {id, updates})
}

import {OrderList} from '../order-list.js'

export const RenderOrderList = ({orderList, updateOrderList}) => async ({pageSize} = {}) => {
  orderList.update(() => OrderList.make({limit: pageSize}))
  await updateOrderList({refresh: true})
}

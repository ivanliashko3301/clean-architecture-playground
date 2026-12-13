import {OrderList} from '../order-list.js'

export const RenderOrderList = ({orderList, updateOrderList}) => async ({limit} = {}) => {
  orderList.update(() => OrderList.make({limit}))
  await updateOrderList({refresh: true})
}

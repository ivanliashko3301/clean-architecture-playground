import {InputError} from '../errors/input-error.js'
import {OrderList, makeOrderNotInListError} from './order-list.js'

export const assertOrderAvailable = (orderList, id) => {
  if (!orderList.get(OrderList.hasOrder, id))
    throw makeOrderNotInListError(id)
  if (orderList.get(OrderList.isOrderUpdating, id))
    throw new InputError(`Order "${id}" is being updated`, {code: 'order-is-updating'})
}

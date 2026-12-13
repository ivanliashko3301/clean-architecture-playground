import {assertOrderAvailable} from '../assert-order-available.js'

export const OpenOrder = ({orderList, navigator, notifier}) => async (id) => {
  assertOrderAvailable(orderList, id)
  try {
    await navigator.open(`/order?id=${id}`)
  } catch (error) {
    notifier.showNotification({type: 'error', message: error.message})
  }
}

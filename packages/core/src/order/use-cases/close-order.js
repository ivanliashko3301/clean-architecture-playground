import {Order} from '../order.js'

export const CloseOrder = ({order, navigator, notifier}) => async () => {
  if (order.get(Order.hasChanges)) {
    const confirmed = await notifier.confirm(
      'Changes will be lost. Are you sure you want to close this order?',
      {type: 'warning'},
    )
    if (!confirmed) return
  }
  await navigator.close()
}

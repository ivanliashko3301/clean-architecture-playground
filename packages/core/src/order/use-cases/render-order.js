import {InputError} from '../../errors/input-error.js'
import {OrderPresentation} from '../order-presentation.js'
import {OrderRecord} from '../../dependencies/order-store/order-record.js'
import {UserRecord} from '../../dependencies/user-store/user-record.js'

export const RenderOrder = ({presentation, orderStore, userStore}) => {
  let abortController

  return async (id) => {
    if (presentation.get(OrderPresentation.isSaving))
      throw new InputError('Order is being saved', {code: 'order-is-saving'})
    abortController?.abort()
    abortController = new AbortController()
    const {signal} = abortController
    presentation.update(() => OrderPresentation.make({busy: true}))
    try {
      const order = OrderRecord.make(await orderStore.getOrder(id, {signal}))
      signal.throwIfAborted()
      const user = UserRecord.make(await userStore.getUser(order.user, {signal}))
      signal.throwIfAborted()
      presentation.update(OrderPresentation.setLoaded, {order, user})
    } catch (error) {
      if (signal.aborted) return
      presentation.update(OrderPresentation.setFailed, error)
    }
  }
}

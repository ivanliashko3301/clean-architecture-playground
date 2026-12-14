import {Atom} from '@borshch/utilities'
import {Order} from './order.js'
import {OrderPresentation} from './order-presentation.js'
import {RenderOrder} from './use-cases/render-order.js'
import {CloseOrder} from './use-cases/close-order.js'
import {ChangeOrderField} from './use-cases/change-order-field.js'
import {SaveOrder} from './use-cases/save-order.js'

export const OrderFacade = ({orderStore, userStore, navigator, notifier}) => {
  const order = Atom.of(Order.make())

  return {
    presentation: order.view(OrderPresentation.fromOrder),
    render: RenderOrder({order, orderStore, userStore}),
    close: CloseOrder({order, navigator, notifier}),
    changeField: ChangeOrderField({order}),
    save: SaveOrder({order, orderStore, navigator, notifier}),
  }
}

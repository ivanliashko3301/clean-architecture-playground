import {Order} from '../order.js'

export const ChangeOrderField = ({order}) => (name, value) => {
  order.update(Order.updateField, {name, value})
}

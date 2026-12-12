import {CoreError} from '../../errors/core-error.js'

export class OrderStoreError extends CoreError {
  static invalidRecord = (name, reason) =>
    new OrderStoreError(`Invalid ${name} record: ${reason}`, {code: 'invalid-record'})
}

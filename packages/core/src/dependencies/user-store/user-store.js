import {CoreError} from '../../errors/core-error.js'

export class UserStoreError extends CoreError {
  static invalidRecord = (name, reason) =>
    new UserStoreError(`Invalid ${name} record: ${reason}`, {code: 'invalid-record'})
}

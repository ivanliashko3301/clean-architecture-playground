import {findInvalidFields, isObject, isString, pickFields} from '../../validation/validation.js'
import {UserStoreError} from './user-store.js'

export const UserRecord = {
  make: (record) => {
    if (!isObject(record)) throw UserStoreError.invalidRecord('user', 'is not an object')
    const invalidFields = findInvalidFields(record, shape)
    if (invalidFields.length) throw UserStoreError.invalidRecord('user', `has invalid fields: ${invalidFields.join(', ')}`)
    return pickFields(record, shape)
  },

  makeList: (records) => {
    if (!Array.isArray(records))
      throw new UserStoreError('Invalid user records: is not a list', {code: 'invalid-record'})
    return records.map(UserRecord.make)
  },
}

const shape = {
  id: isString,
  name: isString,
  billingAddress: isString,
}

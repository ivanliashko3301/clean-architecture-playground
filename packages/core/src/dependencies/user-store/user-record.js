import {isString} from '../../validation/validation.js'
import {makeRecord, makeRecordList} from '../records.js'
import {UserStoreError} from './user-store.js'

export const UserRecord = {
  make: (record) => makeRecord(record, {
    name: 'user',
    ErrorType: UserStoreError,
    shape: {
      id: isString,
      name: isString,
      billingAddress: isString,
    },
  }),

  makeList: (records) => makeRecordList(records, {name: 'user', ErrorType: UserStoreError, make: UserRecord.make}),
}

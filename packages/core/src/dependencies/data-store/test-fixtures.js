import {assertCoreError} from '../../errors/test-fixtures.js'
import {DataStoreError} from './data-store.js'

export const assertInvalidRecord = (make, record, message) => assertCoreError(() => make(record), {
  type: DataStoreError,
  message,
  code: 'invalid-record',
  context: `for ${JSON.stringify(record)}`,
})

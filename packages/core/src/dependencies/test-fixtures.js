import {assertCoreError} from '../errors/test-fixtures.js'

export const assertInvalidRecord = (make, record, {type, message}) => assertCoreError(() => make(record), {
  type,
  message,
  code: 'invalid-record',
  context: `for ${JSON.stringify(record)}`,
})

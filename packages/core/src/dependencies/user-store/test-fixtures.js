import {AsyncFunctionSpy} from '@borshch/utilities'
import {UserRecord} from './user-record.js'

export class UserStoreMock {
  getUser = new AsyncFunctionSpy()
  getUsers = new AsyncFunctionSpy()
}

export const UserRecordStub = {
  make: ({id = 'userId', name = 'User Name', billingAddress = ''} = {}) => UserRecord.make({id, name, billingAddress}),

  makeCorrupted: (record = {}) => ({...UserRecordStub.make(), ...record}),
}

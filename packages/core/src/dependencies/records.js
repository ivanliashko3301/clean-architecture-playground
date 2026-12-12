import {findInvalidFields, findViolatedConstraints, isObject, pickFields} from '../validation/validation.js'

export const makeRecord = (record, {name, ErrorType, shape, constraints = {}}) => {
  const invalidRecord = (reason) =>
    new ErrorType(`Invalid ${name} record: ${reason}`, {code: 'invalid-record'})

  if (!isObject(record)) throw invalidRecord('is not an object')

  const invalidFields = findInvalidFields(record, shape)
  if (invalidFields.length) throw invalidRecord(`has invalid fields: ${invalidFields.join(', ')}`)

  const violatedConstraints = findViolatedConstraints(record, constraints)
  if (violatedConstraints.length) throw invalidRecord(violatedConstraints.join(', '))

  return pickFields(record, shape)
}

export const makeRecordList = (records, {name, ErrorType, make}) => {
  if (!Array.isArray(records))
    throw new ErrorType(`Invalid ${name} records: is not a list`, {code: 'invalid-record'})
  return records.map(make)
}

import {assert} from 'chai'
import {
  findInvalidFields,
  isIsoDate,
  isNonBlankString,
  isNonNegativeInteger,
  isNonNegativeNumber,
  isObject,
  isPositiveInteger,
  isString,
  oneOf,
  pickFields,
} from './validation.js'

const show = (value) => {
  if (value instanceof Date) return `Date(${value.toISOString()})`
  if (typeof value === 'number' || value === undefined) return String(value)
  return JSON.stringify(value)
}

const testPredicate = (predicate, {valid, invalid}) => {
  valid.forEach((value) => {
    test(`accept ${show(value)}`, () => assert.isTrue(predicate(value)))
  })
  invalid.forEach((value) => {
    test(`reject ${show(value)}`, () => assert.isFalse(predicate(value)))
  })
}

suite('validation', () => {
  suite('is string', () => testPredicate(isString, {
    valid: ['', ' ', 'text'],
    invalid: [undefined, null, 1, true, {}, [], ['text']],
  }))

  suite('is non blank string', () => testPredicate(isNonBlankString, {
    valid: ['text', ' text ', 'a'],
    invalid: ['', ' ', '\t\n', undefined, null, 1, {}],
  }))

  suite('is non negative number', () => testPredicate(isNonNegativeNumber, {
    valid: [0, 0.5, 1, 1e9],
    invalid: [-0.5, -1, NaN, Infinity, '1', null, undefined, {}],
  }))

  suite('is non negative integer', () => testPredicate(isNonNegativeInteger, {
    valid: [0, 1, 100],
    invalid: [-1, 0.5, 1.5, NaN, Infinity, '1', null, undefined],
  }))

  suite('is positive integer', () => testPredicate(isPositiveInteger, {
    valid: [1, 2, 100],
    invalid: [0, -1, 0.5, 1.5, NaN, Infinity, '1', null, undefined],
  }))

  suite('is iso date', () => testPredicate(isIsoDate, {
    valid: ['2024-01-01T00:00:00.000Z', '2023-11-12T08:12:01.010Z', '2024-02-29T23:59:59.999Z'],
    invalid: [
      '2024-01-01',
      '2024-01-01T00:00:00Z',
      '2024-01-01T00:00:00.000+02:00',
      '2023-02-29T00:00:00.000Z',
      '2024-01-01T11:85:00.000Z',
      'not a date',
      '',
      new Date('2024-01-01T00:00:00.000Z'),
      Date.parse('2024-01-01T00:00:00.000Z'),
      null,
      undefined,
    ],
  }))

  suite('one of', () => {
    const isStatus = oneOf('paid', 'unpaid')

    testPredicate(isStatus, {
      valid: ['paid', 'unpaid'],
      invalid: ['refunded', 'Paid', '', undefined, null],
    })

    test('reject everything, when nothing is allowed', () => {
      assert.isFalse(oneOf()(undefined))
      assert.isFalse(oneOf()('paid'))
    })
  })

  suite('is object', () => testPredicate(isObject, {
    valid: [{}, {field: 'value'}],
    invalid: [null, undefined, [], [{}], 'object', 1, true],
  }))

  suite('find invalid fields', () => {
    const shape = {name: isString, count: isNonNegativeInteger}

    test('find no fields in valid data', () => {
      assert.deepEqual(findInvalidFields({name: 'name', count: 1}, shape), [])
    })

    test('find invalid fields in shape order', () => {
      assert.deepEqual(findInvalidFields({count: -1, name: 1}, shape), ['name', 'count'])
    })

    test('find missing fields', () => {
      assert.deepEqual(findInvalidFields({name: 'name'}, shape), ['count'])
    })

    test('ignore fields outside of shape', () => {
      assert.deepEqual(findInvalidFields({name: 'name', count: 1, unknown: null}, shape), [])
    })
  })

  suite('pick fields', () => {
    const shape = {name: isString, count: isNonNegativeInteger}

    test('keep only fields of shape', () => {
      assert.deepEqual(pickFields({name: 'name', count: 1, unknown: 'value'}, shape), {name: 'name', count: 1})
    })

    test('keep missing fields as undefined', () => {
      const picked = pickFields({name: 'name'}, shape)
      assert.deepEqual(picked, {name: 'name', count: undefined})
      assert.property(picked, 'count')
    })

    test('return new object', () => {
      const data = {name: 'name', count: 1}
      assert.notStrictEqual(pickFields(data, shape), data)
    })
  })
})

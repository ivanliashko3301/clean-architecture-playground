// Dependencies

export type RequestOptions = {
  signal?: AbortSignal
}

export type OrderQuery = {
  offset: number
  limit: number
}

export interface OrderStore {
  getOrder(id: string, options?: RequestOptions): Promise<OrderRecord>
  listOrders(query: OrderQuery, options?: RequestOptions): Promise<OrderPage>
  saveOrder(order: OrderRecord): Promise<void>
  removeOrder(id: string): Promise<void>
}

export interface UserStore {
  getUser(id: string, options?: RequestOptions): Promise<UserRecord>
  getUsers(ids: string[], options?: RequestOptions): Promise<UserRecord[]>
}

export interface Navigator {
  open(url: string): Promise<void>
  openModal(url: string): Promise<void>
  close(): Promise<void>
}

export type Notification = {
  type: 'error'
  message: string
}

export type ConfirmationOptions = {
  type: 'warning' | 'danger'
}

export interface Notifier {
  showNotification(notification: Notification): Promise<void>
  confirm(message: string, options: ConfirmationOptions): Promise<boolean>
}

export type Dependencies = {
  orderStore: OrderStore
  userStore: UserStore
  navigator: Navigator
  notifier: Notifier
}

// Records

export type IsoDate = string

export type PaymentStatus = 'paid' | 'unpaid'

export type FulfillmentStatus = 'pending' | 'fulfilled'

export type OrderRecord = {
  id: string
  createdDate: IsoDate
  updatedDate: IsoDate
  user: string
  sum: number
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  shippingAddress: string
}

export declare const OrderRecord: {
  paymentStatuses: PaymentStatus[]
  fulfillmentStatuses: FulfillmentStatus[]
  make(record: unknown): OrderRecord
}

export type OrderPage = {
  list: OrderRecord[]
  total: number
}

export declare const OrderPage: {
  make(page: unknown): OrderPage
  getList(page: OrderPage): OrderRecord[]
  getTotal(page: OrderPage): number
  getUniqueUserIds(page: OrderPage): string[]
  isEmpty(page: OrderPage): boolean
}

export type UserRecord = {
  id: string
  name: string
  billingAddress: string
}

export declare const UserRecord: {
  make(record: unknown): UserRecord
  makeList(records: unknown): UserRecord[]
}

// Presentations

export type Failure = {
  message: string
  code?: string
}

export interface PresentationAtom<T> {
  get(): T
  get<R, A extends unknown[]>(selector: (presentation: T, ...args: A) => R, ...args: A): R
  subscribe(subscriber: (presentation: T, previous: T) => void): () => void
  unsubscribe(subscriber: (presentation: T, previous: T) => void): void
}

export type EditableOrderField = 'paymentStatus' | 'fulfillmentStatus' | 'shippingAddress'

export type OrderData = Omit<OrderRecord, 'user'> & {user: UserRecord}

export type Order = {
  data: OrderData | undefined
  originalData: OrderData | undefined
  busy: boolean
  error: Failure | undefined
  hasChanges: boolean
  fieldErrors: Partial<Record<EditableOrderField, Required<Failure>>>
}

export declare const Order: {
  make(options?: {data?: OrderData, originalData?: OrderData, busy?: boolean, error?: Failure}): Order
  setLoaded(order: Order, loaded: {orderRecord: OrderRecord, userRecord: UserRecord}): Order
  setBusy(order: Order, busy: boolean): Order
  setFailed(order: Order, failure: Failure): Order
  updateField(order: Order, field: {name: EditableOrderField, value: string}): Order
  toOrderRecord(order: Order): OrderRecord
  isSaving(order: Order): boolean
  isEditable(order: Order): boolean
  hasChanges(order: Order): boolean
  hasFieldErrors(order: Order): boolean
}

export type OrderListItem = {
  id: string
  createdDate: IsoDate
  user: string | undefined
  sum: number
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  updating: boolean
}

export type OrderListItemUpdates = Partial<Pick<OrderListItem, 'paymentStatus' | 'fulfillmentStatus'>>

export type OrderList = {
  list: OrderListItem[]
  offset: number
  limit: number
  total: number
  loading: boolean
  error: Failure | undefined
}

export declare const OrderList: {
  make(options?: {limit?: number}): OrderList
  getNextPageQuery(orderList: OrderList): OrderQuery
  getRefreshQuery(orderList: OrderList): OrderQuery
  setLoading(orderList: OrderList, loading: boolean): OrderList
  setError(orderList: OrderList, failure: Failure): OrderList
  appendPage(orderList: OrderList, loaded: {page: OrderPage, users: UserRecord[]}): OrderList
  refresh(orderList: OrderList, loaded: {page: OrderPage, users: UserRecord[]}): OrderList
  setOrderUpdating(orderList: OrderList, order: {id: string, updating: boolean}): OrderList
  updateOrder(orderList: OrderList, order: {id: string, updates: OrderListItemUpdates}): OrderList
  removeOrder(orderList: OrderList, id: string): OrderList
  hasOrders(orderList: OrderList): boolean
  hasOrder(orderList: OrderList, id: string): boolean
  isOrderUpdating(orderList: OrderList, id: string): boolean
  isLoading(orderList: OrderList): boolean
  isLoadingFirstPage(orderList: OrderList): boolean
  isEmpty(orderList: OrderList): boolean
  hasMore(orderList: OrderList): boolean
}

// Facades

export declare function OrderFacade(dependencies: Dependencies): {
  presentation: PresentationAtom<Order>
  render(id: string): Promise<void>
  close(): Promise<void>
  changeField(name: EditableOrderField, value: string): void
  save(): Promise<void>
}

export declare function OrderListFacade(dependencies: Dependencies): {
  presentation: PresentationAtom<OrderList>
  render(options?: {limit?: number}): Promise<void>
  update(options?: {refresh?: boolean}): Promise<void>
  openOrder(id: string): Promise<void>
  removeOrder(id: string): Promise<void>
  updateOrder(id: string, updates: OrderListItemUpdates): Promise<void>
}

// Errors

export declare class CoreError extends Error {
  constructor(message: string, options?: {code?: string, cause?: unknown})
  code?: string
}

export declare class InputError extends CoreError {}

export declare class OrderStoreError extends CoreError {
  static invalidRecord(name: string, reason: string): OrderStoreError
}

export declare class UserStoreError extends CoreError {
  static invalidRecord(name: string, reason: string): UserStoreError
}

export declare class NavigatorError extends CoreError {}

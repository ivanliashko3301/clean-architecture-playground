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

export type OrderPresentation = {
  data: OrderData | undefined
  originalData: OrderData | undefined
  busy: boolean
  error: Failure | undefined
  hasChanges: boolean
  fieldErrors: Partial<Record<EditableOrderField, Required<Failure>>>
}

export declare const OrderPresentation: {
  make(options?: {data?: OrderData, originalData?: OrderData, busy?: boolean, error?: Failure}): OrderPresentation
  setLoaded(presentation: OrderPresentation, loaded: {order: OrderRecord, user: UserRecord}): OrderPresentation
  setBusy(presentation: OrderPresentation, busy: boolean): OrderPresentation
  setFailed(presentation: OrderPresentation, failure: Failure): OrderPresentation
  updateField(presentation: OrderPresentation, field: {name: EditableOrderField, value: string}): OrderPresentation
  toOrderRecord(presentation: OrderPresentation): OrderRecord
  isSaving(presentation: OrderPresentation): boolean
  isEditable(presentation: OrderPresentation): boolean
  hasChanges(presentation: OrderPresentation): boolean
  hasFieldErrors(presentation: OrderPresentation): boolean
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

export type OrderListPresentation = {
  list: OrderListItem[]
  offset: number
  limit: number
  total: number
  loading: boolean
  error: Failure | undefined
}

export declare const OrderListPresentation: {
  make(options?: {limit?: number}): OrderListPresentation
  getNextPageQuery(orderList: OrderListPresentation): OrderQuery
  getRefreshQuery(orderList: OrderListPresentation): OrderQuery
  setLoading(orderList: OrderListPresentation, loading: boolean): OrderListPresentation
  setError(orderList: OrderListPresentation, failure: Failure): OrderListPresentation
  appendPage(orderList: OrderListPresentation, loaded: {page: OrderPage, users: UserRecord[]}): OrderListPresentation
  refresh(orderList: OrderListPresentation, loaded: {page: OrderPage, users: UserRecord[]}): OrderListPresentation
  setOrderUpdating(orderList: OrderListPresentation, order: {id: string, updating: boolean}): OrderListPresentation
  updateOrder(orderList: OrderListPresentation, order: {id: string, updates: OrderListItemUpdates}): OrderListPresentation
  removeOrder(orderList: OrderListPresentation, id: string): OrderListPresentation
  hasOrders(orderList: OrderListPresentation): boolean
  hasOrder(orderList: OrderListPresentation, id: string): boolean
  isOrderUpdating(orderList: OrderListPresentation, id: string): boolean
  isLoading(orderList: OrderListPresentation): boolean
  isLoadingFirstPage(orderList: OrderListPresentation): boolean
  isEmpty(orderList: OrderListPresentation): boolean
  hasMore(orderList: OrderListPresentation): boolean
}

// Facades

export declare function OrderFacade(dependencies: Dependencies): {
  presentation: PresentationAtom<OrderPresentation>
  render(id: string): Promise<void>
  close(): Promise<void>
  changeField(name: EditableOrderField, value: string): void
  save(): Promise<void>
}

export declare function OrderListFacade(dependencies: Dependencies): {
  presentation: PresentationAtom<OrderListPresentation>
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

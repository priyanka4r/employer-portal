// Types mirror the shared OpenAPI contract schemas. Names match the contract; no reshaping.

export type FbtCategory = 'everyday_living' | 'meal_entertainment'
export type TransactionStatus = 'pending' | 'approved' | 'declined' | 'reversed'
export type CharityType = 'PBI' | 'HPC'
export type PackagingStatus = 'active' | 'suspended' | 'terminated' | 'pending_activation'

export interface CardTransaction {
  transaction_id: string
  employee_id: string
  card_id: string
  amount: number
  currency: 'AUD'
  category: FbtCategory
  merchant_name?: string
  merchant_category_code?: string
  status: TransactionStatus
  transaction_date: string
  fbt_year: string
  running_cap_used: number
  cap_remaining: number
  reference?: string
}

export interface CardTransactionList {
  page: number
  page_size: number
  total_count: number
  items: CardTransaction[]
}

export interface CreateCardTransactionRequest {
  employee_id: string
  card_id: string
  amount: number
  currency: 'AUD'
  category: FbtCategory
  merchant_name?: string
  merchant_category_code?: string
  transaction_date: string
  fbt_year: string
  reference?: string
}

export interface EntitlementCategory {
  category: FbtCategory
  cap_limit: number
  enabled: boolean
}

export interface Entitlement {
  employee_id: string
  employer_id: string
  full_name?: string
  employer_name?: string
  charity_type: CharityType
  packaging_status: PackagingStatus
  card_id?: string
  entitlements: EntitlementCategory[]
  fbt_year: string
  commenced_date?: string
}

export interface EntitlementList {
  page: number
  page_size: number
  total_count: number
  items: Entitlement[]
}

export interface EntitlementUpdateRequest {
  packaging_status?: PackagingStatus
  entitlements?: Array<{ category: FbtCategory; enabled: boolean }>
}

/** `details` block of a 422 FBT_CAP_EXCEEDED response. */
export interface FbtCapErrorDetails {
  employee_id: string
  category: FbtCategory
  cap_limit: number
  cap_used: number
  cap_remaining: number
  transaction_amount: number
  shortfall: number
  fbt_year: string
}

export interface ErrorResponse {
  error_code: string
  message: string
  field_errors?: Array<{ field: string; message: string }>
}

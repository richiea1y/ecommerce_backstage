import { request } from '@/services/request'
import { z } from 'zod'

/** OTP response data structure */
export const OTPDataSchema = z.object({
  OTP: z.string(),
})

/** Login request data structure */
export const loginRequestSchema = z.object({
  Account: z.string().min(1, 'Account is required').meta({ label: 'Account' }),
  Password: z.string().min(1, 'Password is required').meta({ label: 'Password' }),
  OTP: z.string().length(4, 'OTP must be 4 characters long').meta({ label: 'OTP' }),
})

/** User information data structure */
export const userProfileSchema = z.object({
  ID: z.number().int().meta({ label: 'User ID' }),
  DeletedAt: z.string().nullable().meta({ label: 'Deleted At' }),
  CreatedAt: z.number().meta({ label: 'Created At' }),
  Account: z.string().meta({ label: 'Account' }),
  Password: z.string().meta({ label: 'Password' }),
  OTP: z.string().meta({ label: 'OTP' }),
  Name: z.string().meta({ label: 'Name' }),
  Email: z.string().meta({ label: 'Email' }),
  Phone: z.string().meta({ label: 'Phone' }),
})

/** Login response data structure */
export const loginResponseSchema = z.object({
  Token: z.string(),
  Info: userProfileSchema.shape,
})

// ============================== Type Definitions ==============================

export type OTPData = z.infer<typeof OTPDataSchema>
export type UserProfile = z.infer<typeof userProfileSchema>
export type LoginRequest = z.infer<typeof loginRequestSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>

// ============================== API Functions ==============================

/**
 * Get OTP for authentication
 * @returns Promise resolving to OTP data
 * @throws Error if the request fails
 */
export function getOTP(): Promise<OTPData> {
  return request<OTPData>({
    url: 'admin/otp',
    method: 'GET',
  })
}

/**
 *
 * @param data
 * @returns
 */
export function adminLogin(data: LoginRequest): Promise<LoginResponse> {
  return request<LoginResponse>({
    url: 'admin/login',
    method: 'POST',
    data,
  })
}

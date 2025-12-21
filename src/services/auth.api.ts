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


// Create a sanitized user profile schema (without sensitive data)
export const sanitizedUserProfileSchema = userProfileSchema.omit({
  Password: true,
  OTP: true,
})

/** Login response data structure */
export const loginResponseSchema = z.object({
  Token: z.string(),
  Info: userProfileSchema,
})

// ============================== Type Definitions ==============================

export type OTPData = z.infer<typeof OTPDataSchema>
export type UserProfile = z.infer<typeof userProfileSchema>
export type SanitizedUserProfile = z.infer<typeof sanitizedUserProfileSchema>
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
 * Admin login
 * @param data Login credentials
 * @returns Promise resolving to login response with token and user info
 * @throws Error if the request fails
 */
export function adminLogin(data: LoginRequest): Promise<LoginResponse> {
  return request<LoginResponse>({
    url: 'admin/login',
    method: 'POST',
    data,
  })
}

// ============================== Factory Functions ==============================

/**
 * Factory function to create a sanitized user profile from login response
 * Excludes sensitive fields (Password, OTP) for secure storage
 * @param response Login response containing user information
 * @returns Sanitized user profile safe for storage in sessionStorage
 */
export function createUserProfile(response: LoginResponse): SanitizedUserProfile {
  const { Info } = response

  return {
    ID: Info.ID,
    DeletedAt: Info.DeletedAt,
    CreatedAt: Info.CreatedAt,
    Account: Info.Account,
    Name: Info.Name,
    Email: Info.Email,
    Phone: Info.Phone,
    // Password and OTP are intentionally excluded for security
  }
}

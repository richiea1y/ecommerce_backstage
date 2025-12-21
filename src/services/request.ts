import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { httpLogger } from '@/shared/utils/logger'
import { useUserStore } from '@/stores/useUser'
import router from '@/router'

/**
 * Standard API response format from backend
 *
 * @template T - The type of data contained in the response
 *
 * @example
 * ```typescript
 * interface User {
 *   id: number
 *   name: string
 * }
 *
 * // Response structure will be:
 * // {
 * //   Code: 200,
 * //   Msg: "success",
 * //   Data: { id: 1, name: "John" },
 * //   TotalCount: 1
 * // }
 * type UserResponse = ApiResponse<User>
 * ```
 */
export type ApiResponse<T> = {
  Code: number
  Msg: string
  Data: T
  TotalCount: number
}

/**
 * Configured axios instance for making HTTP requests
 *
 * Use this when you need:
 * - Full control over the request/response
 * - Access to response headers, status, config, etc.
 * - Custom handling that differs from the standard flow
 *
 * @example
 * ```typescript
 * import { httpClient } from '@/services/request'
 *
 * // When you need to access response headers
 * const response = await httpClient.get<ApiResponse<User[]>>('/users')
 * logger.debug(response.headers['x-rate-limit'])
 * logger.debug(response.status) // 200
 * logger.debug(response.data.Data) // User[]
 *
 * // When you need to check status code manually
 * const response = await httpClient.post<ApiResponse<User>>('/users', userData)
 * if (response.status === 201) {
 *   logger.info('User created:', response.data.Data)
 * }
 *
 * // When you need config or other AxiosResponse properties
 * const response = await httpClient.get<ApiResponse<any>>('/data')
 * logger.debug(response.config.url)
 * logger.debug(response.statusText)
 * ```
 */
export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_API,
  timeout: 30000,
})

/**
 * Request interceptor - injects Bearer token and logs metadata
 */
httpClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    const token = userStore.token

    if (token) {
      if (!config.headers) {
        config.headers = new AxiosHeaders()
      }

      if (config.headers instanceof AxiosHeaders) {
        config.headers.set('Authorization', `Bearer ${token}`)
      } else {
        ;(config.headers as Record<string, string>).Authorization = `Bearer ${token}`
      }
    }

    return config
  },
  (error: unknown) => {
    httpLogger.error(error)
    return Promise.reject(error)
  }
)

/**
 * Response interceptor - 統一回應處理
 */
httpClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    // 這裡處理具體的錯誤代碼
    if (error.response) {
      const { status, data } = error.response

      switch (status) {
        case 400:
          httpLogger.error('Bad Request (400):', data?.Msg || error.message)
          // 可選：顯示通用錯誤訊息
          // toast.error(data?.Msg || '請求格式錯誤')
          break

        case 401:
          httpLogger.error('Unauthorized (401):', data?.Msg || error.message)
          // Auto-logout: clear user session and redirect to login
          {
            const userStore = useUserStore()
            userStore.clear()
            router.push('/login')
            httpLogger.warn('Session expired - redirecting to login')
          }
          break

        case 403:
          httpLogger.error('Forbidden (403):', data?.Msg || error.message)
          // User is authenticated but lacks permission for this resource
          httpLogger.warn('Access forbidden - insufficient permissions')
          break

        case 404:
          httpLogger.error('Not Found (404):', data?.Msg || error.message)
          // toast.error('找不到請求的資源')
          break

        case 422:
          httpLogger.error('Unprocessable Entity (422):', data?.Msg || error.message)
          // toast.error('資料驗證失敗')
          break

        case 500:
          httpLogger.error('Internal Server Error (500):', data?.Msg || error.message)
          // toast.error('伺服器發生錯誤，請稍後再試')
          break

        default:
          httpLogger.error(`Unexpected Error (${status}):`, data?.Msg || error.message)
          // toast.error('發生未預期的錯誤')
      }
    } else if (error.request) {
      // 請求已發出但沒有收到回應（網路問題、timeout）
      httpLogger.error('Network Error or Request Timed Out:', error.message)
      // toast.error('網路連線異常，請檢查網路設定')
    } else {
      // 其他錯誤（通常是設定問題）
      httpLogger.error('Request Configuration Error:', error.message)
    }
    // 保持原始錯誤，讓調用方可以根據需要處理
    return Promise.reject(error)
  }
)


/**
 * Convenient wrapper for making API requests with automatic response unwrapping
 *
 * This function automatically:
 * - Unwraps the AxiosResponse wrapper
 * - Unwraps the ApiResponse wrapper
 * - Validates the response Code (throws error if not 200)
 * - Returns the actual data (T) directly
 *
 * Use this for most standard API calls where you just need the data.
 *
 * @template T - The type of data you expect to receive
 * @param config - Axios request configuration
 * @returns Promise that resolves to the actual data (T)
 * @throws Error with the API error message if Code !== 200
 *
 * @example
 * ```typescript
 * import { request } from '@/services/request'
 *
 * interface User {
 *   id: number
 *   name: string
 * }
 *
 * // Simple GET request - returns User[] directly
 * const users = await request<User[]>({
 *   method: 'GET',
 *   url: '/users'
 * })
 * logger.debug(users) // User[] - no need to access .data.Data
 *
 * // POST request with data
 * const newUser = await request<User>({
 *   method: 'POST',
 *   url: '/users',
 *   data: { name: 'John Doe' }
 * })
 * logger.debug(newUser.id) // Access data directly
 *
 * // Error handling
 * try {
 *   const user = await request<User>({ url: '/users/999' })
 * } catch (error) {
 *   logger.error(error.message) // API error message from response.data.Msg
 * }
 * ```
 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await httpClient.request<ApiResponse<T>>(config)
  if (response.data.Code !== 200) {
    throw new Error(response.data.Msg)
  }
  return response.data.Data
}

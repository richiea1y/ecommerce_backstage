import { createConsola } from 'consola'

/**
 * Application Logger
 *
 * 基於 Consola 的應用程式日誌工具
 *
 * **Log Levels:**
 * - 0: Fatal and Error
 * - 1: Warnings
 * - 2: Normal logs
 * - 3: Informational logs (default)
 * - 4: Debug logs
 * - 5: Trace logs
 *
 * **Environment Behavior:**
 * - Development: 顯示所有級別的日誌 (level 4: debug)
 * - Production: 只顯示警告和錯誤 (level 1: warn)
 *
 * @example
 * ```typescript
 * import { logger } from '@/shared/logger'
 *
 * // 不同級別的日誌
 * logger.debug('Debugging info', { userId: 123 })     // 只在開發環境顯示
 * logger.info('User logged in', { email: 'user@example.com' })  // 只在開發環境顯示
 * logger.warn('Deprecated API used')                  // 開發和生產都顯示
 * logger.error('Failed to fetch data', error)         // 開發和生產都顯示
 *
 * // 結構化日誌
 * logger.info('API Request', {
 *   method: 'GET',
 *   url: '/api/users',
 *   duration: 234
 * })
 * ```
 */
export const logger = createConsola({
  /**
   * Log Level 設定：根據環境自動調整
   * - Production 環境：level = 1 (只顯示 warn 和 error，隱藏 debug/info)
   * - Development 環境：level = 4 (顯示所有日誌包括 debug)
   */
  level: import.meta.env.PROD ? 1 : 4,
  formatOptions: {
    colors: true,
    date: import.meta.env.DEV, // 開發環境顯示時間戳
    compact: import.meta.env.PROD, // 生產環境使用緊湊格式
  },
})

/**
 * 用於 HTTP 請求的專用 logger
 *
 * 添加 [HTTP] 標籤以便於識別網路請求相關日誌
 */
export const httpLogger = logger.withTag('HTTP')

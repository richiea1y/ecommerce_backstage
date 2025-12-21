import { defineStore } from "pinia";
import { useStorage } from '@vueuse/core'
import { type SanitizedUserProfile } from "@/services/auth.api";
import { readonly } from "vue";

export const useUserStore = defineStore("user", () => {
  /** Json Web Token - stored in sessionStorage for better security (cleared on tab close) */
  const token = useStorage<string | null>('user-token', null, sessionStorage)
  const isAuthenticated = useStorage<boolean>('is-authenticated', false, sessionStorage)
  const userProfile = useStorage<SanitizedUserProfile | null>('user-info', null, sessionStorage)

  function setToken(newToken: string | null) {
    token.value = newToken
  }

  function setProfile(newProfile: SanitizedUserProfile | null) {
    userProfile.value = newProfile
  }

  function clear() {
    token.value = null
    userProfile.value = null
  }

  return {
    token,
    isAuthenticated,
    userProfile: readonly(userProfile),
    setToken,
    setProfile,
    clear,
  }
})

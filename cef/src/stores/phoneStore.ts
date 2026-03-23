import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type PhoneState = 'closed' | 'top-only' | 'open'
export type AppId = 'phone' | 'messages' | 'settings' | 'browser' | 'camera' | string

export interface PhoneApp {
    id: AppId
    name: string
    icon: string
    component: any
    backgroundColor?: string
}

export interface Notification {
    id: string
    appId: AppId
    appName: string
    appIcon: string
    title: string
    message: string
    timestamp: Date
    actions?: { label: string; action: () => void }[]
}

export interface DynamicIslandConfig {
    visible: boolean
    type: 'call' | 'inCall' | 'chargingPhone' | 'music' | 'timer' | null
    data?: any
    onAccept?: () => void
    onReject?: () => void
    onTap?: () => void
}

export const usePhoneStore = defineStore('phone', () => {
    // Phone state
    const phoneState = ref<PhoneState>('open')
    const isLocked = ref(true)
    const currentApp = ref<AppId | null>(null)
    const appHistory = ref<AppId[]>([])

    // Battery
    const batteryPercent = ref(77)
    const isCharging = ref(false)

    // Notifications
    const notifications = ref<Notification[]>([])

    // Dynamic Island
    const dynamicIsland = ref<DynamicIslandConfig>({
        visible: false,
        type: null,
        data: null
    })

    // Registered apps
    const registeredApps = ref<Map<AppId, PhoneApp>>(new Map())

    // Computed
    const isInApp = computed(() => currentApp.value !== null)
    const canGoBack = computed(() => appHistory.value.length > 0)

    // Phone state management
    const openPhone = (options?: { inApp?: AppId; skipUnlock?: boolean }) => {
        if (options?.skipUnlock) {
            isLocked.value = false
        }

        phoneState.value = 'open'

        if (options?.inApp && !isLocked.value) {
            openApp(options.inApp)
        }
    }

    const closePhone = () => {
        phoneState.value = 'closed'
        closeCurrentApp()
    }

    const showNotifications = () => {
        phoneState.value = 'top-only'
    }

    const togglePhone = () => {
        if (phoneState.value === 'closed') {
            openPhone()
        } else if (phoneState.value === 'open') {
            showNotifications()
            setTimeout(() => closePhone(), 500)
        } else {
            closePhone()
        }
    }

    const unlock = () => {
        isLocked.value = false
    }

    const lock = () => {
        isLocked.value = true
        closeCurrentApp()
    }

    // App management
    const registerApp = (app: PhoneApp) => {
        registeredApps.value.set(app.id, app)
    }

    const openApp = (appId: AppId) => {
        if (isLocked.value) {
            console.warn('Cannot open app while phone is locked')
            return
        }

        const app = registeredApps.value.get(appId)
        if (!app) {
            console.warn(`App ${appId} not registered`)
            return
        }

        // Save current app to history
        if (currentApp.value) {
            appHistory.value.push(currentApp.value)
        }

        currentApp.value = appId
        phoneState.value = 'open'
    }

    const closeCurrentApp = () => {
        currentApp.value = null
        appHistory.value = []
    }

    const goBack = () => {
        if (appHistory.value.length > 0) {
            currentApp.value = appHistory.value.pop() || null
        } else {
            closeCurrentApp()
        }
    }

    const goHome = () => {
        closeCurrentApp()
    }

    // Notifications
    const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
        const newNotif: Notification = {
            ...notification,
            id: `notif-${Date.now()}-${Math.random()}`,
            timestamp: new Date()
        }

        notifications.value.unshift(newNotif)

        // Show in Dynamic Island briefly if available
        if (!dynamicIsland.value.visible) {
            showDynamicIslandNotification(newNotif)
        }

        // Auto show top-only if phone is closed
        if (phoneState.value === 'closed') {
            showNotifications()
            // Auto close after 3 seconds
            setTimeout(() => {
                if (phoneState.value === 'top-only') {
                    closePhone()
                }
            }, 3000)
        }

        return newNotif.id
    }

    const removeNotification = (id: string) => {
        const index = notifications.value.findIndex(n => n.id === id)
        if (index !== -1) {
            notifications.value.splice(index, 1)
        }
    }

    const clearAllNotifications = () => {
        notifications.value = []
    }

    // Dynamic Island
    const showDynamicIsland = (config: Partial<DynamicIslandConfig>) => {
        dynamicIsland.value = {
            visible: true,
            type: config.type || null,
            data: config.data,
            onAccept: config.onAccept,
            onReject: config.onReject,
            onTap: config.onTap
        }
    }

    const hideDynamicIsland = () => {
        dynamicIsland.value.visible = false
    }

    const showDynamicIslandNotification = (notification: Notification) => {
        showDynamicIsland({
            type: 'call', // Temporary, will be changed to notification type
            data: {
                title: notification.title,
                message: notification.message,
                icon: notification.appIcon
            }
        })

        // Auto hide after 3 seconds
        setTimeout(() => {
            if (dynamicIsland.value.type === 'call') {
                hideDynamicIsland()
            }
        }, 3000)
    }

    // Call handling (for Dynamic Island)
    const incomingCall = (callerName: string, callerImage?: string) => {
        showDynamicIsland({
            type: 'call',
            data: {
                name: callerName,
                image: callerImage || './phone-images/CallerImage.webp'
            },
            onAccept: () => {
                // Switch to in-call mode
                showDynamicIsland({
                    type: 'inCall',
                    data: {
                        name: callerName,
                        duration: 0
                    },
                    onTap: () => openPhone({ inApp: 'phone', skipUnlock: true })
                })
            },
            onReject: () => {
                hideDynamicIsland()
            }
        })
    }

    const endCall = () => {
        hideDynamicIsland()
    }

    // Battery
    const setBattery = (percent: number, charging: boolean = false) => {
        batteryPercent.value = Math.max(0, Math.min(100, percent))
        isCharging.value = charging

        if (charging && !dynamicIsland.value.visible) {
            showDynamicIsland({
                type: 'chargingPhone',
                data: { percent: batteryPercent.value }
            })

            setTimeout(() => {
                if (dynamicIsland.value.type === 'chargingPhone') {
                    hideDynamicIsland()
                }
            }, 2000)
        }
    }

    return {
        // State
        phoneState,
        isLocked,
        currentApp,
        appHistory,
        batteryPercent,
        isCharging,
        notifications,
        dynamicIsland,
        registeredApps,

        // Computed
        isInApp,
        canGoBack,

        // Actions
        openPhone,
        closePhone,
        showNotifications,
        togglePhone,
        unlock,
        lock,
        registerApp,
        openApp,
        closeCurrentApp,
        goBack,
        goHome,
        addNotification,
        removeNotification,
        clearAllNotifications,
        showDynamicIsland,
        hideDynamicIsland,
        incomingCall,
        endCall,
        setBattery
    }
})

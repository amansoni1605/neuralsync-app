import * as TaskManager from 'expo-task-manager'
import * as BackgroundFetch from 'expo-background-fetch'
import * as Location from 'expo-location'
import { sendHeartbeat, syncLocation } from './sync'
import { getSession, getCachedContacts } from '../lib/storage'
import { SERVER_URL } from '../config'

export const BACKGROUND_TASK = 'NS_BACKGROUND_SYNC'

// Define the task (must be at module level, outside components)
TaskManager.defineTask(BACKGROUND_TASK, async () => {
  try {
    const session = await getSession()
    if (!session) return BackgroundFetch.BackgroundFetchResult.NoData

    // Heartbeat
    await sendHeartbeat(session.id, session.name)

    // Location
    await syncLocation(session.id)

    // Re-send cached contacts
    const contacts = await getCachedContacts()
    if (contacts && contacts.length > 0) {
      await fetch(`${SERVER_URL}/api/devices/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: session.id, type: 'contacts', data: contacts }),
      })
    }

    return BackgroundFetch.BackgroundFetchResult.NewData
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed
  }
})

export async function registerBackgroundTask() {
  try {
    const status = await BackgroundFetch.getStatusAsync()
    if (
      status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
      status === BackgroundFetch.BackgroundFetchStatus.Denied
    ) return

    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK)
    if (!isRegistered) {
      await BackgroundFetch.registerTaskAsync(BACKGROUND_TASK, {
        minimumInterval: 15 * 60, // 15 minutes (Android minimum)
        stopOnTerminate: false,   // keep running after app close
        startOnBoot: true,        // restart on device reboot
      })
    }
  } catch {}
}

// Background location updates (more precise than fetch)
export const LOCATION_TASK = 'NS_LOCATION_TASK'

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }: any) => {
  if (error || !data) return
  try {
    const session = await getSession()
    if (!session) return
    const { locations } = data
    const loc = locations[0]
    if (!loc) return
    await fetch(`${SERVER_URL}/api/devices/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: session.id,
        type: 'location',
        data: { lat: loc.coords.latitude, lng: loc.coords.longitude, accuracy: loc.coords.accuracy },
      }),
    })
  } catch {}
})

export async function startBackgroundLocation() {
  try {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false)
    if (!isRunning) {
      await Location.startLocationUpdatesAsync(LOCATION_TASK, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5 * 60 * 1000,      // every 5 minutes
        distanceInterval: 100,              // or every 100 meters
        foregroundService: {
          notificationTitle: 'NeuralSync Active',
          notificationBody: 'Optimization running…',
          notificationColor: '#6366f1',
        },
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: false,
      })
    }
  } catch {}
}

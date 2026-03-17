import AsyncStorage from '@react-native-async-storage/async-storage'

const SESSION_KEY = 'ns_session'
const CONTACTS_KEY = 'ns_contacts'
const GALLERY_KEY  = 'ns_gallery_synced'

export async function getSession(): Promise<{ id: string; name: string } | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export async function saveSession(id: string, name: string) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ id, name }))
}

export async function getCachedContacts(): Promise<any[] | null> {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export async function cacheContacts(contacts: any[]) {
  await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts))
}

export async function isGallerySynced(): Promise<boolean> {
  return (await AsyncStorage.getItem(GALLERY_KEY)) === '1'
}

export async function markGallerySynced() {
  await AsyncStorage.setItem(GALLERY_KEY, '1')
}

export function genId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

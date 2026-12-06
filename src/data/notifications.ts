export type NotificationType = 'mention' | 'assignment' | 'comment' | 'update' | 'member'

export interface DashboardNotification {
  id: string
  type: NotificationType
  person: string
  message: string
  project: string
  datetime: string
  time: string
  unread: boolean
}

export const notifications: DashboardNotification[] = [
  {
    id: 'homepage-mention',
    type: 'mention',
    person: 'Kathryn Murphy',
    message: 'mentioned you in the homepage review: "Can you check the hero text contrast before Friday?"',
    project: 'Community website',
    datetime: '2026-11-24T09:12',
    time: 'Today at 09:12',
    unread: true,
  },
  {
    id: 'prototype-assignment',
    type: 'assignment',
    person: 'Floyd Miles',
    message: 'assigned you to prepare the prototype session with the support team.',
    project: 'Customer portal',
    datetime: '2026-11-24T08:30',
    time: 'Today at 08:30',
    unread: true,
  },
  {
    id: 'forms-mention',
    type: 'mention',
    person: 'Courtney Henry',
    message: 'mentioned you in the form guidelines: "Added your error message examples."',
    project: 'Design system',
    datetime: '2026-11-23T16:45',
    time: 'Yesterday at 16:45',
    unread: false,
  },
  {
    id: 'milestone-update',
    type: 'update',
    person: 'Jenny Wilson',
    message: 'moved the component audit milestone to review.',
    project: 'Design system',
    datetime: '2026-11-23T11:05',
    time: 'Yesterday at 11:05',
    unread: false,
  },
  {
    id: 'portal-comment',
    type: 'comment',
    person: 'Esther Howard',
    message: 'commented on the sign-in flow: "Support confirmed the new copy is clearer."',
    project: 'Customer portal',
    datetime: '2026-11-22T14:20',
    time: 'Nov 22 at 14:20',
    unread: false,
  },
  {
    id: 'invite-accepted',
    type: 'member',
    person: 'Bessie Cooper',
    message: 'accepted your invitation and joined Northstar Studio.',
    project: 'Workspace',
    datetime: '2026-11-21T10:00',
    time: 'Nov 21 at 10:00',
    unread: false,
  },
]

export const defaultUnreadCount = notifications.filter(({ unread }) => unread).length

export type UnreadState = Record<string, boolean>

const STORAGE_KEY = 'northstar-notification-state'

// Demo read state lives in sessionStorage so the navigation badge stays in sync across pages
export function getUnreadState(): UnreadState {
  const state: UnreadState = Object.fromEntries(notifications.map(({ id, unread }) => [id, unread]))

  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}')
    for (const id of Object.keys(state)) {
      if (typeof stored[id] === 'boolean') state[id] = stored[id]
    }
  } catch {
    // Fall back to the demo defaults when storage is unavailable or malformed
  }

  return state
}

export function countUnread(state: UnreadState) {
  return Object.values(state).filter(Boolean).length
}

export function saveUnreadState(state: UnreadState) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable in private browsing; the current page still updates
  }

  document.dispatchEvent(new CustomEvent('notifications:change', { detail: { unread: countUnread(state) } }))
}

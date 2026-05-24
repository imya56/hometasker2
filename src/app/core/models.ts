export type TaskType = 'daily' | 'weekly' | 'one-time';

export interface Task {
  id: string;
  title: string;
  roomId: string | null;
  type: TaskType;
  assigneeId: string | null;
  completed: boolean;
  dueDate: string | null;
  createdAt: string;
  overduedays?: number;
}

export type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'overduedays'>;
export type TaskUpdate = Partial<Omit<Task, 'id' | 'createdAt'>>;

export interface Room {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type RoomDraft = Omit<Room, 'id'>;

export function getRoomColorClass(color: string): string {
  return color.startsWith('#') ? '' : color;
}

export function getRoomColorStyle(color: string): string | null {
  return color.startsWith('#') ? color : null;
}

export function shouldUseLightRoomText(color: string): boolean {
  const normalizedColor = color.trim().toLowerCase();

  if (!normalizedColor.startsWith('#')) {
    return /^bg-(black|foreground)$/.test(normalizedColor)
      || /^bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(700|800|900|950)$/.test(normalizedColor);
  }

  const hexColor = normalizedColor.slice(1);
  const expandedHexColor =
    hexColor.length === 3
      ? hexColor
          .split('')
          .map((part) => part + part)
          .join('')
      : hexColor;

  if (!/^[0-9a-f]{6}$/.test(expandedHexColor)) {
    return false;
  }

  const red = parseInt(expandedHexColor.slice(0, 2), 16);
  const green = parseInt(expandedHexColor.slice(2, 4), 16);
  const blue = parseInt(expandedHexColor.slice(4, 6), 16);
  const luminance =
    0.2126 * getLinearColorValue(red) +
    0.7152 * getLinearColorValue(green) +
    0.0722 * getLinearColorValue(blue);

  return luminance < 0.42;
}

function getLinearColorValue(colorPart: number): number {
  const channel = colorPart / 255;
  return channel <= 0.03928
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export interface Apartment {
  code: string;
  connected: boolean;
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
  color: string;
}

export type AuthProvider = 'gmail' | 'apple' | 'email';

export interface UserRegistration {
  provider: AuthProvider;
  email: string | null;
}

export interface UserProfile {
  name: string;
  avatar: string;
}

export type ApartmentAction = 'join' | 'create';

export function createIsoDate(dayOffset = 0): string {
  return new Date(Date.now() + dayOffset * 86_400_000).toISOString().split('T')[0];
}

export function getOverdueDays(dueDate: string | null, completed: boolean): number | undefined {
  if (!dueDate || completed) {
    return undefined;
  }

  const today = createIsoDate();
  if (dueDate >= today) {
    return undefined;
  }

  const diffMs = new Date(today).getTime() - new Date(dueDate).getTime();
  return Math.max(1, Math.floor(diffMs / 86_400_000));
}

export const DEFAULT_ROOMS: Room[] = [
  { id: 'kitchen', name: 'Kitchen', icon: '🍳', color: 'bg-amber-100' },
  { id: 'bathroom', name: 'Bathroom', icon: '🚿', color: 'bg-blue-100' },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏️', color: 'bg-purple-100' },
  { id: 'living', name: 'Living Room', icon: '🛋️', color: 'bg-green-100' },
  { id: 'general', name: 'General', icon: '🏠', color: 'bg-gray-100' }
];

export const DEFAULT_PARTICIPANTS: Participant[] = [
  { id: 'you', name: 'You', avatar: 'Y', color: 'bg-primary' },
  { id: 'partner', name: 'Alex', avatar: 'A', color: 'bg-accent' }
];

const today = createIsoDate();
const yesterday = createIsoDate(-1);

export const DEFAULT_TASKS: Task[] = [
  { id: '1', title: 'Wash dishes', roomId: 'kitchen', type: 'daily', assigneeId: 'you', completed: false, dueDate: today, createdAt: today },
  { id: '2', title: 'Make the bed', roomId: 'bedroom', type: 'daily', assigneeId: 'partner', completed: true, dueDate: today, createdAt: today },
  { id: '3', title: 'Vacuum living room', roomId: 'living', type: 'weekly', assigneeId: 'you', completed: false, dueDate: today, createdAt: today },
  { id: '4', title: 'Clean mirrors', roomId: 'bathroom', type: 'weekly', assigneeId: null, completed: false, dueDate: yesterday, createdAt: yesterday, overduedays: 1 },
  { id: '5', title: 'Buy batteries', roomId: null, type: 'one-time', assigneeId: 'partner', completed: false, dueDate: null, createdAt: today },
  { id: '6', title: 'Call plumber', roomId: 'bathroom', type: 'one-time', assigneeId: null, completed: false, dueDate: yesterday, createdAt: yesterday, overduedays: 1 }
];

/**
 * In-memory room store.
 * Lives only while the Node.js process is running — a restart clears everything.
 * Uses globalThis so Next.js hot reloads reuse the same Map in development.
 */

export type RoomData = {
  text: string;
  updatedAt: number;
};

const globalStore = globalThis as typeof globalThis & {
  __quickclipRooms?: Map<string, RoomData>;
};

export const rooms: Map<string, RoomData> =
  globalStore.__quickclipRooms ?? new Map<string, RoomData>();

globalStore.__quickclipRooms = rooms;

function roomKey(room: string): string {
  return decodeURIComponent(room).trim();
}

/** Get a room, creating an empty one if it does not exist. */
export function getOrCreateRoom(room: string): RoomData {
  const key = roomKey(room);
  let data = rooms.get(key);
  if (!data) {
    data = { text: "", updatedAt: Date.now() };
    rooms.set(key, data);
  }
  return data;
}

/** Replace the room text and bump updatedAt. */
export function updateRoom(room: string, text: string): RoomData {
  const key = roomKey(room);
  const data: RoomData = { text, updatedAt: Date.now() };
  rooms.set(key, data);
  return data;
}

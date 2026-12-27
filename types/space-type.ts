export interface Space {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  createdAt: string;
  _count?: { items: number };
}

export interface CreateSpaceData {
  name: string;
  description?: string;
}

export interface AddToSpaceData {
  spaceId: string;
  itemIds: string[];
}

export interface RemoveFromSpaceData {
  spaceId: string;
  itemIds: string[];
}

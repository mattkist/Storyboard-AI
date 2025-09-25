import Dexie, { type Table } from 'dexie';
import type { Story } from './types';

export class StoryDB extends Dexie {
  stories!: Table<Story, string>; // The key is of type string

  constructor() {
    super('StoryboardAI_DB');
    // FIX: Corrected a TypeScript typing issue by casting 'this' to the base Dexie class,
    // ensuring its methods are available to the type checker within the constructor.
    (this as Dexie).version(1).stores({
      stories: 'id, createdAt' // Primary key 'id', index 'createdAt'
    });
  }
}

export const db = new StoryDB();

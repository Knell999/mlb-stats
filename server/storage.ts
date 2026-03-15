// No database needed - this app is a pure API proxy to MLB Stats API
export interface IStorage {}

export class MemStorage implements IStorage {}

export const storage = new MemStorage();

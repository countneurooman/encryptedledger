export class GenericStringStorage {
  #map = new Map<string, string>();

  async setItem(key: string, value: string) {
    this.#map.set(key, value);
  }

  async getItem(key: string): Promise<string | null> {
    return this.#map.get(key) ?? null;
  }
}



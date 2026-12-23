export interface Settings {
  /** Whether to open the destination without waiting for the check of Microsoft. */
  skip: boolean;
}

const DEFAULTS: Settings = { skip: true };

export const getSettings = (): Promise<Settings> => chrome.storage.local.get<Settings>(DEFAULTS);

export const saveSettings = (settings: Partial<Settings>): Promise<void> =>
  chrome.storage.local.set(settings);

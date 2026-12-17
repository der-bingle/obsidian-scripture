import { App, normalizePath } from 'obsidian';
import type { BibleData, BibleTranslation } from './types';
import { validateBibleData } from './bible-data-validation';

interface CachedTranslation {
	path: string;
	data?: BibleData;
	result: Promise<BibleData | null>;
}

export class BibleDataLoader {
	private readonly loadedTranslations = new Map<string, CachedTranslation>();

	constructor(private readonly app: App) {}

	// Share concurrent reads. Clearing the cache also detaches any unfinished load.
	async loadTranslation(translation: BibleTranslation): Promise<BibleData | null> {
		const { name, filePath } = translation;
		const cached = this.loadedTranslations.get(name);
		if (cached?.path === filePath) return cached.result;

		const result = this.readTranslation(filePath).catch((error: unknown) => {
			console.error(`Error loading ${name} from ${filePath}:`, error);
			return null;
		});
		const entry: CachedTranslation = { path: filePath, result };
		this.loadedTranslations.set(name, entry);
		const data = await result;
		if (data) entry.data = data;
		else if (this.loadedTranslations.get(name) === entry) this.loadedTranslations.delete(name);
		return data;
	}

	// Validation must read the configured file even when a previous version is cached.
	async validateTranslation(translation: BibleTranslation): Promise<{ isValid: boolean; errorMessage?: string }> {
		try {
			await this.readTranslation(translation.filePath);
			return { isValid: true };
		} catch (error) {
			return { isValid: false, errorMessage: error instanceof Error ? error.message : 'Unknown error' };
		}
	}

	private async readTranslation(filePath: string): Promise<BibleData> {
		const file = this.app.vault.getFileByPath(normalizePath(filePath));
		if (!file) throw new Error('File not found');
		const data: unknown = JSON.parse(await this.app.vault.cachedRead(file));
		const validation = validateBibleData(data);
		if (!validation.isValid) throw new Error(validation.errorMessage || 'Invalid Bible data format');
		return data as BibleData;
	}

	getLoadedTranslation(name: string): BibleData | null {
		return this.loadedTranslations.get(name)?.data ?? null;
	}

	clearCache(translationName?: string): void {
		if (translationName) this.loadedTranslations.delete(translationName);
		else this.loadedTranslations.clear();
	}
}

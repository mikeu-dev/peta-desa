import { browser } from '$app/environment';
import { writable } from 'svelte/store';

export interface OfflineDraft {
    id: string;
    type: 'report' | 'feature';
    timestamp: number;
    data: any;
    synced: boolean;
}

const STORAGE_KEY = 'pd_offline_drafts';

function createOfflineStore() {
    const { subscribe, set, update } = writable<OfflineDraft[]>([]);

    return {
        subscribe,
        init: () => {
            if (browser) {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    try {
                        set(JSON.parse(stored));
                    } catch (e) {
                        console.error('Failed to parse offline drafts', e);
                        set([]);
                    }
                }
            }
        },
        saveDraft: (type: 'report' | 'feature', data: any) => {
            update(drafts => {
                const newDraft: OfflineDraft = {
                    id: crypto.randomUUID(),
                    type,
                    timestamp: Date.now(),
                    data,
                    synced: false
                };
                const newDrafts = [newDraft, ...drafts];
                if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(newDrafts));
                return newDrafts;
            });
        },
        removeDraft: (id: string) => {
            update(drafts => {
                const newDrafts = drafts.filter(d => d.id !== id);
                if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(newDrafts));
                return newDrafts;
            });
        },
        clearAll: () => {
            set([]);
            if (browser) localStorage.removeItem(STORAGE_KEY);
        }
    };
}

export const offlineStore = createOfflineStore();

if (browser) {
    offlineStore.init();
}

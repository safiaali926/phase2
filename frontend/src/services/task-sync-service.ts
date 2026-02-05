import ApiClient from './api-client';
import LocalTaskService, { Task } from './local-task-service';
import { getObject, setObject } from '../utils/storage-utils';

interface SyncState {
  lastSyncAt: Date | null;
  syncInProgress: boolean;
  lastError: string | null;
}

class TaskSyncService {
  private apiClient: ApiClient;
  private static readonly SYNC_STATE_KEY = 'task_sync_state';

  constructor() {
    this.apiClient = new ApiClient();
  }

  /**
   * Get the current sync state
   */
  public getSyncState(): SyncState {
    const state = getObject<SyncState>(TaskSyncService.SYNC_STATE_KEY) || {
      lastSyncAt: null,
      syncInProgress: false,
      lastError: null
    };

    return {
      ...state,
      lastSyncAt: state.lastSyncAt ? new Date(state.lastSyncAt) : null
    };
  }

  /**
   * Update the sync state
   */
  private setSyncState(newState: Partial<SyncState>): void {
    const currentState = this.getSyncState();
    const updatedState = { ...currentState, ...newState };

    setObject(TaskSyncService.SYNC_STATE_KEY, {
      ...updatedState,
      lastSyncAt: updatedState.lastSyncAt instanceof Date
        ? updatedState.lastSyncAt.toISOString()
        : updatedState.lastSyncAt
    });
  }

  /**
   * Sync local tasks to cloud when user authenticates
   */
  public async syncLocalToCloud(): Promise<boolean> {
    if (this.getSyncState().syncInProgress) {
      return false; // Already syncing
    }

    this.setSyncState({ syncInProgress: true, lastError: null });

    try {
      // Get all unsynced local tasks
      const unsyncedTasks = LocalTaskService.getUnsyncedTasks();

      // Upload each unsynced task to the server
      for (const localTask of unsyncedTasks) {
        try {
          // Send the task to the backend API
          const response = await this.apiClient.post('/tasks', {
            title: localTask.title,
            description: localTask.description,
            status: localTask.status,
            due_date: localTask.due_date?.toISOString()
          });

          const serverTask = response.data;

          // Mark the local task as synced
          LocalTaskService.markTaskAsSynced(localTask.id);

          console.log(`Task synced: ${localTask.title}`);
        } catch (error) {
          console.error(`Failed to sync task ${localTask.title}:`, error);
          // Continue with other tasks
        }
      }

      // Update sync state
      this.setSyncState({
        lastSyncAt: new Date(),
        syncInProgress: false,
        lastError: null
      });

      return true;
    } catch (error) {
      console.error('Error during local-to-cloud sync:', error);
      this.setSyncState({
        syncInProgress: false,
        lastError: error instanceof Error ? error.message : 'Sync failed'
      });
      return false;
    }
  }

  /**
   * Sync cloud tasks to local when user logs in
   */
  public async syncCloudToLocal(): Promise<boolean> {
    if (this.getSyncState().syncInProgress) {
      return false; // Already syncing
    }

    this.setSyncState({ syncInProgress: true, lastError: null });

    try {
      // Get all tasks from the server
      const response = await this.apiClient.get('/tasks');
      const serverTasks: Task[] = response.data;

      // Compare with local tasks and sync
      const localTasks = LocalTaskService.getAllTasks();
      const localTaskIds = new Set(localTasks.map(t => t.id));

      for (const serverTask of serverTasks) {
        // If this task doesn't exist locally, add it
        if (!localTaskIds.has(serverTask.id)) {
          // Create a local copy of the server task
          const localTask: Omit<Task, 'id' | 'created_at' | 'updated_at'> = {
            title: serverTask.title,
            description: serverTask.description,
            status: serverTask.status,
            is_synced: true
          };

          LocalTaskService.createTask(localTask);
        }
      }

      // Update sync state
      this.setSyncState({
        lastSyncAt: new Date(),
        syncInProgress: false,
        lastError: null
      });

      return true;
    } catch (error) {
      console.error('Error during cloud-to-local sync:', error);
      this.setSyncState({
        syncInProgress: false,
        lastError: error instanceof Error ? error.message : 'Sync failed'
      });
      return false;
    }
  }

  /**
   * Perform bidirectional sync
   */
  public async syncBidirectional(): Promise<boolean> {
    const cloudToLocaSuccess = await this.syncCloudToLocal();
    const localToCloudSuccess = await this.syncLocalToCloud();

    return cloudToLocaSuccess && localToCloudSuccess;
  }

  /**
   * Check if sync is needed (last sync older than specified minutes)
   */
  public needsSync(minutesThreshold: number = 30): boolean {
    const syncState = this.getSyncState();
    if (!syncState.lastSyncAt) {
      return true; // Never synced
    }

    const timeDiffMinutes = (Date.now() - syncState.lastSyncAt.getTime()) / (1000 * 60);
    return timeDiffMinutes >= minutesThreshold;
  }

  /**
   * Cancel ongoing sync operation
   */
  public cancelSync(): void {
    this.setSyncState({ syncInProgress: false });
  }
}

export default new TaskSyncService();
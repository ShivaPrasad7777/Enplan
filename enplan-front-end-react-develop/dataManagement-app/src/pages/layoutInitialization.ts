// layoutInitialization.ts - Layout initialization logic to reduce cognitive complexity
import { nifiApiService } from '../api/nifi/nifiApiService';

/**
 * Initialize authentication and fetch root process group ID
 */
export const initializeLayout = async (
  setParentGroupId: (id: string) => void,
  setLoading: (loading: boolean) => void,
  initialParentGroupId?: string
) => {
  try {
    await nifiApiService.authenticate();
    await nifiApiService.getFlowStatus();
    
    // If an initial parentGroupId was provided (via URL), use it instead
    try {
      if (initialParentGroupId) {
        console.log('Using initial parentGroupId from URL:', initialParentGroupId);
        setParentGroupId(initialParentGroupId);
      } else {
        // Fetch root process group ID dynamically
        const rootId = await nifiApiService.getRootProcessGroupId();
        setParentGroupId(rootId);
        console.log('Root process group ID fetched successfully:', rootId);
      }
    } catch (error: any) {
      console.error('Failed to fetch root process group ID:', error);
      // Error is logged, but we continue to allow user to see the UI
      // Process groups will not load until root ID is available
    }
  } catch (error) {
    console.error('Login failed', error);
  } finally {
    setLoading(false);
  }
};


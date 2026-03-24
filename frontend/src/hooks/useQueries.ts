import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

// Placeholder for future backend integration
// Currently the game runs entirely client-side

export function useGameData() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['gameData'],
    queryFn: async () => {
      // Backend integration placeholder
      return null;
    },
    enabled: !!actor && !isFetching,
  });
}

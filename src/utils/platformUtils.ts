import { PlatformStatus } from '../types';

/**
 * Creates a new platform status object
 */
export const createPlatformStatus = (platform: string): PlatformStatus => ({
  platform,
  status: 'pending',
});

/**
 * Adds a platform to the platforms array if it doesn't exist
 */
export const addPlatform = (
  platforms: PlatformStatus[], 
  platformName: string
): PlatformStatus[] => {
  // Check if platform already exists
  const existingPlatform = platforms.find(p => p.platform === platformName);
  
  if (existingPlatform) {
    return platforms; // Platform already exists, return unchanged
  }
  
  // Add new platform with pending status
  return [...platforms, createPlatformStatus(platformName)];
};

/**
 * Removes a platform from the platforms array
 */
export const removePlatform = (
  platforms: PlatformStatus[], 
  platformName: string
): PlatformStatus[] => {
  return platforms.filter(p => p.platform !== platformName);
};

/**
 * Updates a platform's status
 */
export const updatePlatformStatus = (
  platforms: PlatformStatus[],
  platformName: string,
  status: 'pending' | 'posted' | 'failed',
  platformPostId?: string
): PlatformStatus[] => {
  return platforms.map(p => 
    p.platform === platformName 
      ? { ...p, status, platformPostId: platformPostId || p.platformPostId }
      : p
  );
};

/**
 * Gets platform status by name
 */
export const getPlatformStatus = (
  platforms: PlatformStatus[], 
  platformName: string
): PlatformStatus | undefined => {
  return platforms.find(p => p.platform === platformName);
};

/**
 * Checks if a platform is selected/included
 */
export const isPlatformSelected = (
  platforms: PlatformStatus[], 
  platformName: string
): boolean => {
  return platforms.some(p => p.platform === platformName);
};

/**
 * Gets all platform names from the platforms array
 */
export const getPlatformNames = (platforms: PlatformStatus[]): string[] => {
  return platforms.map(p => p.platform);
};

/**
 * Toggles a platform (adds if not present, removes if present)
 */
export const togglePlatform = (
  platforms: PlatformStatus[], 
  platformName: string
): PlatformStatus[] => {
  const isSelected = isPlatformSelected(platforms, platformName);
  
  if (isSelected) {
    return removePlatform(platforms, platformName);
  } else {
    return addPlatform(platforms, platformName);
  }
};

/**
 * Syncs platforms array with selected platform names
 * Adds missing platforms and removes unselected ones
 */
export const syncPlatforms = (
  currentPlatforms: PlatformStatus[],
  selectedPlatformNames: string[]
): PlatformStatus[] => {
  // Start with platforms that are still selected
  let updatedPlatforms = currentPlatforms.filter(p => 
    selectedPlatformNames.includes(p.platform)
  );
  
  // Add new platforms that aren't in the current list
  selectedPlatformNames.forEach(platformName => {
    if (!isPlatformSelected(updatedPlatforms, platformName)) {
      updatedPlatforms = addPlatform(updatedPlatforms, platformName);
    }
  });
  
  return updatedPlatforms;
};
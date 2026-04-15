import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock expo-image-picker
const mockRequestPermissions = vi.fn();
const mockLaunchImageLibrary = vi.fn();

vi.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: (...args: unknown[]) => mockRequestPermissions(...args),
  launchImageLibraryAsync: (...args: unknown[]) => mockLaunchImageLibrary(...args),
  MediaTypeOptions: { Images: 'Images' },
}));

describe('imagePicker service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports pickImage function', async () => {
    const mod = await import('@/services/imagePicker');
    expect(mod.pickImage).toBeDefined();
    expect(typeof mod.pickImage).toBe('function');
  });

  it('returns URI when user selects an image', async () => {
    mockRequestPermissions.mockResolvedValue({ status: 'granted' });
    mockLaunchImageLibrary.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///photo.jpg' }],
    });

    const { pickImage } = await import('@/services/imagePicker');
    const result = await pickImage();
    expect(result).toBe('file:///photo.jpg');
  });

  it('returns null when user cancels', async () => {
    mockRequestPermissions.mockResolvedValue({ status: 'granted' });
    mockLaunchImageLibrary.mockResolvedValue({ canceled: true, assets: [] });

    const { pickImage } = await import('@/services/imagePicker');
    const result = await pickImage();
    expect(result).toBeNull();
  });

  it('returns null when permission denied', async () => {
    mockRequestPermissions.mockResolvedValue({ status: 'denied' });

    const { pickImage } = await import('@/services/imagePicker');
    const result = await pickImage();
    expect(result).toBeNull();
    expect(mockLaunchImageLibrary).not.toHaveBeenCalled();
  });
});

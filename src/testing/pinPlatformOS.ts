import { Platform } from 'react-native';

type PlatformOS = typeof Platform.OS;

/** Runs every test in the enclosing describe block as if on the given platform. */
export function pinPlatformOS(os: PlatformOS) {
  let pinned: jest.ReplaceProperty<PlatformOS>;
  beforeEach(() => {
    pinned = jest.replaceProperty(Platform, 'OS', os);
  });
  afterEach(() => pinned.restore());
}

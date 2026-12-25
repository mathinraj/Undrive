const { withAppBuildGradle } = require('expo/config-plugins');

// Signs release builds with the keystore named in ~/.gradle/gradle.properties (never in the repo):
//   UNDRIVE_RELEASE_STORE_FILE=/absolute/path/to/undrive-release.jks
//   UNDRIVE_RELEASE_STORE_PASSWORD=...
//   UNDRIVE_RELEASE_KEY_ALIAS=undrive
//   UNDRIVE_RELEASE_KEY_PASSWORD=...
// Without them, release builds fall back to the public debug key and must not be published.
const SIGNING_CONFIG = `
        release {
            if (findProperty('UNDRIVE_RELEASE_STORE_FILE')) {
                storeFile file(findProperty('UNDRIVE_RELEASE_STORE_FILE'))
                storePassword findProperty('UNDRIVE_RELEASE_STORE_PASSWORD')
                keyAlias findProperty('UNDRIVE_RELEASE_KEY_ALIAS')
                keyPassword findProperty('UNDRIVE_RELEASE_KEY_PASSWORD')
            }
        }`;

const RELEASE_SIGNING = `if (findProperty('UNDRIVE_RELEASE_STORE_FILE')) {
                signingConfig signingConfigs.release
            } else {
                logger.warn('Undrive: no release keystore configured; signing with the debug key.')
                signingConfig signingConfigs.debug
            }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes('UNDRIVE_RELEASE_STORE_FILE')) return cfg;

    const signingConfigs = /signingConfigs\s*\{/;
    const releaseBuildType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!signingConfigs.test(gradle) || !releaseBuildType.test(gradle)) {
      throw new Error('with-release-signing: app/build.gradle no longer has the expected signing blocks.');
    }
    gradle = gradle.replace(signingConfigs, (match) => match + SIGNING_CONFIG);
    gradle = gradle.replace(releaseBuildType, (_, before) => before + RELEASE_SIGNING);
    cfg.modResults.contents = gradle;
    return cfg;
  });
};

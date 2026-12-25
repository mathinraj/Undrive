const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// with-version-guard';

/**
 * android/ is generated from app.json, so building it without regenerating after a version bump ships
 * the old version. This makes the app's build.gradle fail in that case, however the build is started.
 */
const GUARD = `
${MARKER}: android/ must be regenerated after changing app.json (see plugins/with-version-guard.js).
def expoAppJson = new groovy.json.JsonSlurper().parse(file("../../app.json"))
if (expoAppJson.expo.version != android.defaultConfig.versionName || expoAppJson.expo.android.versionCode != android.defaultConfig.versionCode) {
    throw new GradleException("android/ is version \${android.defaultConfig.versionName} (\${android.defaultConfig.versionCode}) but app.json says \${expoAppJson.expo.version} (\${expoAppJson.expo.android.versionCode}). Run 'npx expo prebuild --clean' in mobile/ before building.")
}
`;

module.exports = function withVersionGuard(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARKER)) cfg.modResults.contents += GUARD;
    return cfg;
  });
};

const { withAppBuildGradle, withProjectBuildGradle } = require('expo/config-plugins');

const MARKER = '// with-windows-cmake-path';

// Windows CMake 3.22.1's bundled ninja.exe still enforces the 260-char MAX_PATH limit even when
// LongPathsEnabled=1. React Native native libraries and autolinked codegen in `:app` mirror full
// source paths inside `.cxx/`, overflowing 260 chars in nested repo paths on Windows.
const ROOT_SNIPPET = `
${MARKER}: keep library CMake/ninja staging paths under Windows MAX_PATH.
if (System.getProperty('os.name').toLowerCase(java.util.Locale.ROOT).contains('windows')) {
  def undriveCxxRoot = new File(System.getProperty('user.home'), '.u')
  subprojects { sub ->
    if (sub.name == 'app') return
    sub.pluginManager.withPlugin('com.android.library') {
      def key = Integer.toUnsignedString(sub.name.hashCode(), 36)
      if (key.length() > 4) key = key.substring(0, 4)
      def androidExt = sub.extensions.findByName('android')
      if (androidExt != null && androidExt.hasProperty('externalNativeBuild')) {
        androidExt.externalNativeBuild.cmake.buildStagingDirectory = new File(undriveCxxRoot, key)
        androidExt.defaultConfig.externalNativeBuild.cmake.arguments('-DCMAKE_OBJECT_PATH_MAX=230')
      }
    }
  }
}
`;

const APP_SNIPPET = `
    ${MARKER}: keep :app autolinked codegen CMake/ninja paths under Windows MAX_PATH.
    if (System.getProperty('os.name').toLowerCase(java.util.Locale.ROOT).contains('windows')) {
        externalNativeBuild {
            cmake {
                buildStagingDirectory = new File(System.getProperty('user.home'), '.u/a')
            }
        }
        defaultConfig {
            externalNativeBuild {
                cmake {
                    arguments '-DCMAKE_OBJECT_PATH_MAX=230'
                }
            }
        }
    }`;

module.exports = function withWindowsCmakePath(config) {
  config = withProjectBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARKER)) {
      cfg.modResults.contents += ROOT_SNIPPET;
    }
    return cfg;
  });

  config = withAppBuildGradle(config, (cfg) => {
    const gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) return cfg;
    const anchor = /^android\s*\{/m;
    if (!anchor.test(gradle)) {
      throw new Error('with-windows-cmake-path: app/build.gradle is missing the android { block.');
    }
    cfg.modResults.contents = gradle.replace(anchor, (match) => match + APP_SNIPPET);
    return cfg;
  });

  return config;
};

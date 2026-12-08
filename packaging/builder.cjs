module.exports = {
  appId: 'org.hybridstudio.desktop',
  productName: 'Hybrid Studio',
  files: ['*.js', '*.css', '*.html', 'examples/**/*', 'LICENSE', '!launch.js'],
  extraResources: [
    { from: 'out/runtime', to: 'runtime' },
    { from: 'discover.py', to: 'discover.py' }
  ],
  win: { target: ['nsis'], artifactName: 'Hybrid-Studio-Setup-${version}-${arch}.${ext}' },
  nsis: { oneClick: true, perMachine: false, deleteAppDataOnUninstall: false },
  deb: { maintainer: 'Hybrid Studio <Rolvod@users.noreply.github.com>' },
  linux: { target: ['AppImage', 'deb'], category: 'Development', artifactName: 'Hybrid-Studio-${version}-${arch}.${ext}' }
};

const scriptElement = document.getElementById('theme-bundle-main');

if (scriptElement) {
    if (typeof window.stencilBootstrap === 'function') {
        onThemeBundleMain();
    } else {
        scriptElement.addEventListener('load', onThemeBundleMain, { once: true });
    }
} else {
    console.error('Could not find script element with id "theme-bundle-main"');
}

// Values arrive from the server on the containing script tag:
//   data-context-page-type, data-context-js (JSON string literal), data-context-form-data-polyfill-src
(function () {
    const context = document.currentScript.dataset;

    // Called by theme-bundle-main-bootstrap.js once theme-bundle.main.js has loaded.
    window.onThemeBundleMain = function onThemeBundleMain() {
        window.stencilBootstrap(context.contextPageType, JSON.parse(context.contextJs)).load();

        function browserSupportsFormData() {
            return typeof FormData !== 'undefined'
                && !!FormData.prototype.keys;
        }

        function loadFormDataPolyfillScript(src) {
            const formDataPolyfillScript = document.createElement('script');
            formDataPolyfillScript.src = src;
            formDataPolyfillScript.onerror = function () {
                console.error(`Failed to load formData polyfill script ${src}`);
            };
            document.body.appendChild(formDataPolyfillScript);
        }

        if (!browserSupportsFormData()) {
            loadFormDataPolyfillScript(context.contextFormDataPolyfillSrc);
        }
    };
}());

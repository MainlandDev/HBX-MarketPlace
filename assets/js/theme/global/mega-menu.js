import mediaQueryListFactory from '../common/media-query-list';

const OPEN_CLASS = 'is-touch-open';
const TRIGGER = '[data-nav-mega] > button';

// Panels scroll within the viewport space under the header (--sv-nav-header-h, see HeaderNavigation.tsx)
function syncHeaderHeight() {
    const header = document.querySelector('.header');

    if (!header) {
        return;
    }

    const update = () => document.documentElement.style.setProperty('--sv-nav-header-h', `${header.offsetHeight}px`);

    update();

    if (window.ResizeObserver) {
        new ResizeObserver(update).observe(header);
    }
}

/*
 * Desktop-width mega-menu on touch devices: hover does not exist, so a tap on a
 * trigger toggles its panel. The trigger is a button; the section link lives
 * inside the panel ("All <section>").
 */
export default function megaMenu() {
    syncHeaderHeight();

    const medium = mediaQueryListFactory('medium');

    if (!medium) {
        return;
    }

    const setOpen = (item, open) => {
        item.classList.toggle(OPEN_CLASS, open);
        item.querySelector(':scope > button').setAttribute('aria-expanded', String(open));
    };

    const closeAll = (except) => {
        document.querySelectorAll(`[data-nav-mega].${OPEN_CLASS}`).forEach((el) => {
            if (el !== except) setOpen(el, false);
        });
    };

    document.addEventListener('click', (event) => {
        if (!medium.matches) {
            return;
        }

        const trigger = event.target.closest(TRIGGER);

        if (!trigger) {
            if (!event.target.closest('[data-nav-mega]')) closeAll();
            return;
        }

        // Mouse users get the hover panel; only touch/pen taps toggle it.
        if (!['touch', 'pen'].includes(event.pointerType)) {
            return;
        }

        const item = trigger.parentElement;

        closeAll(item);
        setOpen(item, !item.classList.contains(OPEN_CLASS));
    }, true); // capture: other theme handlers stop propagation before it reaches document
}

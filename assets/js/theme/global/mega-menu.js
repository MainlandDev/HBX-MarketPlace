import mediaQueryListFactory from '../common/media-query-list';

const OPEN_CLASS = 'is-touch-open';
const TRIGGER = '[data-nav-mega] > button';

// Panels are fixed to the viewport edges, starting under the nav row and ending at the viewport bottom.
// --sass-nav-panel-top is that nav row's bottom edge (see HeaderNavigation.tsx); it moves while a banner above the header scrolls away.
function syncPanelTop() {
    const nav = document.querySelector('.navPages-container');

    if (!nav) {
        return;
    }

    let frame = 0;
    const update = () => {
        frame = 0;
        document.documentElement.style.setProperty('--sass-nav-panel-top', `${Math.round(nav.getBoundingClientRect().bottom)}px`);
    };
    const schedule = () => {
        if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    if (window.ResizeObserver) {
        new ResizeObserver(schedule).observe(document.querySelector('.header') || nav);
    }
}

/*
 * Desktop-width mega-menu on touch devices: hover does not exist, so a tap on a
 * trigger toggles its panel. The trigger is a button; the section link lives
 * inside the panel ("All <section>").
 */
export default function megaMenu() {
    syncPanelTop();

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

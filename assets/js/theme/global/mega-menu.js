import mediaQueryListFactory from '../common/media-query-list';

const OPEN_CLASS = 'is-touch-open';
const TRIGGER = '[data-nav-mega] > a';

/*
 * Desktop-width mega-menu on touch devices: hover does not exist, so the first
 * tap on a trigger opens its panel and only a second tap follows the link.
 */
export default function megaMenu() {
    const medium = mediaQueryListFactory('medium');
    const touch = window.matchMedia ? window.matchMedia('(hover: none)') : null;

    if (!medium || !touch) {
        return;
    }

    const closeAll = (except) => {
        document.querySelectorAll(`[data-nav-mega].${OPEN_CLASS}`).forEach((el) => {
            if (el !== except) el.classList.remove(OPEN_CLASS);
        });
    };

    document.addEventListener('click', (event) => {
        if (!medium.matches || !touch.matches) {
            return;
        }

        const trigger = event.target.closest(TRIGGER);

        if (!trigger) {
            if (!event.target.closest('[data-nav-mega]')) closeAll();
            return;
        }

        const item = trigger.parentElement;

        if (!item.classList.contains(OPEN_CLASS)) {
            event.preventDefault();
            closeAll(item);
            item.classList.add(OPEN_CLASS);
        }
    }, true); // capture: other theme handlers stop propagation before it reaches document
}

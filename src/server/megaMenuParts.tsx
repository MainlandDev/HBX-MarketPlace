// Lives outside src/templates: the HBX plugin builds every export of a file under there as a template of its own.
// Components for the secondary header nav (see templates/components/common/layout/header/HeaderNavigation.tsx).
// Desktop: hover / keyboard-focus (or touch, see assets/js/theme/global/mega-menu.js) panel. Below `medium`: a checkbox-driven
// drill-down overlay, so no JS is needed to open a section.
import {isValidElement, type ReactNode} from "react";
import {ArrowLeft, ArrowRight, ChevronDown} from "lucide-react";

export type Link = {label: string; href: string};
export type Group = {title: string; links: Array<Link>};
export type Footer = {title: string; text: string; href: string};
/** A footer cell: the record shape renders the default text card; a JSX element renders as the whole card (override shape). */
export type FooterItem = Footer | {type: unknown; props: unknown};
export type Card = {title: string; text: string; href: string; image?: string};
export type Promo = {title: string; text: string; href: string; latest: Array<Link>};

// `unknown` + cast where rendered: the project's JSX element type is not assignable to React's ReactNode (same as formParts.tsx).
/** Props shared by every menu. `icon` is an optional prefix for the label, e.g. `<Shirt />` from lucide-react. */
type MenuProps = {
    id: string,
    label: string,
    href: string,
    icon?: unknown,
};

const li = "navPages-item medium:float-left medium:m-0 medium:p-0 medium:[display:block]";
const trigger =
    "navPages-action [display:none] medium:[display:flex] cursor-pointer appearance-none border-0 bg-transparent text-2xl items-center gap-[4px] py-(--sass-spacing-half-quarter) px-(--sass-spacing-half-quarter) text-(--config-setting-navPages-color) font-bold uppercase no-underline medium:h-[41px]";
const panel =
    "navPage-mega z-(--sass-zIndex-high) bg-(--config-container-fill-base) text-(length:--config-fontSize-small) text-(--config-color-textBase) [outline:0] [display:none] peer-checked:[display:block] absolute inset-0 top-(--sass-header-height) overflow-y-auto medium:inset-auto medium:max-h-[calc(100dvh-var(--sass-nav-panel-top,113px))] medium:overflow-y-auto medium:overscroll-contain scroll-pb-40 medium:[display:none] medium:fixed medium:inset-x-0 medium:bottom-auto medium:top-(--sass-nav-panel-top,113px) medium:[scrollbar-width:thin] medium:text-left medium:[box-shadow:var(--sass-container-drop-shadow-base)] medium:group-hover/nav:[display:block] medium:group-has-[:focus-visible]/nav:[display:block] medium:group-[.is-touch-open]/nav:[display:block]";
const mobileTrigger =
    "[display:flex] cursor-pointer items-center justify-between border-b border-(--config-container-border-global-color-base) bg-(--config-container-fill-base) px-(--sass-spacing-single) py-(--sass-spacing-single) text-base font-bold text-(--config-color-textBase) peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-(--config-color-primary) medium:[display:none]";
const backRow =
    "[display:flex] cursor-pointer items-center gap-(--sass-spacing-half) border-b border-(--config-container-border-global-color-base) bg-(--config-container-fill-base) px-(--sass-spacing-single) py-(--sass-spacing-half) text-(--config-color-textBase) medium:[display:none]";
// const viewAll =
//     "[display:inline-flex] items-center gap-(--sass-spacing-half) py-(--sass-spacing-half) font-bold text-(--config-color-primary) no-underline hover:underline";
const gridCols = "[display:grid] gap-x-(--sass-spacing-double) small:grid-cols-[1fr_16rem] medium:grid-cols-1 large:grid-cols-4";
const railAside =
    "small:border-l small:border-(--config-container-border-global-color-base) small:pl-(--sass-spacing-double) medium:border-l-0 medium:border-t medium:pl-0 medium:pt-(--sass-spacing-single) large:border-l large:border-t-0 large:pl-(--sass-spacing-double) large:pt-0";
const heading = "mb-(--sass-spacing-half) text-(length:--config-fontSize-small) font-bold tracking-wider text-(--config-color-primary) uppercase";
const linkCls = "[display:block] py-[6px] text-(--config-color-textBase) no-underline hover:text-(--config-color-primary) hover:underline";

const NavIcon = ({children}: {children: unknown}) => (
    <span aria-hidden="true"
          className="[display:inline-flex] shrink-0 items-center [&>svg]:size-5 medium:[&>svg]:size-6">
        {children as ReactNode}
    </span>
);

const NavGroup = ({group}: {group: Group}) => (
    <div className="mb-(--sass-spacing-double)">
        <h3 className={heading}>{group.title}</h3>
        <ul className="m-0 p-0">
            {group.links.map((link) => (
                <li key={link.href} className="m-0 p-0">
                    <a className={linkCls} href={link.href}>{link.label}</a>
                </li>
            ))}
        </ul>
    </div>
);

/** Trigger, mobile row, Back row and "All <label>" link around a panel body. */
const MenuShell = ({id, label, icon, children}: MenuProps & {children: unknown}) => (
    <li className={`${li} group/nav`} data-nav-mega={id}>
        <input id={`mnav-${id}`} type="checkbox" className="peer sr-only medium:[display:none]" />
        <label htmlFor={`mnav-${id}`} className={mobileTrigger}>
            <span className="[display:inline-flex] items-center gap-(--sass-spacing-half)">
                {icon ? <NavIcon>{icon}</NavIcon> : null}
                {label}
            </span>
            <ArrowRight aria-hidden="true" size={16} />
        </label>
        <button type="button" className={trigger} aria-haspopup="true" aria-expanded="false">
            {icon ? <NavIcon>{icon}</NavIcon> : null}
            <span className="text-(--config-color-white)">{label}</span>
            <ChevronDown aria-hidden="true"
                         className="transition-transform medium:group-hover/nav:rotate-180 medium:group-has-[:focus-visible]/nav:rotate-180" />
        </button>
        <div className={panel}>
            <label htmlFor={`mnav-${id}`} className={backRow}>
                <ArrowLeft aria-hidden="true" size={16} />
                Back
            </label>
            {/*<div className="mx-auto w-full max-w-(--sass-layout-widthMax) px-(--sass-spacing-double) pt-(--sass-spacing-single) medium:pt-(--sass-spacing-double)">*/}
            {/*    <a className={viewAll} href={href}>*/}
            {/*        All {label}*/}
            {/*        <ArrowRight aria-hidden="true" size={16} />*/}
            {/*    </a>*/}
            {/*</div>*/}
            {children as ReactNode}
        </div>
    </li>
);

const isFooterRecord = (item: FooterItem): item is Footer => !isValidElement(item);

const FooterCard = ({item}: {item: FooterItem}) =>
    isFooterRecord(item) ? (
        <a className="[display:block] text-(--config-color-textBase) no-underline hover:text-(--config-color-primary)" href={item.href}>
            <strong className="[display:block]">{item.title}</strong>
            <span className="[display:none] text-(--config-setting-color-textSecondary) medium:[display:inline]">{item.text}</span>
        </a>
    ) : (
        (item as ReactNode)
    );

const footerKey = (item: FooterItem, index: number) => (isFooterRecord(item) ? item.href : `custom-${index}`);

/** Rounded "bubble" card for a footer cell. Pass it as a footer item (JSX override); `title`/`text` may be strings or HBX elements. */
export const BubbleCard = ({title, text, href}: {title: unknown; text: unknown; href: string}) => (
    <a className="[display:block] rounded-[1.25rem] bg-[#DDDDDD] px-(--sass-spacing-single) py-(--sass-spacing-half) text-(--config-color-textBase) no-underline hover:text-(--config-color-primary)" href={href}>
        <strong className="[display:block]">{title as ReactNode}</strong>
        <span className="text-(--config-setting-color-textSecondary)">{text as ReactNode}</span>
    </a>
);

/** Link columns, an optional promo rail and an optional sticky footer bar. */
export const MegaMenu = ({columns, promo, footer, footerPromo, ...menu}: MenuProps & {
    columns: Array<Array<Group>>;
    promo?: Promo;
    footer?: Array<FooterItem>;
    /** Sits in the footer bar under the promo rail: same column, same offset, with a divider on its left. */
    footerPromo?: FooterItem;
}) => (
    <MenuShell {...menu}>
        <div className="mx-auto w-full max-w-(--sass-layout-widthMax) px-(--sass-spacing-double) pt-(--sass-spacing-double)">
            <div className={gridCols}>
                <div
                    className={`[display:grid] gap-x-(--sass-spacing-double) medium:grid-cols-3 ${promo ? "large:col-span-3" : "large:col-span-4"}`}>
                    {columns.map((groups) => (
                        <div key={groups.map((group) => group.title).join()}>
                            {groups.map((group) => (
                                <NavGroup key={group.title} group={group} />
                            ))}
                        </div>
                    ))}
                </div>
                {promo ? (
                    <aside className={railAside}>
                        <h3 className={heading}>Featured</h3>
                        <a className="mb-(--sass-spacing-half) [display:block] rounded-(--sass-radius-card) bg-[#DDDDDD] p-(--sass-spacing-single) text-(--config-color-textBase) no-underline hover:text-(--config-color-primary)"
                           href={promo.href}>
                            <strong className="[display:block]">{promo.title}</strong>
                            <span className="text-(--config-setting-color-textSecondary)">{promo.text}</span>
                        </a>
                        <h3 className={`${heading} mt-(--sass-spacing-double)`}>Latest</h3>
                        <ul className="m-0 border-l border-(--config-container-border-global-color-base) p-0 pl-(--sass-spacing-half)">
                            {promo.latest.map((link) => (
                                <li key={link.href} className="m-0 p-0">
                                    <a className={linkCls} href={link.href}>{link.label}</a>
                                </li>
                            ))}
                        </ul>
                    </aside>
                ) : null}
            </div>
        </div>
        {footer ? (
            <div className="sticky bottom-0 border-t border-(--config-container-border-global-color-base) bg-(--config-container-fill-base)">
                <div className="mx-auto w-full max-w-(--sass-layout-widthMax) px-(--sass-spacing-double) py-(--sass-spacing-single)">
                    <div className={gridCols}>
                        <div className={`[display:grid] grid-cols-2 gap-x-(--sass-spacing-double) medium:grid-flow-col medium:auto-cols-fr ${footerPromo ? "large:col-span-3" : "large:col-span-4"}`}>
                            {footer.map((item, index) => (
                                <FooterCard key={footerKey(item, index)} item={item} />
                            ))}
                        </div>
                        {footerPromo ? (
                            <aside className={railAside}>
                                <FooterCard item={footerPromo} />
                            </aside>
                        ) : null}
                    </div>
                </div>
            </div>
        ) : (
            <div className="pb-(--sass-spacing-double)" />
        )}
    </MenuShell>
);

// holder.js-style placeholder: SVG data URI built in place, no dependency or network request. Set `image` on a card for a real photo.
const placeholder = (w: number, h: number, text: string) =>
    `data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'%3E%3Crect width='100%25' height='100%25' fill='%23444'/%3E%3Ctext x='50%25' y='50%25' fill='%23bbb' font-family='sans-serif' font-size='${Math.round(h / 18)}' text-anchor='middle' dominant-baseline='middle'%3E${text.replace(/&/g, "%26amp%3B")} ${w}x${h}%3C/text%3E%3C/svg%3E`;

const CardImage = ({card, w, h, from = "medium"}: {card: Card; w: number; h: number; from?: "small" | "medium"}) => (
    <img
        className={`[display:none] w-full rounded-(--sass-radius-card) object-cover ${from === "small" ? "small:[display:block]" : "medium:[display:block]"}`}
        style={{aspectRatio: `${w} / ${h}`}}
        src={card.image ?? placeholder(w, h, card.title)}
        width={w}
        height={h}
        alt=""
        loading="lazy"
    />
);

const BigCard = ({card}: {card: Card}) => (
    <a className="group/card [display:block] text-(--config-color-textBase) no-underline" href={card.href}>
        <CardImage card={card} w={640} h={480} />
        <strong className="mt-(--sass-spacing-half) [display:block] group-hover/card:text-(--config-color-primary)">{card.title}</strong>
        <span className="text-(--config-setting-color-textSecondary)">{card.text}</span>
    </a>
);

const RailCard = ({card}: {card: Card}) => (
    <a className="group/card mb-(--sass-spacing-single) [display:block] text-(--config-color-textBase) no-underline" href={card.href}>
        <CardImage card={card} w={440} h={200} from="small" />
        <strong className="mt-(--sass-spacing-half) [display:block] group-hover/card:text-(--config-color-primary)">{card.title}</strong>
        <span className="text-(--config-setting-color-textSecondary)">{card.text}</span>
    </a>
);

/** Three image cards plus a side rail of small cards. */
export const CardMenu = ({cards, railTitle, rail, ...menu}: MenuProps & {
    cards: Array<Card>;
    railTitle: string;
    rail: Array<Card>
}) => (
    <MenuShell {...menu}>
        <div className="mx-auto w-full max-w-(--sass-layout-widthMax) px-(--sass-spacing-double) py-(--sass-spacing-double)">
            <div className={`${gridCols} gap-y-(--sass-spacing-single)`}>
                <div
                    className="[display:grid] content-start gap-x-(--sass-spacing-double) gap-y-(--sass-spacing-single) medium:grid-cols-3 large:col-span-3">
                    {cards.map((card) => (
                        <BigCard key={card.href} card={card} />
                    ))}
                </div>
                <aside className={railAside}>
                    <div className="medium:[display:grid] medium:grid-cols-2 medium:gap-x-(--sass-spacing-double) large:[display:block]">
                        <h3 className={`${heading} medium:col-span-2`}>{railTitle}</h3>
                        {rail.map((card) => (
                            <RailCard key={card.href} card={card} />
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    </MenuShell>
);

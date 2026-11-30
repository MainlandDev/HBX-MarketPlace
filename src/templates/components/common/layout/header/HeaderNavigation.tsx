"use server";

import {ChevronDown} from "lucide-react";

/**
 * Mega-menu for the secondary (non-primary) header nav. Hover / focus-within
 * driven, no JS. Links are hardcoded placeholders for now.
 */

type Link = {label: string; href: string};
type Group = {title: string; links: Array<Link>};
type Footer = {title: string; text: string; href: string};
type Card = {title: string; text: string; href: string; image?: string};
type Promo = {title: string; text: string; href: string; latest: Array<Link>};

const li = "navPages-item medium:float-left medium:m-0 medium:p-0 medium:[display:block]";
const trigger =
    "navPages-action [display:none] medium:[display:flex] cursor-pointer appearance-none border-0 bg-transparent items-center gap-[4px] py-half-quarter px-half-quarter text-(--sv-setting-navPages-color) font-bold uppercase no-underline medium:h-[41px]";
const panel =
    "navPage-mega z-(--sv-zIndex-high) bg-surface text-text [outline:0] [display:none] peer-checked:[display:block] absolute inset-0 top-(--sv-header-height) overflow-y-auto medium:inset-auto medium:max-h-[calc(100dvh-var(--sv-nav-panel-top,113px))] medium:overflow-y-auto medium:overscroll-contain medium:[display:none] medium:fixed medium:inset-x-0 medium:bottom-auto medium:top-(--sv-nav-panel-top,113px) medium:[scrollbar-width:thin] medium:text-left medium:[box-shadow:var(--sv-container-drop-shadow-base)] medium:group-hover/nav:[display:block] medium:group-has-[:focus-visible]/nav:[display:block] medium:group-[.is-touch-open]/nav:[display:block]";
const mobileTrigger =
    "[display:flex] cursor-pointer items-center justify-between border-b border-container-border bg-surface px-single py-single text-base font-bold text-text peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand medium:[display:none]";
const backRow =
    "[display:flex] cursor-pointer items-center gap-half border-b border-container-border bg-surface px-single py-half text-small text-text medium:[display:none]";
const viewAll =
    "[display:inline-flex] items-center gap-half py-half text-small font-bold text-brand no-underline hover:underline";
const heading = "mb-half text-small font-bold tracking-wider text-brand uppercase";
const linkCls = "[display:block] py-[6px] text-small text-text no-underline hover:text-brand hover:underline";

const navGroup = (group: Group) => (
    <div className="mb-double">
        <h3 className={heading}>{group.title}</h3>
        <ul className="m-0 p-0">
            {group.links.map((link) => (
                <li className="m-0 p-0">
                    <a className={linkCls} href={link.href}>{link.label}</a>
                </li>
            ))}
        </ul>
    </div>
);

const menuShell = (id: string, label: string, href: string, body: unknown) => (
    <li className={`${li} group/nav`} data-nav-mega={id}>
        <input id={`mnav-${id}`} type="checkbox" className="peer sr-only medium:[display:none]" />
        <label htmlFor={`mnav-${id}`} className={mobileTrigger}>
            {label}
            {arrow("right")}
        </label>
        <button type="button" className={trigger} aria-haspopup="true" aria-expanded="false">
            <span className={"text-2xl text-white"}>{label}</span>
            <ChevronDown className="transition-transform medium:group-hover/nav:rotate-180 medium:group-has-[:focus-visible]/nav:rotate-180"/>
        </button>
        <div className={panel}>
            <label htmlFor={`mnav-${id}`} className={backRow}>
                {arrow("left")}
                Back
            </label>
            <div className="mx-auto w-full max-w-(--sv-layout-widthMax) px-double pt-single medium:pt-double">
                <a className={viewAll} href={href}>
                    All {label}
                    {arrow("right")}
                </a>
            </div>
            {body}
        </div>
    </li>
);

const arrow = (dir: "left" | "right") => (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir === "right" ? "M5 12h14m-6-6 6 6-6 6" : "M19 12H5m6-6-6 6 6 6"} />
    </svg>
);

const megaMenu = ({
    id,
    label,
    href,
    columns,
    promo,
    footer,
}: {
    id: string;
    label: string;
    href: string;
    columns: Array<Array<Group>>;
    promo?: Promo;
    footer?: Array<Footer>;
}) =>
    menuShell(
        id,
        label,
        href,
        <>
            <div className="mx-auto w-full max-w-(--sv-layout-widthMax) px-double pt-double">
                <div className="[display:grid] gap-x-double small:grid-cols-[1fr_16rem] medium:grid-cols-1 large:grid-cols-4">
                    <div className={`[display:grid] gap-x-double medium:grid-cols-3 ${promo ? "large:col-span-3" : "large:col-span-4"}`}>
                        {columns.map((groups) => (
                            <div>
                                {groups.map((group) => navGroup(group))}
                            </div>
                        ))}
                    </div>
                    {promo ? (
                        <aside className="small:border-l small:border-container-border small:pl-double medium:border-l-0 medium:border-t medium:pl-0 medium:pt-single large:border-l large:border-t-0 large:pl-double large:pt-0">
                            <h3 className={heading}>Featured</h3>
                            <a className="mb-half [display:block] rounded-card bg-border p-single text-text no-underline hover:text-brand" href={promo.href}>
                                <strong className="[display:block] text-small">{promo.title}</strong>
                                <span className="text-small text-(--sv-setting-color-textSecondary)">{promo.text}</span>
                            </a>
                            <h3 className={`${heading} mt-double`}>Latest</h3>
                            <ul className="m-0 border-l border-container-border p-0 pl-half">
                                {promo.latest.map((link) => (
                                    <li className="m-0 p-0">
                                        <a className={linkCls} href={link.href}>{link.label}</a>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    ) : null}
                </div>
            </div>
            {footer ? (
                <div className="sticky bottom-0 border-t border-container-border bg-surface">
                    <div className="mx-auto [display:grid] w-full max-w-(--sv-layout-widthMax) grid-cols-2 gap-x-double px-double py-single medium:grid-cols-4">
                        {footer.map((item) => (
                            <a className="[display:block] text-small text-text no-underline hover:text-brand" href={item.href}>
                                <strong className="[display:block]">{item.title}</strong>
                                <span className="[display:none] text-(--sv-setting-color-textSecondary) medium:[display:inline]">{item.text}</span>
                            </a>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="pb-double" />
            )}
        </>,
    );

// Secondary layout: image cards (3 large) + a side rail of small cards.
// holder.js-style placeholder: inline SVG data URI, no dependency or network request. Set `image` on a card for a real photo.
const placeholder = (w: number, h: number, text: string) =>
    `data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'%3E%3Crect width='100%25' height='100%25' fill='%23444'/%3E%3Ctext x='50%25' y='50%25' fill='%23bbb' font-family='sans-serif' font-size='${Math.round(h / 18)}' text-anchor='middle' dominant-baseline='middle'%3E${text.replace(/&/g, "%26amp%3B")} ${w}x${h}%3C/text%3E%3C/svg%3E`;

const cardImage = (card: Card, w: number, h: number, from = "medium") => (
    <img className={`[display:none] w-full rounded-card object-cover ${from === "small" ? "small:[display:block]" : "medium:[display:block]"}`} style={{aspectRatio: `${w} / ${h}`}} src={card.image ?? placeholder(w, h, card.title)} width={w} height={h} alt="" loading="lazy" />
);

const bigCard = (card: Card) => (
    <a className="group/card [display:block] text-text no-underline" href={card.href}>
        {cardImage(card, 640, 480)}
        <strong className="mt-half [display:block] text-small group-hover/card:text-brand">{card.title}</strong>
        <span className="text-small text-(--sv-setting-color-textSecondary)">{card.text}</span>
    </a>
);

const railCard = (card: Card) => (
    <a className="group/card mb-single [display:block] text-text no-underline" href={card.href}>
        {cardImage(card, 440, 200, "small")}
        <strong className="mt-half [display:block] text-small group-hover/card:text-brand">{card.title}</strong>
        <span className="text-small text-(--sv-setting-color-textSecondary)">{card.text}</span>
    </a>
);

const cardMenu = ({
    id,
    label,
    href,
    cards,
    railTitle,
    rail,
}: {
    id: string;
    label: string;
    href: string;
    cards: Array<Card>;
    railTitle: string;
    rail: Array<Card>;
}) =>
    menuShell(
        id,
        label,
        href,
        <div className="mx-auto w-full max-w-(--sv-layout-widthMax) px-double py-double">
            <div className="[display:grid] gap-x-double gap-y-single small:grid-cols-[1fr_16rem] medium:grid-cols-1 large:grid-cols-4">
                <div className="[display:grid] content-start gap-x-double gap-y-single medium:grid-cols-3 large:col-span-3">
                    {cards.map((card) => bigCard(card))}
                </div>
                <aside className="small:border-l small:border-container-border small:pl-double medium:border-l-0 medium:border-t medium:pl-0 medium:pt-single large:border-l large:border-t-0 large:pl-double large:pt-0">
                    <div className="medium:[display:grid] medium:grid-cols-2 medium:gap-x-double large:[display:block]">
                        <h3 className={`${heading} medium:col-span-2`}>{railTitle}</h3>
                        {rail.map((card) => railCard(card))}
                    </div>
                </aside>
            </div>
        </div>,
    );

const shopColumns: Array<Array<Group>> = [
    [
        {
            title: "Tradie Wear",
            links: [
                {label: "Hi-Vis Tops, Tanks & Vests", href: "/tradie-wear/hi-vis-tops/"},
                {label: "Hi-Vis Jumpers & Jackets", href: "/tradie-wear/hi-vis-jackets/"},
                {label: "Hi-Vis Pants & Shorts", href: "/tradie-wear/hi-vis-pants/"},
                {label: "Arc & Fire Safety Rated", href: "/tradie-wear/arc-fire-rated/"},
                {label: "Overalls & Hi-Vis Overalls", href: "/tradie-wear/overalls/"},
                {label: "PPE, Safety & First Aid", href: "/tradie-wear/ppe-safety/"},
            ],
        },
        {
            title: "Everyday Wear",
            links: [
                {label: "Polos", href: "/everyday-wear/polos/"},
                {label: "Pants", href: "/everyday-wear/pants/"},
            ],
        },
    ],
    [
        {
            title: "Quick Industry Uniforms",
            links: [
                {label: "Medical & Spa", href: "/industry/medical-spa/"},
                {label: "Cafe & Hospitality", href: "/industry/cafe-hospitality/"},
                {label: "Shop Merchants", href: "/industry/retail/"},
                {label: "Hosts & Events", href: "/industry/hosts/"},
            ],
        },
    ],
    [
        {
            title: "B2B & Marketing",
            links: [
                {label: "Add-on Offers", href: "/b2b/add-on-offers/"},
                {label: "Bulk & Team Orders", href: "/b2b/bulk-orders/"},
            ],
        },
        {
            title: "Accessories & Extras",
            links: [
                {label: "Belts", href: "/accessories/belts/"},
                {label: "Backpacks & Bags", href: "/accessories/bags/"},
                {label: "Socks & Gloves", href: "/accessories/socks-gloves/"},
            ],
        },
    ],
];

const navMenuShop = () =>
    megaMenu({
        id: "shop",
        label: "Shop",
        href: "/shop/",
        columns: shopColumns,
        promo: {
            title: "New season workwear",
            text: "Fresh hi-vis and everyday ranges.",
            href: "/new-arrivals/",
            latest: [
                {label: "New Arrivals", href: "/new-arrivals/"},
                {label: "Clearance", href: "/clearance/"},
                {label: "Best Sellers", href: "/best-sellers/"},
            ],
        },
        footer: [
            {title: "Embroidery & Printing", text: "Brand your gear", href: "/services/branding/"},
            {title: "Size Guides", text: "Find the right fit", href: "/help/size-guides/"},
            {title: "Brands", text: "Shop by brand", href: "/brands/"},
            {title: "Contact Support", text: "Talk to our team", href: "/contact-support/"},
        ],
    });

const navMenuServices = () =>
    cardMenu({
        id: "services",
        label: "Services",
        href: "/services/",
        cards: [
            {title: "Embroidery", text: "Stitched logos that last.", href: "/services/embroidery/"},
            {title: "Screen Printing", text: "Bold prints for bulk orders.", href: "/services/printing/"},
            {title: "Uniform Programs", text: "Outfit your whole team.", href: "/services/uniform-programs/"},
        ],
        railTitle: "More services",
        rail: [
            {title: "Logo Digitising", text: "Get your artwork stitch-ready.", href: "/services/digitising/"},
            {title: "Trade Accounts", text: "Pricing and terms for business.", href: "/services/trade-accounts/"},
        ],
    });

const navMenuCatalogues = () =>
    cardMenu({
        id: "catalogues",
        label: "Catalogues",
        href: "/catalogues/",
        cards: [
            {title: "Workwear Catalogue", text: "Our full workwear range.", href: "/catalogues/workwear/"},
            {title: "Hi-Vis Catalogue", text: "Safety and hi-vis essentials.", href: "/catalogues/hi-vis/"},
            {title: "Hospitality Catalogue", text: "Uniforms for cafes and venues.", href: "/catalogues/hospitality/"},
        ],
        railTitle: "Get a copy",
        rail: [
            {title: "Download PDFs", text: "Browse every catalogue online.", href: "/catalogues/"},
            {title: "Request a printed copy", text: "We will post one to you.", href: "/catalogues/request/"},
        ],
    });

const navMenuHelp = () =>
    cardMenu({
        id: "help",
        label: "Help",
        href: "/help/",
        cards: [
            {title: "Shipping & Delivery", text: "Rates, times and tracking.", href: "/help/shipping/"},
            {title: "Returns & Exchanges", text: "Changed your mind? No stress.", href: "/help/returns/"},
            {title: "Size Guides", text: "Find the right fit first time.", href: "/help/size-guides/"},
        ],
        railTitle: "Support",
        rail: [
            {title: "FAQs", text: "Quick answers to common questions.", href: "/help/faq/"},
            {title: "Contact Us", text: "Talk to our team.", href: "/contact-support/"},
        ],
    });

export default () => (
    <>
        {navMenuShop()}
        {navMenuServices()}
        {navMenuCatalogues()}
        {navMenuHelp()}
    </>
);

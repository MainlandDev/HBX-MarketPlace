"use server";

/**
 * Mega-menu content for the secondary (non-primary) header nav. The components live in src/server/megaMenuParts.tsx
 * (this file is the template entry, so everything it exports is built as a template). Links are hardcoded placeholders for now.
 * Each menu takes an optional `icon` that prefixes its label.
 */
import {Shirt} from "lucide-react";
import {
    $last,
    $split,
    $StartsWith,
    $string,
    $uppercase,
} from "@mainlanddev/hbx-bigcommerce";
import type {$hb} from "@mainlanddev/hbx-bigcommerce/grammar";
import {BubbleCard, CardMenu, MegaMenu, type Group} from "../../../../../server/megaMenuParts.tsx";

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

export default (props: {readonly customerGroupName: $hb<string>}) => {
    // Passed down from the layout (header.tsx -> navigation-menu.tsx): a typed hash value, read as props.customerGroupName.
    const groupName = props.customerGroupName;

    // Footer cell for the customer group: a group named "PORTAL <name>" gets a branded-catalogue link, everyone else an application link.
    // The test is a Handlebars block, so it runs per visitor at render time. The "apply" href and text are placeholders.
    const portalCard = (
        <$StartsWith
            prefix={$string("PORTAL - ")}
            testString={$uppercase(groupName)}
            $then={() => (
                <BubbleCard
                    title={<>{$last($split(groupName, $string(" - ")))} Portal</>}
                    text="Your Branded Catalogue"
                    href="/portal/"
                />
            )}
            $else={() => <BubbleCard title="Apply For Portal" text="Get your own branded catalogue" href="/contact-support/" />}
        />
    );

    return (

        <>
            <MegaMenu
                id="shop"
                label="Shop"
                href="/shop/"
                icon={<Shirt />}
                columns={shopColumns}
                promo={{
                    title: "New season workwear",
                    text: "Fresh hi-vis and everyday ranges.",
                    href: "/new-arrivals/",
                    latest: [
                        {label: "New Arrivals", href: "/new-arrivals/"},
                        {label: "Clearance", href: "/clearance/"},
                        {label: "Best Sellers", href: "/best-sellers/"},
                    ],
                }}
                footer={[
                    portalCard,
                    {title: "Brands", text: "Shop by brand", href: "/brands/"},
                    {title: "Embroidery & Printing", text: "Brand your gear", href: "/services/branding/"},
                ]}
                footerPromo={{title: "Contact Support", text: "Talk to our team", href: "/contact-support/"}}
            />
            <CardMenu
                id="services"
                label="Services"
                href="/services/"
                cards={[
                    {title: "Embroidery", text: "Stitched logos that last.", href: "/services/embroidery/"},
                    {title: "Screen Printing", text: "Bold prints for bulk orders.", href: "/services/printing/"},
                    {title: "Uniform Programs", text: "Outfit your whole team.", href: "/services/uniform-programs/"},
                ]}
                railTitle="More services"
                rail={[
                    {title: "Logo Digitising", text: "Get your artwork stitch-ready.", href: "/services/digitising/"},
                    {title: "Trade Accounts", text: "Pricing and terms for business.", href: "/services/trade-accounts/"},
                ]}
            />
            <CardMenu
                id="catalogues"
                label="Catalogues"
                href="/catalogues/"
                cards={[
                    {title: "Workwear Catalogue", text: "Our full workwear range.", href: "/catalogues/workwear/"},
                    {title: "Hi-Vis Catalogue", text: "Safety and hi-vis essentials.", href: "/catalogues/hi-vis/"},
                    {title: "Hospitality Catalogue", text: "Uniforms for cafes and venues.", href: "/catalogues/hospitality/"},
                ]}
                railTitle="Get a copy"
                rail={[
                    {title: "Download PDFs", text: "Browse every catalogue online.", href: "/catalogues/"},
                    {title: "Request a printed copy", text: "We will post one to you.", href: "/catalogues/request/"},
                ]}
            />
            <CardMenu
                id="help"
                label="Help"
                href="/help/"
                cards={[
                    {title: "Shipping & Delivery", text: "Rates, times and tracking.", href: "/help/shipping/"},
                    {title: "Returns & Exchanges", text: "Changed your mind? No stress.", href: "/help/returns/"},
                    {title: "Size Guides", text: "Find the right fit first time.", href: "/help/size-guides/"},
                ]}
                railTitle="Support"
                rail={[
                    {title: "FAQs", text: "Quick answers to common questions.", href: "/help/faq/"},
                    {title: "Contact Us", text: "Talk to our team.", href: "/contact-support/"},
                ]}
            />
        </>
    );
};

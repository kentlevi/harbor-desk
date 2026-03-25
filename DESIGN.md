# Design System Strategy: The Kinetic Command Center

## Overview
This document outlines the visual rules extracted from the Stitch "Booking Dashboard" project to ensure the "Tactical Observer" aesthetic remains consistent across the Nuxt 3 application. The interface mimics a high-end aerospace or financial terminal—fast, modular, and data-dense.

## Colors: Tonal Architecture
The UI relies on a foundation of deep, layered navies, specifically highlighting the `#111C28` and `#67E2D1` color pairing.

*   **Deep Navy (`#111C28`)**: Mapped to our `bg-primary`, this acts as the `surface_container_low` token in the design ecosystem. It serves as the deep background layer, providing tonal structure. 
    *   **The "No-Line" Rule**: The design enforces that 1px solid borders should be avoided to section off areas. Structure should instead be defined by shifting background tokens (e.g., `#091420` base to `#111C28` container).

*   **Kinetic Teal (`#67E2D1`)**: Mapped to our `text-accent`, this is our `primary_container` token. It acts as the high-energy accent for "Kinetic Actions" (buttons, active states, data highlights). 
    *   **The "Glass & Gradient" Rule**: For main action buttons, this color is often used to initiate a subtle 135° linear gradient to a lighter teal (`#85FFED`) to create a "lithium-ion glow."

## Border Radius: Precision Edging
The design strictly dictates sharp, angular shapes to maintain a professional, technical aesthetic.

*   **Buttons & Modules**: Use a `sm` (`0.125rem`) border-radius for the "Power Cell" look.
*   **Forbidden Styles**: Large rounded corners (`xl` or `full`) are strictly forbidden on structural elements (cards, standard buttons) as they feel too "consumer/soft" and break the Command Center vibe. The only exception is for circular status chips.

## Component: Cards ("Information Modules")
Unlike traditional dashboards, cards in this system are layered to simulate machined surfaces.

*   **No Dividers**: Strictly forbid 1px lines/dividers inside cards. 
*   **Separation**: Separate card headers from body content using precise spacing (e.g., `0.5rem` gaps) or a subtle background shift (e.g., from `surface_container_high` to `surface_container`).
*   **Tonal Layering for Elevation**: Do not use soft, traditional drop shadows to lift standard cards. Instead, rely on shifting the surface hex value over the darker background to create "natural lift." 
*   **Ambient Shadows**: Diffuse shadows are reserved strictly for floating elements like modals or tooltips, and must be tinted with the darkest navy (e.g., `rgba(4, 15, 26, 0.4)`) to maintain atmospheric harmony.

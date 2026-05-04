---
name: Bubble Shooter Game System
colors:
  surface: '#fef7ff'
  surface-dim: '#e4d2ff'
  surface-bright: '#fef7ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f0ff'
  surface-container: '#f5eaff'
  surface-container-high: '#f0e3ff'
  surface-container-highest: '#ebdcff'
  on-surface: '#270058'
  on-surface-variant: '#564051'
  inverse-surface: '#3f137d'
  inverse-on-surface: '#f7edff'
  outline: '#896f82'
  outline-variant: '#ddbed2'
  surface-tint: '#ab00a1'
  primary: '#a7009d'
  on-primary: '#ffffff'
  primary-container: '#d100c5'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffaced'
  secondary: '#006e0a'
  on-secondary: '#ffffff'
  secondary-container: '#69fd5d'
  on-secondary-container: '#00730b'
  tertiary: '#006767'
  on-tertiary: '#ffffff'
  tertiary-container: '#008282'
  on-tertiary-container: '#f3fffe'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd7f2'
  primary-fixed-dim: '#ffaced'
  on-primary-fixed: '#390035'
  on-primary-fixed-variant: '#83007b'
  secondary-fixed: '#75ff68'
  secondary-fixed-dim: '#4ce346'
  on-secondary-fixed: '#002201'
  on-secondary-fixed-variant: '#005306'
  tertiary-fixed: '#00fbfb'
  tertiary-fixed-dim: '#00dddd'
  on-tertiary-fixed: '#002020'
  on-tertiary-fixed-variant: '#004f4f'
  background: '#fef7ff'
  on-background: '#270058'
  surface-variant: '#ebdcff'
typography:
  display-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  label-bold:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 24px
  element-gap: 16px
  button-height: 64px
  touch-target-min: 48px
---

## Brand & Style

The brand personality is exuberant, caffeinated, and unapologetically joyful. This design system is engineered to create a "toy-like" interface where every interaction feels like a reward. It targets a broad casual gaming audience that seeks a dopamine-rich escape through tactile feedback and visual candy.

The design style is **Tactile / Skeuomorphic** mixed with **High-Contrast / Bold** aesthetics. We move away from flat design in favor of "squishy" volumes, thick inner glows, and glossy finishes that mimic the physical properties of bubbles and gelatinous candy. The emotional goal is to make the user want to reach out and physically press the screen.

## Colors

The palette is inspired by neon confectionery and arcade aesthetics. The default mode is **Light**, though backgrounds should utilize deep, saturated gradients to allow the "candy" elements to pop.

- **Primary (Hot Pink):** Used for critical actions, level-ups, and high-energy celebrations.
- **Secondary (Lime Green):** Used for "Go" buttons, success states, and health indicators.
- **Tertiary (Electric Blue):** Used for secondary navigation and utility features.
- **Sunny Yellow:** Reserved for currency, stars, and "Super" states.
- **Deep Purple Neutral:** Used for text and heavy container backgrounds to provide necessary contrast against the vibrant primary colors.

All colors should be applied using multi-stop linear gradients (Top-Light to Bottom-Dark) to simulate 3D curvature.

## Typography

This design system utilizes **Plus Jakarta Sans** for its inherently friendly, rounded terminals and optimistic character. 

To maintain high energy, headlines should always be set in **Extra Bold (800)** and frequently use "Title Case" or "UPPERCASE" to command attention. For critical game labels (like "COMBO!" or "LEVEL UP"), apply a 2px outside stroke in a contrasting neutral color to ensure legibility over chaotic game backgrounds. Body text is kept to a minimum, prioritizing clarity and a slightly heavier weight (500+) to match the visual weight of the UI elements.

## Layout & Spacing

The layout follows a **Fluid Grid** model optimized for thumb-reachability on mobile devices. The rhythm is chunky and generous, avoiding cramped layouts to prevent accidental "mis-pops."

- **Margins:** A standard 24px safe area is maintained around the screen edges.
- **Vertical Rhythm:** Elements are stacked using 16px or 24px gaps to emphasize their individual "object-like" quality.
- **Center-Focus:** Menu items and modals should be center-aligned to maintain the arcade-style symmetry. 
- **Bottom-Weight:** Interactive elements are concentrated in the bottom 40% of the screen for ergonomic play.

## Elevation & Depth

Depth in this design system is not about realism, but about "squish-ability." We use a specialized "Triple-Layer" elevation technique:

1.  **Drop Shadow:** A soft, colored shadow (20% opacity of the element's color) offset 8px downwards to ground the object.
2.  **Inner Highlight:** A 4px semi-transparent white inner glow at the top edge of elements to simulate a studio light source.
3.  **Bevel Border:** A 4px dark-tinted stroke at the bottom of buttons to create a "3D platform" effect.

When a user taps an element, the elevation should animate: the drop shadow should shrink, and the element should scale down by 5%, creating a haptic-visual feedback loop that feels like a physical button being compressed.

## Shapes

The shape language is strictly **Pill-shaped** and organic. There are no sharp corners in the design system. 

Every container, button, and icon background utilizes a high border-radius (minimum 16px, ranging up to full pill shapes for buttons). This reinforces the "bubble" metaphor and ensures the UI feels safe and approachable. Modals should use a "super-ellipse" (squircle) shape to appear softer than a standard rounded rectangle.

## Components

### Buttons
Primary action buttons use a "Glass-Candy" finish: a vibrant gradient base, a thick 4px bottom bevel, and a glossy top-down white overlay. The text inside buttons should have a slight drop shadow for maximum depth.

### Pop-up Modals
Modals don't just appear; they should "inflate" into view. They feature a thick 8px border in a dark neutral shade and a vibrant header area that breaks the top boundary of the modal container.

### Progress Bars
Designed to look like tubes being filled with liquid candy. The "fill" should have a subtle animated "bubble" texture moving from left to right.

### Chips & Badges
Small, pill-shaped markers used for score multipliers or currency counts. These use a high-contrast Electric Blue or Sunny Yellow background with a subtle "pulse" animation.

### Level Nodes
Circular elements with a "gem-like" gradient. Completed levels should glow with a Lime Green aura, while locked levels are desaturated and "frozen" with a translucent white overlay.
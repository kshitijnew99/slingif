<!--
MIT License
Copyright (c) 2026 Fudge
Copyright (c) 2026 VoltAgent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
-->

# Blush Studio Design System

## Overview

This system presents a design-subscription service with a visual personality that balances premium professionalism and approachable playfulness. The system operates on a warm-cool duality: expansive cream backgrounds create an inviting, editorial atmosphere for content sections, while deep navy panels deliver high-contrast impact for calls-to-action and comparative messaging. Bold, tightly-tracked Space Grotesk display typography dominates headlines at massive scale, giving the brand an assertive, confident voice. Instrument Sans provides the rational, readable counterpoint for body copy and functional labels. A single energetic pink accent punctuates the restrained palette, appearing exclusively in primary buttons, status indicators, and interactive chevrons. The overall impression is of a service that takes design seriously without taking itself too seriously—reinforced by friendly illustrated characters that appear in key conversion moments.

## Colors

| token | value | use |
|---|---|---|
| ink | #353148 | Primary text on light backgrounds, service card headings |
| ink-deep | #171523 | Darkest text, hero backgrounds, comparison panels |
| canvas | #F0ECE0 | Warm cream page background, primary surface |
| surface | #F5F5F5 | Card fills, elevated content areas, light panels |
| surface-warm | #CBC7C2 | Subtle borders, dividers, disabled states |
| accent | #EE4D87 | Primary buttons, active indicators, chevron icons, status marks |
| muted | #9B9B9B | Secondary body text, captions, footer links |
| light | #B8B5C6 | Tertiary text, placeholder content |
| white | #F5F5F5 | Text on dark backgrounds, button labels |
| black | #000000 | Deep backgrounds, maximum contrast regions |

The color system alternates between two dominant modes. Light mode fills the viewport with warm canvas and surfaces content on slightly lighter or white cards. Dark mode inverts this relationship, placing ink-deep behind white and accent typography. The accent pink is disciplined in its application—reserved for conversion actions and positive/negative status indicators (green checkmarks and pink X marks in the comparison table). No gradients or shadows appear in the interface; all depth comes from color blocking and generous whitespace.

## Typography

| token | family | size | weight | leading | tracking | use |
|---|---|---:|---:|---:|---:|---|
| hero-display | Space Grotesk | 7.5rem | 700 | 1 | -0.03em | Hero headlines, massive statements |
| section-display | Space Grotesk | 6.125rem | 700 | 1 | -0.02em | Service category titles, large section headers |
| heading-large | Space Grotesk | 2rem | 700 | 1.1 | normal | FAQ questions, subsection titles |
| heading-medium | Space Grotesk | 1.5rem | 600 | 1.1 | normal | Comparison row labels, medium emphasis |
| body | Instrument Sans | 1.125rem | 400 | 1.4 | normal | Primary body copy, descriptions |
| body-large | Instrument Sans | 1.5rem | 400 | 1.4 | normal | Hero descriptions, lead paragraphs |
| label | Space Grotesk | 1rem | 500 | 1.575 | 0.03125em | Button labels, navigation, tags |
| caption | Instrument Sans | 0.875rem | 400 | 1.8 | normal | Fine print, footer text, metadata |

Space Grotesk, selected for editorial clarity, supplies all display and label typography with weights from Book through Bold. Its distinctive character shapes—particularly the flowing 'J' and generous counters—give this system immediate brand recognition at large sizes. Instrument Sans, selected for editorial clarity, handles all functional reading text with clean, neutral forms. Droid Sans Bold appears in a single utility context at 32px. All mapped families are available via Google Fonts for web production.

## Layout

The layout follows a centered, contained model with generous horizontal margins. Content lives within a max-width container that creates breathing room on either side of the viewport. Sections stack vertically with substantial vertical rhythm, typically separated by 6.25rem or more. The grid is fundamentally single-column for editorial content, expanding to asymmetric multi-column arrangements for comparison tables and service showcases.

Horizontal page margins are set at 152.5px on desktop, creating an elegant frame that keeps content from touching viewport edges. Internal content uses 20px padding for text blocks. Card-based components receive 32px to 48px internal padding, with larger cards using 64px top padding and 80px bottom padding for visual weight.

The comparison table breaks the single-column convention with a structured grid: a fixed left column for feature labels, a highlighted center card for This system's offering, and three equal columns for competitor comparisons. This creates a natural reading flow that guides the eye to the emphasized solution.

Service cards stack vertically with consistent 1.25rem gaps between them, each card filling the content width. The massive display type within each card is left-aligned with generous internal padding, creating a gallery-like presentation where the typography itself becomes the visual content.

## Visual language

Illustration style is flat, friendly, and character-driven. Anthropomorphized objects—an envelope with eyes and a telephone with a face—appear at large scale flanking conversion areas. These characters use the brand's core colors: cream fills, ink outlines, and pink accents for mouths and details. The style is deliberately simple, almost sticker-like, with thick outlines and minimal shading.

Iconography is reduced to functional geometric marks: chevrons for accordion states, checkmarks and X marks for comparison tables. These use the accent pink and a complementary green for positive indicators, maintaining the two-color status system.

Photography does not appear in the visible interface; the visual system relies entirely on typography, illustration, and color blocking. This reinforces the brand's focus on design craft rather than stock imagery.

The absence of shadows, gradients, or glassmorphism effects gives the interface a flat, confident materiality. Depth is achieved through scale contrast, color temperature shifts between cream and navy, and the physical presence of rounded cards against open backgrounds.

## Components

### Primary action button

- **Anatomy**: Text label centered within a fully rounded pill container
- **Surface**: Solid accent pink background with white text
- **Typography**: Space Grotesk Medium at 1rem, letter-spaced for clarity
- **Shape**: 100px border radius creating a complete pill
- **Spacing**: 1rem vertical padding, 2.5rem horizontal padding
- **Composition**: Appears singly or paired with a secondary outline button

### Secondary action button

- **Anatomy**: Text label centered within a transparent pill with border
- **Surface**: Transparent background, 2px solid white border, white text
- **Typography**: Space Grotesk Medium at 1rem
- **Shape**: 100px border radius matching primary button
- **Spacing**: Identical padding to primary for visual pairing
- **Composition**: Positioned adjacent to primary button with 1.25rem gap

### Service card

- **Anatomy**: Full-width rounded rectangle containing large display text
- **Surface**: Light surface color on warm canvas background
- **Typography**: Space Grotesk Bold at 6.125rem, ink color, tight leading
- **Shape**: 1.25rem border radius
- **Spacing**: 3rem internal padding, generous vertical margins between cards
- **Composition**: Vertically stacked list, each card clickable to expand

### Comparison panel

- **Anatomy**: Dark rounded container with embedded feature card and comparison grid
- **Surface**: Ink-deep background with cream card highlight
- **Typography**: Section heading in Space Grotesk Bold at 6.125rem white; body in Instrument Sans at 1.125rem; feature labels in Space Grotesk Bold at 2rem
- **Shape**: 1.875rem outer radius for panel, 1.25rem for inner card
- **Spacing**: 3rem panel padding, structured grid with 48px column gaps
- **Composition**: Centered heading and description above asymmetric table; this system column emphasized with cream card treatment

### Comparison status indicator

- **Anatomy**: Plus Jakarta Sans badge containing checkmark or X mark
- **Surface**: Green for positive, accent pink for negative
- **Shape**: Perfect circle, approximately 1.5rem diameter
- **Composition**: Centered within table cells, aligned to feature rows

### FAQ accordion

- **Anatomy**: Question row with expandable answer area
- **Surface**: Transparent on canvas background
- **Typography**: Question in Space Grotesk Bold at 2rem ink; answer in Instrument Sans at 1.125rem muted
- **Shape**: No border radius on rows; full-width horizontal divider between items
- **Spacing**: 1.5rem vertical padding per row
- **Composition**: Chevron indicator right-aligned, rotates to indicate state; answer text appears below with top margin

### Navigation link

- **Anatomy**: Text label with optional background highlight
- **Surface**: Transparent or accent pink background for active/featured state
- **Typography**: Space Grotesk Bold at 1.125rem for primary nav; Space Grotesk Medium at 1rem for secondary
- **Shape**: 100px radius for highlighted pill states
- **Spacing**: 0.625rem vertical, 1.875rem horizontal padding

## Responsive behavior

The design is authored for desktop viewport widths with generous fixed margins. At narrower widths, the 152.5px horizontal margins should reduce proportionally, transitioning to 20px minimum padding on mobile. The massive display type scales down in stepped increments: hero-display reduces to 4rem on tablet and 2.5rem on mobile, maintaining legibility without reflowing awkwardly.

The comparison table requires the most significant adaptation. On viewports below 768px, the five-column grid should collapse to a stacked card presentation, with each competitor becoming a full-width comparison card and This system's features repeated for context.

Service cards maintain their full-width behavior across breakpoints, with internal padding reducing from 3rem to 1.5rem on mobile. The display typography within scales to 3rem on tablet and 2rem on mobile.

FAQ accordions remain structurally identical across breakpoints, with question text scaling down and chevron touch targets expanding to 44px minimum.

## Practical implementation guidance

### Preserve
- The warm cream versus deep navy section alternation; this temperature shift defines the brand rhythm
- Space Grotesk's massive scale and tight tracking in headlines; the type is the primary visual element
- The disciplined single-accent color system; pink appears only in interactive and status contexts
- Pill-shaped buttons with generous horizontal padding; the 100px radius is a brand signature
- Flat illustration style with thick outlines and minimal detail

### Avoid
- Adding drop shadows or gradients; the system achieves hierarchy through color and scale alone
- Using Space Grotesk for body text or long paragraphs; its character is too distinctive for extended reading
- Introducing additional accent colors; the pink-green status pairing is intentionally limited
- Stretching cards or buttons to full viewport width on desktop; the contained margins are essential to the premium feel
- Using photography in place of illustration; the handmade character art is a differentiator

### Recommended build order
1. Establish the color tokens and background alternation pattern
2. Implement Space Grotesk at display sizes with correct tracking and line height
3. Build the pill button system with primary and secondary variants
4. Create the service card component with massive internal typography
5. Construct the comparison table with status indicators and responsive collapse
6. Add FAQ accordion with chevron state management
7. Integrate flat illustrations in hero and conversion sections

### Accessibility
- Ensure the accent pink (#EE4D87) on white meets WCAG AA contrast for text; at 1rem it may need darkening for small labels
- The ink-deep background with white text provides excellent contrast; maintain this pairing for critical content
- Space Grotesk's display sizes should not be used below 1.5rem for body reading
- Chevron indicators in the FAQ need aria-expanded state and keyboard activation
- Comparison table status indicators require text alternatives or aria-labels for screen reader context

## Scope note

This guide covers the homepage and primary landing surfaces of this system, including the hero, services showcase, comparison table, and FAQ sections. Pricing pages, checkout flows, account dashboards, and mobile navigation patterns are not represented in the captured pages. Measurements are exact where captured and practical adaptation targets where rounded to the 2px relative unit.

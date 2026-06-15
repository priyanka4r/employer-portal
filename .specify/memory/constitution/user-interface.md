<!--
SYNC IMPACT REPORT
File updated: user-interface.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled) for the React + Vite + TS portal
Added/Removed sections: none (template structure preserved)
Templates requiring updates: ✅ reviewed, no changes needed
Impact: depends on core.md; this is the primary module for the portal (a UI app)
-->

# Constitution User Interface Standards

<!--
Section: user-interface
Priority: high
Applies to: this frontend (employer portal SPA)
Dependencies: [core]
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. UI Framework & Component Standards

| Component Area          | Requirement                        | Priority | Notes                         |
| ----------------------- | ---------------------------------- | -------- | ----------------------------- |
| **UI Framework**        | React                              | MUST     | React 18, Vite, TypeScript    |
| Framework Configuration | Vite + `@vitejs/plugin-react`; TS strict | MUST | Standard Vite setup           |
| Framework Best Practice | Function components + hooks; memoise only when measured | SHOULD | Performance & maintainability |
| **Component Library**   | None (hand-rolled primitives)      | MUST     | Keep the demo dependency-light |
| Component Standards     | Small, composable, presentational; data via props | MUST | Reusable & composable         |
| Component Documentation | Props typed via TS interfaces; usage clear from the page that composes them | MUST | Props, examples, variants     |
| Component Testing       | React Testing Library per component with logic | MUST | Unit & behaviour              |
| Component Optional      | Extract a shared design-token CSS file | COULD | Advanced patterns             |
| **State Management**    | React hooks (`useState`/`useEffect`); per-view fetch | MUST | No global store unless RFC    |
| State Architecture      | Page owns view state; data fetched through the API client | MUST | Clear data flow               |
| State Best Practice     | Model loading/empty/error/success explicitly | SHOULD | Predictability                |
| **Styling System**      | Plain CSS / CSS Modules            | MUST     | Co-located `.css` per component |
| Styling Standards       | Token-driven (CSS custom properties for colour/spacing) | MUST | Consistent implementation     |
| Styling Organization    | Component-scoped styles; shared tokens in one file | SHOULD | Maintainable structure        |

### UI Framework Prohibitions

- No class components / legacy lifecycle methods.
- No direct `fetch` in components — use the typed API client.
- No heavyweight UI/state libraries added without an RFC (keep the demo lean).

---

## 2. Design System & Consistency

| Design Element     | Standard                          | Enforcement | Validation       |
| ------------------ | --------------------------------- | ----------- | ---------------- |
| **Design Tokens**  | CSS custom properties for colour, spacing, radius | MUST | Code review |
| Color Palette      | Beyond Bank-aligned: a primary brand colour, neutral greys, semantic success/warning/error | MUST | Design review |
| Typography         | System font stack; a small modular scale (e.g. 12/14/16/20/24) | MUST | Design review |
| Spacing System     | 4px base scale (4/8/12/16/24/32) | MUST | Design review |
| **Layout System**  | Flexbox/Grid; container max-width with fluid content | MUST | Code review |
| Grid System        | CSS Grid for the dashboard cards; responsive columns | MUST | Design review |
| Breakpoints        | Mobile-first; see §6 | MUST | Manual checks |
| **Icons & Assets** | Inline SVG or none; no icon-font dependency | MUST | Design review |
| Asset Optimization | Vite handles bundling/minification | MUST | Build validation |
| **Brand Identity** | Beyond Bank salary-packaging context; professional, restrained | MUST | Design review |
| Logo Usage         | Text/title header acceptable for the demo | MUST | Design review |
| Brand Consistency  | Consistent tokens across views | SHOULD | Design review |

### Design System Example

```css
:root {
  --color-primary: #00529b;      /* Beyond Bank-style blue */
  --color-success: #2e7d32;
  --color-error: #c62828;
  --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --radius: 8px;
}
```

---

## 3. Accessibility Standards

| Accessibility Area     | Requirement                          | Priority | Validation         |
| ---------------------- | ------------------------------------ | -------- | ------------------ |
| **WCAG Compliance**    | Target WCAG 2.1 AA                   | MUST     | Manual + review    |
| Semantic HTML          | Use landmarks, headings, `table`/`form` correctly | MUST | Code review |
| ARIA Labels            | Label controls/icon buttons; use ARIA only where semantics fall short | MUST | Review |
| Keyboard Navigation    | All actions reachable and operable by keyboard | MUST | Manual testing |
| **Screen Reader**      | Meaningful labels; status messages announced (`aria-live`) | MUST | Manual testing |
| Focus Management       | Visible focus; focus moved to errors/dialogs | MUST | Manual testing |
| **Color Contrast**     | ≥ 4.5:1 for text; never colour-only signalling | MUST | Review |
| Text Alternatives      | `alt`/labels for any non-text content | MUST | Code review |
| **Form Accessibility** | `label` for every field; errors linked via `aria-describedby` | MUST | Manual |
| Error Handling         | Errors announced and shown next to the field | MUST | Manual testing |
| **Responsive Design**  | Usable down to 360px wide | MUST | Manual |
| Touch Target Size      | ≥ 44×44px interactive targets | MUST | Review |

### Accessibility Requirements

Forms have associated labels and inline, screen-reader-announced errors; data tables use real
table semantics; loading/empty/error states are announced via `aria-live` regions.

---

## 4. User Experience Standards

| UX Area                | Standard                             | Priority | Notes                   |
| ---------------------- | ------------------------------------ | -------- | ----------------------- |
| **Navigation**         | Simple top-level nav (Dashboard / Entitlements) | MUST | Consistent across app |
| Navigation Structure   | Flat; clear current-view indication | MUST | Clear hierarchy |
| **Loading States**     | Every async view shows a loading indicator | MUST | Feedback for all async |
| Loading Indicators     | Consistent spinner/skeleton text | MUST | Consistent styling |
| **Error Handling**     | User-friendly message + the API `error_code` context | MUST | No raw stack traces |
| Error Recovery         | Offer retry; for `503 FBT_ENGINE_UNAVAILABLE` say the cap authority is unavailable | MUST | Clear actions |
| **Forms**              | Submit disabled while pending; inline validation | MUST | Validation & feedback |
| Form Validation        | Validate required fields + amount > 0 before submit | MUST | Real-time/onsubmit feedback |
| Form Error Messages    | Specific, e.g. surface `422 FBT_CAP_EXCEEDED` detail (limit/used/remaining/shortfall) | MUST | Clear & helpful |
| **Feedback & Toasts**  | Confirm success (transaction approved / entitlement updated) | MUST | Success, warning, error |
| **Animations**         | Minimal, purposeful transitions only | SHOULD | Subtle |
| Animation Performance  | No jank on the render path | SHOULD | 60fps |
| **Empty States**       | "No transactions yet" guidance when lists are empty | SHOULD | Guide user action |
| **Micro-interactions** | Optional hover/focus affordances | COULD | Enhanced usability |

---

## 5. Performance Standards

| Performance Area        | Requirement                          | Priority | Measurement             |
| ----------------------- | ------------------------------------ | -------- | ----------------------- |
| **Initial Load**        | Fast first render for a small SPA    | MUST     | Vite production build   |
| Bundle Size             | Keep deps minimal; no large UI/state libs | MUST | Build output review |
| Code Splitting          | Acceptable as a single bundle for the demo; split if it grows | SHOULD | Route-based if needed |
| **Runtime Performance** | Smooth interactions; avoid needless refetch/re-render | MUST | Observed |
| Rendering Performance   | Avoid unnecessary re-renders | MUST | Review |
| Memory Management       | Clean up effects/listeners | SHOULD | Review |
| **Asset Optimization**  | Vite default minification | MUST | Build |
| Image Optimization      | Few/no images; inline SVG | MUST | Review |
| **Caching Strategy**    | Static-asset cache headers at the host | SHOULD | Deploy config |
| **Lazy Loading**        | Not required at demo scale | SHOULD | — |

### Performance Targets

| Metric | Target |
|---|---|
| Production build | Succeeds with no type/lint errors |
| Interaction feedback | Visible within ~100ms (loading state) |

---

## 6. Responsive Design Standards

| Responsive Area       | Requirement                          | Priority | Notes                    |
| --------------------- | ------------------------------------ | -------- | ------------------------ |
| **Breakpoints**       | Mobile-first; ~640px and ~1024px breakpoints | MUST | |
| Mobile (< 768px)      | Single-column, stacked cards | MUST | Primary experience |
| Tablet (768-1024px)   | Two-column where sensible | MUST | Adaptive layout |
| Desktop (> 1024px)    | Multi-column dashboard; max-width container | MUST | Full feature set |
| **Touch Support**     | ≥ 44×44px targets | MUST | |
| **Flexible Layouts**  | Fluid grids/containers; no fixed pixel widths for content | MUST | |
| **Responsive Images** | n/a (minimal imagery) | SHOULD | |
| **Typography Scale**  | Readable at all sizes | SHOULD | |
| **Orientation**       | Works in portrait & landscape | SHOULD | |

---

## 7. Internationalization (i18n) Standards

| i18n Area              | Requirement                           | Priority | Notes                   |
| ---------------------- | ------------------------------------- | -------- | ----------------------- |
| **i18n Library**       | None for the demo (en-AU only)        | COULD    | Add if multi-locale required |
| Translation Management | Hardcoded en-AU copy; keep strings centralisable | SHOULD | |
| **Language Support**   | English (Australia)                   | MUST     | Initial scope |
| Locale Detection       | n/a | COULD | |
| **Text Direction**     | LTR | SHOULD | |
| RTL Layout             | n/a | COULD | |
| **Date & Time**        | Format dates for en-AU; FBT year shown as `YYYY-YY` | MUST | Locale-aware |
| **Number & Currency**  | AUD currency formatting (e.g. `Intl.NumberFormat('en-AU', { style:'currency', currency:'AUD' })`) | MUST | Locale-aware |
| **Pluralization**      | Handle simple singular/plural in counts | SHOULD | |

---

## 8. Testing Standards

| Testing Area            | Requirement                        | Priority | Coverage Target      |
| ----------------------- | ---------------------------------- | -------- | -------------------- |
| **Unit Tests**          | Vitest for client + hooks + components | MUST | ≥ 70% (see testing.md) |
| Component Tests         | React Testing Library              | MUST     | Components with logic |
| **Integration Tests**   | Component + API client with stubbed `fetch` | MUST | Key flows: view, submit, edit |
| **E2E Tests**           | Out of scope for the demo (could add Playwright later) | COULD | Critical paths |
| E2E Coverage            | n/a | COULD | |
| **Visual Regression**   | Out of scope | COULD | |
| **Accessibility Tests** | Manual checks against §3; automated a11y optional | SHOULD | Pages |
| **Performance Tests**   | Out of scope | COULD | |
| **Cross-browser Tests** | Manual on an evergreen browser | SHOULD | Chrome/Firefox/Safari |

---

## 9. Documentation Standards

| Documentation Area | Requirement                       | Priority | Notes                    |
| ------------------ | --------------------------------- | -------- | ------------------------ |
| **Component Docs** | TS prop interfaces + README usage notes | MUST | Props, examples |
| Component Examples | Shown via the composing page | SHOULD | Variants |
| **Style Guide**    | Design tokens documented in the tokens CSS + README | SHOULD | Living docs |
| Style Guide Tool   | None (no Storybook for the demo) | COULD | |
| **UX Guidelines**  | This constitution section | SHOULD | Patterns |
| **Design Assets**  | The solution-architecture doc | SHOULD | |
| **Accessibility**  | §3 of this file | SHOULD | |

---

## 10. Browser & Device Support

| Support Area            | Requirement                  | Priority | Notes                    |
| ----------------------- | ---------------------------- | -------- | ------------------------ |
| **Browser Support**     | Modern evergreen browsers    | MUST     | ES2022 |
| Evergreen Browsers      | Latest Chrome, Firefox, Safari, Edge | MUST | |
| Legacy Browsers         | Not supported (no IE11)      | SHOULD   | |
| **Device Support**      | Desktop, tablet, mobile      | MUST     | Responsive |
| Mobile Devices          | iOS Safari, Android Chrome   | MUST     | |
| **Progressive Web App** | Out of scope                 | COULD    | |
| PWA Features            | n/a                          | COULD    | |

---

## 11. Security Standards

| Security Area           | Requirement                        | Priority | Validation        |
| ----------------------- | ---------------------------------- | -------- | ----------------- |
| **XSS Prevention**      | Rely on React escaping; no `dangerouslySetInnerHTML` with API data | MUST | Code review |
| Content Security Policy | Configure CSP at the static host on deploy | SHOULD | Security headers |
| **Authentication UI**   | Bearer token from config; surface `401` clearly | MUST | Review |
| Password Fields         | n/a (no password entry in-app) | COULD | |
| **Data Sanitization**   | Treat all API data as display-only text | MUST | Before rendering |
| **HTTPS**               | All API calls over HTTPS in non-local environments | MUST | Production |
| **Dependency Security** | `npm audit` in CI | MUST | Regular audits |

See also `security.md` (the cross-cutting security module).

---

## 12. Enforcement and Validation

See core.md for enforcement standards. UI-specific tooling:

| Tool Type          | Tool Name                  | Purpose                    |
| ------------------ | -------------------------- | -------------------------- |
| **Linting**        | ESLint (typescript-eslint, react-hooks) | Code quality & consistency |
| **Type Checking**  | `tsc -b` (TypeScript strict) | Type safety              |
| **A11y Testing**   | Manual review (optional automated a11y) | Accessibility compliance |
| **Visual Testing** | n/a (demo)                 | —                          |
| **Performance**    | Vite build output review   | Bundle/perf sanity         |
| **Bundle Size**    | Vite build report          | Bundle size monitoring     |
| **Security Audit** | `npm audit`                | Dependency vulnerabilities |

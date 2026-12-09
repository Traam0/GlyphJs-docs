// The docs site: four pages. Guide, Reference and Why are long pages made of
// sections (docs/src/sections/<slug>.html), grouped in the sidebar.
// `npm run docs` writes docs/<page>.html.
// Site-wide SEO settings. Set `url` to where the docs are published (with a
// trailing slash) to emit canonical links, og:url, absolute social images and
// sitemap.xml. Left empty, those are skipped rather than pointing somewhere wrong.
export const SITE = {
  name: 'GlyphJs',
  url: 'https://glyphjs.vercel.app/',
  tagline: 'Behavior for server-rendered HTML',
  image: 'social.png', // 1200×630 link preview, drawn from src/social.html by `npm run social`
  imageAlt: 'GlyphJs: behavior for server-rendered HTML. Zero dependencies, no build step, pure functions.',
  version: '0.2.0',
  // Older versions, newest first. Each is a frozen copy of the site under v/<version>/, made by scripts/archive.js.
  archives: ['0.1.0'],
  themeColor: '#36304d', // the default Twilight palette; browser chrome before any choice
};

export const PAGES = [
  {
    slug: 'index', home: true, nav: 'Home', title: 'GlyphJs',
    seoTitle: 'GlyphJs: behavior for server-rendered HTML',
    description: 'GlyphJs adds behavior to server-rendered HTML with events and pure functions. Zero dependencies, no build step, strict-CSP safe.',
  },
  {
    slug: 'guide', nav: 'Guide', title: 'Guide',
    seoTitle: 'GlyphJs Guide: components, events, tasks and stores',
    description: 'Learn GlyphJs step by step: components that adopt server-rendered HTML, pure reducers and views, side effects in tasks, stores, middleware and testing.',
    lead: 'Everything GlyphJs does, in reading order: from a first component to stores, middleware and testing.',
    groups: [
      { title: 'Getting started', sections: [
        { slug: 'quick-start', title: 'Quick start', words: 'install setup begin', lead: 'Three files: the HTML you already have, one line to start GlyphJs, and a small module.' },
        { slug: 'model', title: 'The model', words: 'architecture flow concept diagram', lead: 'Every interaction travels the same one-way path, and only one stage may touch the outside world.' },
      ] },
      { title: 'Core', sections: [
        { slug: 'components', title: 'Components', words: 'module data-c scope refs props init', lead: 'A component is a module named after its data-c value. It reads the page; it never builds it.' },
        { slug: 'initial-data', title: 'Initial data', words: 'init load json props markup server data', lead: 'Where a component’s first state comes from: the markup, props, embedded JSON, or a request.' },
        { slug: 'events', title: 'Events & reducers', words: 'on reducer keys snapshot prevent click input', lead: 'Events are the only input. Reducers turn the current state and an event into the next state.' },
        { slug: 'state', title: 'State', words: 'immutable frozen proxy helpers mutation', lead: 'Plain objects, never changed in place. Every write attempt fails loudly, naming the component and path.' },
        { slug: 'views', title: 'Views', words: 'patch render tracking dependencies', lead: 'A view describes what one element should show. GlyphJs knows what each view reads and re-runs only those that need it.' },
        { slug: 'lists', title: 'Lists', words: 'list keyed template data-key adoption', lead: 'Keyed reconciliation that adopts the markup the server sent and moves items instead of rebuilding them.' },
      ] },
      { title: 'Working together', sections: [
        { slug: 'messages', title: 'Messages', words: 'emit send dispatch child parent', lead: 'Components never call each other. They emit, send and dispatch.' },
        { slug: 'tasks', title: 'Tasks', words: 'io fetch async side effects modes latest drop queue parallel debounce throttle', lead: 'The only place for side effects, with concurrency modes and cancellation built in.' },
        { slug: 'requests', title: 'Requests', words: 'fetch http post api debounce throttle retry timeout abort optimistic', lead: 'Loading and sending data from tasks: states, errors, cancellation, debouncing and retries.' },
        { slug: 'stores', title: 'Stores', words: 'shared global cart uses', lead: 'State shared by many components, with the same reducers and no DOM.' },
      ] },
      { title: 'Going further', sections: [
        { slug: 'middleware', title: 'Middleware', words: 'validate guard reject approve adjust history undo allow derive log slice when only except keys', lead: 'Pure hooks between the reducer and the commit: approve, reject or adjust every update.' },
        { slug: 'middleware-library', title: 'Built-in middleware', words: 'validate derive reject allow history undo redo log slice when only except state machine', lead: 'Ten ready-made middleware, each with an example and when to use it.' },
        { slug: 'persistence', title: 'Persistence', words: 'localstorage cookie indexeddb idb save restore', lead: 'Save and restore state with localStorage, cookies or IndexedDB, as a middleware.' },
        { slug: 'loading', title: 'Loading', words: 'data-load lazy visible idle eager interaction replay mutationobserver', lead: 'Modules load when they are needed, and nothing a user does in the meantime is lost.' },
        { slug: 'lifecycle', title: 'Lifecycle', words: 'mount unmount remount phases cleanup errors', lead: 'From discovery to unmount: what happens to a component, and what you can hook into.' },
      ] },
      { title: 'In practice', sections: [
        { slug: 'forms', title: 'Forms', words: 'validation submit errors server', lead: 'Validation as middleware, submission as a task, and a form that still posts without JavaScript.' },
        { slug: 'recipes', title: 'Recipes', words: 'debounce search optimistic polling disclosure tabs', lead: 'Small, complete patterns for things most pages need.' },
        { slug: 'accessibility', title: 'Accessibility', words: 'aria focus live region keyboard a11y', lead: 'Server HTML gives you semantics for free. Keep them, and keep them in step with state.' },
        { slug: 'security', title: 'Security & CSP', words: 'csp eval innerhtml xss', lead: 'Nothing in GlyphJs evaluates strings or parses markup, so it runs under a strict Content Security Policy.' },
        { slug: 'performance', title: 'Performance', words: 'lazy freeze tracking cost fast', lead: 'Most pages load less JavaScript and do less work per interaction. Here is where the cost goes.' },
        { slug: 'testing', title: 'Testing', words: 'node test unit fake io', lead: 'Most of a component is plain functions. Testing it is calling them.' },
      ] },
    ],
  },
  {
    slug: 'examples', nav: 'Examples', title: 'Examples',
    seoTitle: 'GlyphJs Examples: forms, middleware and requests',
    description: 'Live GlyphJs examples with full source: forms with and without validation, middleware, debounced search, loading states, optimistic updates and stores.',
    lead: 'Live, complete components, from a one-line toggle to events, forms, requests and whole pages made of cooperating parts. The code shown is the code running on this page.',
    groups: [
      { title: 'Basics', sections: [
        { slug: 'ex-disclosure', title: 'Disclosure', words: 'toggle show hide aria beginner', lead: 'One boolean, one event, two views.' },
        { slug: 'ex-chars', title: 'Derived values', words: 'textarea character count props meter', lead: 'Store the minimum; compute the rest in views.' },
        { slug: 'ex-filter', title: 'Initial data & filtering', words: 'json init list filter sort adopt', lead: 'Data embedded by the server, a keyed list that adopts the rendered items, filtering and sorting.' },
      ] },
      { title: 'Events', sections: [
        { slug: 'ex-keys', title: 'Event keys & snapshot', words: 'events keys click input keydown change submit snapshot prevent target', lead: 'Every kind of key, and the snapshot field each one gives you.' },
        { slug: 'ex-delegate', title: 'Delegation with itemKey', words: 'itemkey delegation list todo template form checkbox remove', lead: 'One handler per kind of event, however many items there are.' },
      ] },
      { title: 'Forms', sections: [
        { slug: 'ex-feedback', title: 'Form without validation', words: 'submit optional radio post drop form snapshot', lead: 'Send the fields; no double submits.' },
        { slug: 'ex-signup', title: 'Validation on submit', words: 'validate submit errors rules', lead: 'Check everything when the form is sent.' },
        { slug: 'ex-register', title: 'Validation as you type', words: 'live validate middleware errors name email password', lead: 'Errors derived by middleware on every keystroke.' },
      ] },
      { title: 'Middleware', sections: [
        { slug: 'ex-clamp', title: 'Adjust: clamp a value', words: 'middleware adjust clamp quantity stepper snap', lead: 'Naive reducers, one rule that keeps the value in range.' },
        { slug: 'ex-flow', title: 'Reject: allowed transitions', words: 'middleware reject guard state machine order status', lead: 'Refuse illegal jumps and say why.' },
        { slug: 'ex-undo', title: 'History: undo & redo', words: 'middleware undo redo history tags template', lead: 'A whole feature reducers know nothing about.' },
        { slug: 'ex-draft', title: 'Persist: survive a reload', words: 'middleware persist localstorage restore draft', lead: 'An impure adapter that saves and restores, validated.' },
      ] },
      { title: 'Requests', sections: [
        { slug: 'ex-search', title: 'Debounced search', words: 'debounce latest abort fetch search', lead: 'One request per pause in typing; stale requests aborted.' },
        { slug: 'ex-loader', title: 'Loading after mount', words: 'fetch mount loading error retry skeleton', lead: 'Loading, error and retry states for data that isn’t in the page.' },
        { slug: 'ex-like', title: 'Optimistic updates', words: 'optimistic rollback queue like', lead: 'Update at once, save in order, roll back on failure.' },
      ] },
      { title: 'Lifecycle', sections: [
        { slug: 'ex-lifecycle', title: 'Mount & unmount', words: 'lifecycle remove add abort timer', lead: 'Remove a component and its tasks stop; add it back and it picks up from the markup.' },
      ] },
      { title: 'Composition', sections: [
        { slug: 'ex-tally', title: 'Parent and children', words: 'emit send child parent reusable stepper reset compose', lead: 'A reusable child reports up with emit; the parent resets each one with send.' },
        { slug: 'ex-sync', title: 'Siblings through a store', words: 'store siblings filters dispatch uses compose shared', lead: 'Two components with no common parent, kept in step by a store.' },
        { slug: 'ex-cart', title: 'A small shop', words: 'store cart emit send dispatch compose persist badge summary', lead: 'Cards, steppers, a store, a badge and a summary, talking only in events.' },
      ] },
    ],
  },
  {
    slug: 'reference', nav: 'Reference', title: 'Reference',
    seoTitle: 'GlyphJs API Reference: modules, patches and events',
    description: 'The complete GlyphJs API: start(), the module contract, helpers, persist(), attributes, event keys, the patch vocabulary, the io object and error messages.',
    lead: 'Every export, attribute, key and message, on one page. Press / to filter.',
    groups: [
      { title: 'API', sections: [
        { slug: 'api-start', title: 'start()', words: 'options stats stop', lead: 'Finds scopes, watches the page and returns a handle.' },
        { slug: 'api-module', title: 'Module contract', words: 'contract exports', lead: 'Every export a component or store module may have.' },
        { slug: 'api-helpers', title: 'Helpers', words: 'set update merge push remove toggle get', lead: 'Path-based immutable updates that keep references when nothing changes.' },
        { slug: 'api-persist', title: 'persist()', words: 'local cookie idb backend', lead: 'The persistence middleware and its three backends.' },
        { slug: 'api-middleware', title: 'Middleware library', words: 'validate reject log slice history undo redo allow derive when only except', lead: 'The built-in middleware and every option.' },
      ] },
      { title: 'Markup', sections: [
        { slug: 'attributes', title: 'Attributes', words: 'data-c data-ref data-load data-key data-template props', lead: 'The five attributes GlyphJs reads, and how props are passed.' },
        { slug: 'event-keys', title: 'Event keys', words: 'keys syntax ref store child mount', lead: 'How the keys of on and tasks select events.' },
      ] },
      { title: 'Values', sections: [
        { slug: 'api-snapshot', title: 'Event snapshot', words: 'event fields value checked itemkey form', lead: 'The frozen object reducers and tasks receive instead of the DOM event.' },
        { slug: 'api-patch', title: 'Patch vocabulary', words: 'text hidden disabled value checked attrs aria class style', lead: 'Everything a view can ask an element to show.' },
        { slug: 'api-io', title: 'io', words: 'fetch storage clipboard timer signal', lead: 'The object tasks use for everything outside the component.' },
      ] },
      { title: 'Behavior', sections: [
        { slug: 'operations', title: 'Order of operations', words: 'lifecycle mount dispatch render unmount order', lead: 'Exactly what happens, and in which order, from discovery to unmount.' },
        { slug: 'errors', title: 'Errors', words: 'glyph messages debugging', lead: 'What GlyphJs tells you when something is wrong, and what to do about it.' },
        { slug: 'changelog', title: 'Changelog', words: 'versions releases history changes upgrade 0.1 0.2', lead: 'What changed in each release, and the docs for every version.' },
        { slug: 'status', title: 'Project status', words: 'roadmap prototype size limits scope version', lead: 'What works, what does not exist yet, and how big it is.' },
      ] },
    ],
  },
  {
    slug: 'why', seoTitle: 'Why GlyphJs? Compared with htmx, Alpine and Stimulus',
    description: 'What GlyphJs does differently from other tools for server-rendered HTML, how it compares, and when another tool is the better choice.',
    nav: 'Why GlyphJs', navShort: 'Why', title: 'Why GlyphJs',
    lead: 'There are good tools for adding behavior to HTML. This is what GlyphJs does differently, and when another tool is the better choice.',
    groups: [
      { title: 'Why', sections: [
        { slug: 'why-idea', title: 'The idea', words: 'philosophy principles', lead: 'Keep the server in charge of markup, and make the client part small, pure and predictable.' },
        { slug: 'why-compare', title: 'Compared with others', words: 'htmx alpine stimulus react vue svelte lit web components', lead: 'How GlyphJs relates to the tools you might already use.' },
        { slug: 'why-fit', title: 'When it fits', words: 'use cases good fit', lead: 'The kinds of pages GlyphJs is made for.' },
        { slug: 'why-not', title: 'When it does not', words: 'limits not fit', lead: 'Honest limits, so you can pick the right tool.' },
      ] },
    ],
  },
];

/** Every section, with the page it lives on. */
export const SECTIONS = PAGES.flatMap(p => (p.groups ?? []).flatMap(g => g.sections.map(s => ({ ...s, page: p.slug, group: g.title }))));

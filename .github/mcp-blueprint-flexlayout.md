# MCP Context: Blueprint + FlexLayout

This document is a local MCP-ready context pack for IGRA UI work.

## Scope

- Runtime package: core
- React entrypoint: core/src/runtime/ui/react/main.tsx
- Starter shell: core/src/runtime/ui/react/App.tsx
- Styles: core/src/runtime/ui/react/index.css

## Installed Packages

- @blueprintjs/core
- @blueprintjs/icons
- flexlayout-react

## Required CSS Imports

These are already configured in core/src/runtime/ui/react/main.tsx:

```ts
import '@blueprintjs/core/lib/css/blueprint.css';
import 'flexlayout-react/style/light.css';
```

## Blueprint Quick Notes

- Docs: https://blueprintjs.com/docs/
- NPM: https://www.npmjs.com/package/@blueprintjs/core
- Use core components such as Button, Navbar, Dialog, Card, InputGroup.
- Include @blueprintjs/icons when using icon names.

Example:

```tsx
import { Button, Navbar, NavbarGroup, NavbarHeading } from '@blueprintjs/core';

<Navbar>
  <NavbarGroup>
    <NavbarHeading>IGRA UI</NavbarHeading>
    <Button icon="play" text="Run" minimal />
  </NavbarGroup>
</Navbar>
```

## FlexLayout Quick Notes

- Docs/README: https://github.com/caplin/FlexLayout
- API docs: https://caplin.github.io/FlexLayout/demos/v0.9/typedoc/index.html
- NPM: https://www.npmjs.com/package/flexlayout-react

Core idea:

1. Create a model from JSON.
2. Render Layout with model and factory.
3. Return panel components from the factory based on tab component key.

Example:

```tsx
import { Layout, Model, TabNode } from 'flexlayout-react';

const model = Model.fromJson({
  global: {},
  borders: [],
  layout: {
    type: 'row',
    weight: 100,
    children: [
      {
        type: 'tabset',
        weight: 70,
        children: [{ type: 'tab', name: 'Canvas', component: 'canvas' }],
      },
      {
        type: 'tabset',
        weight: 30,
        children: [{ type: 'tab', name: 'Inspector', component: 'inspector' }],
      },
    ],
  },
});

const factory = (node: TabNode) => {
  const component = node.getComponent();
  if (component === 'canvas') return <div>Canvas</div>;
  if (component === 'inspector') return <div>Inspector</div>;
  return <div>Unknown</div>;
};

<Layout model={model} factory={factory} />;
```

Container requirement:

- The Layout container must have non-zero size and relative/absolute positioning.

## Theming Guidance

- Blueprint dark mode via class bp5-dark on top-level container.
- FlexLayout theme class on layout container, for example flexlayout__theme_light.
- If dynamic FlexLayout theme switching is needed, use combined.css and toggle container class.

## Migration Notes From Shadcn

- Replace Tailwind utility-first component wiring with explicit Blueprint components.
- Replace Radix menubar patterns with Blueprint Navbar/Menu based patterns as needed.
- Use FlexLayout model JSON as source of truth for docking panels instead of custom tab state.

## Known Build Note

The current core build may fail before UI compile with TS5101 (baseUrl deprecation) in core/tsconfig.json.
This is separate from Blueprint/FlexLayout setup.

// inventory.js — Miko's satchel: exactly two objects, as the night
// requires. The mini lantern reads what fog hides (use it at the
// graveyard window); the brass stamp seals a letter whose name has
// come back (use it on the letter in hand). Selecting is a click;
// using is the next click, on the thing itself.

export const ITEMS = [
  {
    id: 'lantern',
    name: 'MINI LANTERN',
    verb: 'Read with the lantern',
    icon: '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M20 3 L24 9 H16 Z" fill="#b97b2e"/><rect x="14" y="9" width="12" height="17" rx="5" fill="#f4a949" opacity="0.9"/><rect x="12" y="26" width="16" height="4" rx="2" fill="#b97b2e"/><path d="M20 13 C22 17 22 20 20 23 C18 20 18 17 20 13Z" fill="#fff3c4"/></svg>',
  },
  {
    id: 'stamp',
    name: 'BRASS STAMP',
    verb: 'Stamp the letter',
    icon: '<svg viewBox="0 0 40 40" width="30" height="30"><circle cx="20" cy="11" r="6" fill="#b97b2e"/><rect x="17" y="15" width="6" height="9" fill="#8a5a1e"/><rect x="9" y="24" width="22" height="7" rx="2" fill="#c9503f"/><rect x="9" y="29" width="22" height="3" rx="1" fill="#7a2d20"/></svg>',
  },
];

export function itemById(id) {
  return ITEMS.find((item) => item.id === id) || null;
}

// Build the strip once; after that, only the selection ring changes.
export function createInventory(onSelect) {
  const strip = document.getElementById('inv-slots');
  strip.innerHTML = '';
  const slots = {};
  for (const item of ITEMS) {
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.id = `slot-${item.id}`;
    slot.innerHTML = `<span class="slot-icon">${item.icon}</span><span class="slot-name">${item.name}</span>`;
    slot.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onSelect(item.id);
    });
    strip.appendChild(slot);
    slots[item.id] = slot;
  }
  return {
    render(state) {
      for (const item of ITEMS) {
        slots[item.id].classList.toggle('selected', state.selectedItem === item.id);
      }
    },
  };
}

/* Hand-drawn gold line icons for the doors (64x64 grid) */
window.ICONS = {
  star: `<path d="M32 6l7.6 16.2 17.6 2.2-13 12.1 3.4 17.5L32 45.4 16.4 54l3.4-17.5-13-12.1 17.6-2.2z"/><path class="accent" d="M32 16l4 9 9.6 1.2-7 6.6 1.8 9.5L32 37.6l-8.4 4.7 1.8-9.5-7-6.6L28 25z" stroke-width="1.2"/>`,
  ornament: `<circle cx="32" cy="38" r="17"/><rect x="26" y="15" width="12" height="7" rx="1.5"/><path d="M32 15c0-4 4-5 4-9"/><path class="accent" d="M15.6 33.5c10 4 22.8 4 32.8 0M15.6 42.5c10 4 22.8 4 32.8 0"/><path class="accentfill" d="M24 38l2-2.4 2 2.4-2 2.4zM32 38l2-2.4 2 2.4-2 2.4zM40 38l2-2.4 2 2.4-2 2.4z"/>`,
  bell: `<path d="M32 12c-9 0-14 7-14 16v9l-5 8h38l-5-8v-9c0-9-5-16-14-16z"/><circle cx="32" cy="50" r="4"/><path class="accent" d="M32 12c-3-6-11-8-12-3s7 4 12 3zm0 0c3-6 11-8 12-3s-7 4-12 3z"/><path class="accent" d="M21 38h22"/>`,
  tree: `<path d="M32 15 21 29h6L17 41h8L13 54h38L39 41h8L37 29h6z"/><path d="M28 54v5h8v-5"/><path class="accentfill" d="M32 3l1.8 3.8 4.2.5-3.1 2.9.8 4.1L32 12.3l-3.7 2 .8-4.1L26 7.3l4.2-.5z"/><circle class="accentfill" cx="27" cy="36" r="1.8"/><circle class="accentfill" cx="38" cy="46" r="1.8"/><circle class="accentfill" cx="34" cy="25" r="1.8"/><circle class="accentfill" cx="24" cy="48" r="1.8"/>`,
  snowflake: `<g><path d="M32 7v50M26 10l6 6 6-6M26 54l6-6 6 6M28 21l4 4 4-4M28 43l4-4 4 4"/></g><g transform="rotate(60 32 32)"><path d="M32 7v50M26 10l6 6 6-6M26 54l6-6 6 6M28 21l4 4 4-4M28 43l4-4 4 4"/></g><g transform="rotate(120 32 32)"><path d="M32 7v50M26 10l6 6 6-6M26 54l6-6 6 6M28 21l4 4 4-4M28 43l4-4 4 4"/></g><circle class="accentfill" cx="32" cy="32" r="3"/>`,
  gift: `<rect x="12" y="28" width="40" height="26" rx="2"/><rect x="9" y="20" width="46" height="9" rx="2"/><path class="accent" d="M32 20v34"/><path class="accent" d="M32 20c-4-8-14-12-15-5s9 5 15 5zm0 0c4-8 14-12 15-5s-9 5-15 5z"/>`,
  candy: `<path d="M38 58V22a9 9 0 0 0-18 0" stroke-width="7"/><path class="accent" d="M38 58V22a9 9 0 0 0-18 0" stroke-width="7" stroke-dasharray="4 5" stroke-linecap="butt"/>`,
  stocking: `<path d="M24 16v19c0 3-5 5-7 9-3 6 3 11 9 8l9-5c5-3 8-6 8-12V16"/><rect x="21" y="8" width="25" height="9" rx="3"/><path class="accent" d="M24 35c4 1 9 4 11 9"/><circle class="accentfill" cx="29" cy="12.5" r="1.5"/><circle class="accentfill" cx="37" cy="12.5" r="1.5"/>`,
  wreath: `<circle cx="32" cy="29" r="17" stroke-width="7" stroke-dasharray="5 3"/><circle class="accentfill" cx="20" cy="20" r="2"/><circle class="accentfill" cx="45" cy="22" r="2"/><circle class="accentfill" cx="44" cy="38" r="2"/><path class="accent" d="M32 46c-5-3-10 1-8 4s6 0 8-4zm0 0c5-3 10 1 8 4s-6 0-8-4zM32 46l-4 12M32 46l4 12"/>`,
  candle: `<rect x="24" y="28" width="16" height="27" rx="2"/><path d="M32 28v-4"/><path class="accentfill" d="M32 7c5 6 6 10 2 14-1 1-3 1-4 0-4-4-3-8 2-14z"/><path d="M17 55h30"/><path class="accent" d="M28 32v9M36 32v5"/>`,
  ginger: `<circle cx="32" cy="15" r="8"/><path d="M26 24c-6 0-12 2-12 6s5 4 10 3l-4 17c-1 4 4 6 6 2l6-10 6 10c2 4 7 2 6-2l-4-17c5 1 10 1 10-3s-6-6-12-6z"/><circle class="accentfill" cx="29" cy="13.5" r="1.4"/><circle class="accentfill" cx="35" cy="13.5" r="1.4"/><path class="accent" d="M29 18c2 1.6 4 1.6 6 0"/><circle class="accentfill" cx="32" cy="31" r="1.7"/><circle class="accentfill" cx="32" cy="37" r="1.7"/><path class="accent" d="M17 29l3 2M47 29l-3 2"/>`,
  mitten: `<path d="M22 48V25c0-9 4-15 12-15s12 6 12 14v24z"/><path d="M22 32c-6-4-11 0-9 5l9 7"/><rect x="20" y="48" width="28" height="9" rx="2"/><path class="accent" d="M28 22l3 3 3-3 3 3 3-3M28 30l3 3 3-3 3 3 3-3"/>`,
  moon: `<path d="M38 9a23 23 0 1 0 17 35A19 19 0 0 1 38 9z"/><path class="accentfill" d="M50 12l1.3 2.8 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z"/><circle class="accentfill" cx="44" cy="28" r="1.2"/><circle class="accentfill" cx="54" cy="26" r="1"/>`,
  holly: `<path d="M32 34c-4-8-12-12-22-10 2 3 0 5 3 7-2 2 1 5 0 7 7 2 14 0 19-4z"/><path d="M32 34c4-8 12-12 22-10-2 3 0 5-3 7 2 2-1 5 0 7-7 2-14 0-19-4z"/><circle class="accentfill" cx="27.5" cy="39" r="4"/><circle class="accentfill" cx="36.5" cy="39" r="4"/><circle class="accentfill" cx="32" cy="45" r="4"/>`,
  globe: `<circle cx="32" cy="28" r="18"/><path d="M19 45h26l4 11H15z"/><path class="accent" d="M32 17l-6 10h3l-5 8h16l-5-8h3z"/><circle class="accentfill" cx="23" cy="20" r="1"/><circle class="accentfill" cx="41" cy="19" r="1.2"/><circle class="accentfill" cx="43" cy="31" r="1"/><circle class="accentfill" cx="21" cy="33" r="1.2"/>`,
  heart: `<path d="M32 54S10 40 10 24c0-7 5-12 11-12 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 5 11 12 0 16-22 30-22 30z"/><path class="accent" d="M32 44s-12-8-12-17c0-4 3-6 6-6 3 0 5 2 6 4 1-2 3-4 6-4 3 0 6 2 6 6 0 9-12 17-12 17z" stroke-width="1.3"/>`,
};

window.svgIcon = (name) =>
  `<svg class="icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONS[name] || window.ICONS.star}</svg>`;

window.DAY_ICONS = {
  1: "star", 2: "ornament", 3: "candle", 4: "mitten", 5: "bell", 6: "tree", 7: "snowflake", 8: "ginger",
  9: "gift", 10: "holly", 11: "candy", 12: "wreath", 13: "moon", 14: "stocking", 15: "globe", 16: "ornament",
  17: "bell", 18: "candy", 19: "snowflake", 20: "heart", 21: "gift", 22: "holly", 23: "tree", 24: "star",
};

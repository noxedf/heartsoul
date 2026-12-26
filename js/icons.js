/* Heartsoul — biblioteca de ícones (SVG inline, sem dependências).
   Uso: HSIcons.chapter(id) · HSIcons.race(id) · HSIcons.entry(nome, descrição) · HSIcons.heading(texto) · HSIcons.cat(título)
   Cada ícone é um glifo + um "tom" (cor temática definida em css/icons.css como .tn-<tom>). */
(function(){
'use strict';

/* ---------- Glifos (viewBox 24x24, traço) ---------- */
var G = {
sword:'<path d="M19.5 4.5h-5l-8 8 4.5 4.5 8-8z"/><path d="M5.5 14.5l4 4M6.5 17.5 4 20"/>',
swords:'<path d="M5 5l9 9M19 5l-9 9"/><path d="M12.5 15.5l-3 3M11.5 12.5 14 15M9 15l-4 4M15 15l4 4"/>',
shield:'<path d="M12 3l7 3v5.5c0 4.2-3 7.7-7 9.5-4-1.8-7-5.3-7-9.5V6z"/><path d="M12 7v10"/>',
bolt:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.2 1.4.8 2.2 1.6 2.6C10 8 10.6 5.4 12 3z"/>',
drop:'<path d="M12 3.5C9 8 6.5 10.8 6.5 14.2a5.5 5.5 0 0 0 11 0C17.5 10.8 15 8 12 3.5z"/>',
wave:'<path d="M2.5 8c2 0 2.5-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2M2.5 13c2 0 2.5-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2M2.5 18c2 0 2.5-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2"/>',
wind:'<path d="M3 9h10a2.5 2.5 0 1 0-2.5-2.5M3 13h14a2.5 2.5 0 1 1-2.5 2.5M3 17h7"/>',
mountain:'<path d="M2.5 19 9 7l4 7 2-3 6.5 8z"/><path d="M7.5 10 9 7l1.8 3.2"/>',
snow:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
moon:'<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
eyeslash:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20 20 4"/>',
ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-2 4-3 5.5S13 18 11 18.5a3 3 0 0 1-3-3"/><path d="M11 9a1.8 1.8 0 0 1 3.2-1"/>',
brain:'<path d="M9 5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.2A3.2 3.2 0 0 0 8 18a3 3 0 0 0 4 1V5.5A2.5 2.5 0 0 0 9 5z"/><path d="M15 5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.2A3.2 3.2 0 0 1 16 18a3 3 0 0 1-4 1"/><path d="M9 10h1.5M14.5 13H16"/>',
heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
skull:'<path d="M12 3.5c-4.4 0-7 2.9-7 6.5 0 2.3 1 3.9 2.5 5V19h9v-4c1.5-1.1 2.5-2.7 2.5-5 0-3.6-2.6-6.5-7-6.5z"/><circle cx="9.2" cy="10.5" r="1.4"/><circle cx="14.8" cy="10.5" r="1.4"/><path d="M10.5 19v-2.5M13.5 19v-2.5"/>',
fang:'<path d="M4 8c2.5 1.6 5 2.4 8 2.4S17.5 9.6 20 8"/><path d="M7 9.5 8.5 16 10 10.2M17 9.5 15.5 16 14 10.2"/><path d="M12 14c1 1.3 1.5 2.2 1.5 3a1.5 1.5 0 0 1-3 0c0-.8.5-1.7 1.5-3z"/>',
paw:'<path d="M12 13c-3 0-5 2.2-5 4.2 0 1.6 1.4 2.3 2.8 2 .8-.2 1.4-.5 2.2-.5s1.4.3 2.2.5c1.4.3 2.8-.4 2.8-2 0-2-2-4.2-5-4.2z"/><circle cx="6" cy="10" r="1.6"/><circle cx="9.5" cy="6.5" r="1.6"/><circle cx="14.5" cy="6.5" r="1.6"/><circle cx="18" cy="10" r="1.6"/>',
wing:'<path d="M3 17c1-6 5-11 11-12-2 2-2.5 4-2 6 2-1 4-1 6 0-2 1-3 2.5-3 4.5 1.5-.5 3-.3 4 .5-3 2.5-9 3-16 1z"/>',
leaf:'<path d="M5 19C4 10 9 4.5 20 4c0 10-5 15.5-13 15"/><path d="M5 19 14 10"/>',
tree:'<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21M12 17l-3-2.5M12 15.5l3-2"/>',
gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="3.1 2.4" stroke-width="3"/>',
coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5v5"/>',
book:'<path d="M4 5.5A2 2 0 0 1 6 4h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 5.5V21"/><path d="M9 8.5h6"/>',
scroll:'<path d="M6 4h12v13a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3z"/><path d="M6 4a2 2 0 0 0-2 2v1h2M9 8.5h6M9 12h6"/>',
star:'<path d="M12 3c.8 4.5 2.5 6.2 7 7-4.5.8-6.2 2.5-7 7-.8-4.5-2.5-6.2-7-7 4.5-.8 6.2-2.5 7-7z"/><path d="M19 17v4M17 19h4"/>',
dice:'<path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z"/><path d="M12 7.5 16.5 15h-9z"/><path d="M12 2.5v5M3.5 7.5l4 7.5M20.5 7.5 16.5 15M7.5 15 12 21.5 16.5 15"/>',
crown:'<path d="M4 17 3.5 8l5 4L12 6l3.5 6 5-4-.5 9z"/><path d="M4 20.5h16"/>',
mask:'<path d="M4 6c5 2 11 2 16 0v6c0 4.5-3.5 8-8 8s-8-3.5-8-8z"/><path d="M7.5 11c1.2-.8 2.5-.8 3.5 0M13 11c1-.8 2.3-.8 3.5 0M9.5 15.5c1.5 1 3.5 1 5 0"/>',
fist:'<path d="M7 11V7.5a1.5 1.5 0 0 1 3 0V10m0-3.5a1.5 1.5 0 0 1 3 0V10m0-2.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.6L4.5 15.5a1.6 1.6 0 0 1 2.5-2z"/>',
boot:'<path d="M5 4h6v7c0 2 1.5 3 4 3.5 2.5.5 4 1.5 4 3.5v1.5H5z"/><path d="M5 18h14"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
spiral:'<path d="M12 12a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0 6 6 0 0 1-12 0"/>',
gem:'<path d="M6.5 4h11l4 5-9.5 11.5L2.5 9z"/><path d="M2.5 9h19M9 4 7.5 9 12 20.5 16.5 9 15 4"/>',
flask:'<path d="M9.5 3.5h5M10.5 3.5v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5.5-9.5v-6"/><path d="M7.5 15h9"/>',
hammer:'<path d="M13 4.5 19.5 11l-2 2-6.5-6.5z"/><path d="m11.5 8.5-8 8 2.5 2.5 8-8"/>',
anvil:'<path d="M4 8h13c0 2.5-2 3.5-4 3.5v3H16v3.5H7.5V14.5H10v-3C7 11.5 4 10.5 4 8z"/><path d="M17 8h3.5"/>',
bow:'<path d="M6 3.5c8 3 12 8 12 8.5s-4 5.5-12 8.5"/><path d="M6 3.5v17M3 12h16M16.5 9.5 19 12l-2.5 2.5"/>',
target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
tent:'<path d="M2.5 19.5 12 4l9.5 15.5z"/><path d="M12 4v15.5M9 19.5l3-6 3 6"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
people:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 14.2c3 0 5.5 2 5.5 5"/>',
person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5z"/>',
speech:'<path d="M4 5h16v11H11l-4.5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
horns:'<path d="M6 4c-2 4-1.5 8 1 10l2 3.5h6l2-3.5c2.5-2 3-6 1-10-1 3-3 4.5-6 4.5S7 7 6 4z"/><path d="M9.5 13h.01M14.5 13h.01"/>',
halowing:'<ellipse cx="12" cy="4.5" rx="4" ry="1.5"/><path d="M12 8v12M12 10c-2-2-5-2.5-8-1 .5 3.5 3 5 5 5M12 10c2-2 5-2.5 8-1-.5 3.5-3 5-5 5M12 14.5c-1.5-1-3.5-1-5-.5M12 14.5c1.5-1 3.5-1 5-.5"/>',
elf:'<circle cx="12" cy="13" r="5"/><path d="M7.2 11 2.5 7.5 6.8 15M16.8 11l4.7-3.5L17.2 15"/><path d="M10 13h.01M14 13h.01M10.5 15.5c.9.6 2.1.6 3 0"/>',
tusk:'<path d="M5 8c0-2.5 3-4 7-4s7 1.5 7 4v5c0 4-3 7-7 7s-7-3-7-7z"/><path d="M8.5 11h.01M15.5 11h.01"/><path d="M8.5 15.5 7.5 19.5l3-2.5M15.5 15.5l1 4-3-2.5"/>',
dwarf:'<path d="M5.5 11.5C5.5 8 8 5.5 12 5.5s6.5 2.5 6.5 6"/><path d="M4 11.5h16"/><path d="M5.5 11.5v3c0 3.5 2.5 6 6.5 6s6.5-2.5 6.5-6v-3"/><path d="M9.5 14h.01M14.5 14h.01M9 17c2 1.5 4 1.5 6 0"/>',
dragon:'<path d="M3 15c2-4 5-6 9-6l3-4 1 4.5c2 .5 4 2 5 4.5l-3 .5c-1 2.5-3.5 4-7 4H8z"/><path d="M6 10 4.5 6.5 8.5 9"/><path d="M14 11.5h.01"/>',
fairy:'<path d="M12 12C8 8 4 7.5 3.5 4c4-.5 7.5 1.5 8.5 8zM12 12c4-4 8-4.5 8.5-8-4-.5-7.5 1.5-8.5 8z"/><path d="M12 12c-4 1-6.500 3.500-6 7 3 .5 5.500-1.500 6-7zM12 12c4 1 6.500 3.500 6 7-3 .5-5.500-1.500-6-7z"/>',
robot:'<rect x="5" y="7.5" width="14" height="11" rx="2.5"/><path d="M12 7.5V4M10.500 4h3M9 12.500h.01M15 12.500h.01M9 15.500h6M2.500 12v3M21.500 12v3"/>',
bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.800c.7.6 1 1.200 1 2.200h5c0-1 .3-1.600 1-2.200A6 6 0 0 0 12 3z"/>',
beast:'<path d="M4 4l4.500 3h7L20 4v8c0 4.500-3.500 8-8 8s-8-3.500-8-8z"/><path d="M9 12h.01M15 12h.01M12 15v1.500M10 17.500c1.200.8 2.800.8 4 0"/>',
elements:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M8.500 10.500c0-2 2-2.500 2.500-5-1.500 1-3.500 3-3.500 5.500zM15.500 14c1 1.500 1 3-1 4-1.500-1-2-2.500-1-4z"/>',
stairs:'<path d="M3 20h5v-5h5v-5h5V4h3"/>',
hourglass:'<path d="M6 3.500h12M6 20.500h12M7 3.500c0 5 5 5.500 5 8.500s-5 3.500-5 8.500M17 3.500c0 5-5 5.500-5 8.500s5 3.500 5 8.500"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',
feather:'<path d="M20 4c-9 0-14 5-14 12v4M20 4c0 8-5 12-12 12M6 20l8-8"/>',
medal:'<circle cx="12" cy="9" r="5"/><path d="M8.500 13.500 7 21l5-2.500 5 2.500-1.500-7.500"/>',
sigil:'<path d="M12 3 21 12 12 21 3 12z"/><path d="M9 9l6 6M15 9l-6 6"/>',
diamond:'<path d="M12 3 20 12 12 21 4 12z"/>',
chain:'<path d="M10 14a4 4 0 0 1 0-5.600l2.500-2.500a4 4 0 0 1 5.600 5.600L17 12.500M14 10a4 4 0 0 1 0 5.600l-2.500 2.500a4 4 0 0 1-5.600-5.600L7 11.500"/>',
weight:'<path d="M8 8.500a4 4 0 0 1 8 0"/><path d="M7 9.500h10l2 9H5z"/>',
ghost:'<path d="M5 20V10a7 7 0 0 1 14 0v10l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2z"/><circle cx="9.500" cy="10.500" r=".8"/><circle cx="14.500" cy="10.500" r=".8"/>',
/* ---- Leva 59: identidade das mecânicas novas ---- */
armor:'<path d="M9 3.500 4.500 5.500 3.500 10l3 .800.500 6.200 5 3.500 5-3.500.500-6.200 3-.800-1-4.500L15 3.500c-.500 1.500-1.500 2.300-3 2.300s-2.500-.800-3-2.300z"/><path d="M12 5.800V20M7 11.500c2 1.500 3.500 1.500 5 0 1.500 1.500 3 1.500 5 0"/>',
rune:'<path d="M12 2.500 19 7v10l-7 4.500L5 17V7z"/><path d="M9.500 16V8l5 4-5 2M14.500 8v2"/>',
claw:'<path d="M5 3.500c3 4.500 3.500 10 2.500 17M12 3c2.500 5 2.800 11 1 18M19 4.500c1 4 .500 9-2 13.500"/>',
anatomy:'<circle cx="12" cy="4.500" r="2"/><path d="M12 7v9M7 9.500c3-1 7-1 10 0M8 12.500c2.500-.800 5.500-.800 8 0M12 16l-3 5M12 16l3 5M7 9.500 4.500 15M17 9.500 19.500 15"/>',
scales:'<path d="M12 4v16M7 20h10M5 7h14"/><path d="M2 13.500 5 7l3 6.500a3 3 0 0 1-6 0zM16 13.500 19 7l3 6.500a3 3 0 0 1-6 0z"/>',
chest:'<path d="M4 11V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z"/><path d="M4 11h16v9H4z"/><path d="M10.500 11v3.500h3V11"/>',
path:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="17" r="2"/><path d="M6 17v-3a4 4 0 0 1 4-4h2a4 4 0 0 0 4-3M12 10c0 4 1.500 7 4 7"/>',
morph:'<path d="M20 11a8 8 0 0 0-14-4.500M4 13a8 8 0 0 0 14 4.500"/><path d="M6 2.500v4h4M18 21.500v-4h-4"/><path d="M12 8.500 15.500 12 12 15.500 8.500 12z"/>',
triad:'<circle cx="12" cy="6.500" r="3.500"/><circle cx="6.500" cy="16.500" r="3.500"/><circle cx="17.500" cy="16.500" r="3.500"/><path d="M10 9.500 8.500 13.500M14 9.500l1.500 4M10 16.500h4"/>',
portal:'<circle cx="12" cy="12" r="9.500" stroke-dasharray="4 2.500"/><path d="M12 5.500 17.600 15.200H6.400z"/><circle cx="12" cy="12" r="1.500"/>',
familiar:'<path d="M12 21s-8.500-5-8.500-11A4.500 4.500 0 0 1 12 7.500 4.500 4.500 0 0 1 20.500 10c0 6-8.500 11-8.500 11z"/><path d="M12 12.500c-1.500 0-2.800 1.300-2.800 2.400 0 1.200 1.500 1.100 2.800.900 1.300.200 2.800.300 2.800-.900 0-1.100-1.300-2.400-2.800-2.400z"/><circle cx="9" cy="11.500" r=".900"/><circle cx="12" cy="10" r=".900"/><circle cx="15" cy="11.500" r=".900"/>',
duality:'<ellipse cx="12" cy="4" rx="5" ry="1.800"/><path d="M12 8 19 15l-7 7-7-7z"/><path d="M12 8v14"/>',
pact:'<path d="M6 3h12v11M6 3v18h7M9 7.500h6M9 11h4"/><circle cx="16.500" cy="17" r="3.500"/><path d="M15 20v2.500l1.500-1 1.500 1V20"/>',
nexus:'<circle cx="12" cy="12" r="3"/><circle cx="4.500" cy="5" r="2"/><circle cx="19.500" cy="5" r="2"/><circle cx="4.500" cy="19" r="2"/><circle cx="19.500" cy="19" r="2"/><path d="m6 6.500 3.800 3.500M18 6.500 14.200 10M6 17.500 9.800 14M18 17.500 14.200 14"/>',
aura:'<circle cx="12" cy="10" r="2.500"/><path d="M8 21c0-4 1.500-6 4-6s4 2 4 6"/><path d="M5 17C3 14 3 8.500 6 5.500M19 17c2-3 2-8.500-1-11.500M9 3.500c2-1 4-1 6 0"/>',
mana:'<path d="M12 2.500C8.500 8 6 11 6 15a6 6 0 0 0 12 0c0-4-2.500-7-6-12.500z"/><path d="M12 11c.300 2.400 1.300 3.400 3.500 3.700-2.200.400-3.200 1.400-3.500 3.800-.300-2.400-1.300-3.400-3.500-3.800 2.200-.300 3.200-1.300 3.500-3.700z"/>',
faith:'<circle cx="12" cy="12" r="6"/><path d="M12 8.500v7M9.500 11h5M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>'
};

/* ---------- Capítulos do livro ---------- */
var CHAPTER = {
'mecanicas-gerais':['dice','gold'],'atributos-pericias':['compass','mind'],'sorte-inspiracao':['star','light'],
'furtividade':['eyeslash','shadow'],'mecanicas-combate':['swords','blood'],'estamina':['boot','life'],
'mao-peso':['weight','earth'],'tecnicas':['scroll','arcane'],'tracos-conceito':['chain','mind'],
'tracos-catalogo':['book','gold'],'habilidades-criacao':['anvil','fire'],'energias-classes':['gem','arcane'],
'niveis':['stairs','gold'],'experiencia':['medal','light'],'treinamento':['target','fire'],
'pericias-criacao':['gear','metal'],'economia':['coin','gold'],'descanso':['tent','life'],
'sanidade':['spiral','shadow'],'oficios':['hammer','earth'],'antecedentes':['feather','social'],
'racas':['mask','nature'],'lore-mundo':['globe','water'],
'equipamentos55':['armor','steel'],'encantamentos55':['rune','arcane'],
'criaturas56':['claw','orc'],'anatomia56':['anatomy','death'],'encontros56':['scales','amber'],'recompensas56':['chest','gold'],
'classes57':['path','sky'],'formas57':['morph','rose'],
'afinidades58':['triad','arcane'],'elementos58':['elements','teal'],'invocacoes58':['portal','storm'],'vinculos58':['familiar','nature'],
'marcas58':['duality','curse'],'pactos58':['pact','fire'],'mesa58':['nexus','mind'],'comercio59':['coin','gold'],'viagem59':['compass','mind'],'sobrevivencia59':['tent','life'],'reputacao59':['speech','social']
};

/* ---------- Raças ---------- */
var RACE = {
'raca-humano':['person','social'],'raca-elfo':['elf','nature'],'raca-elfo-negro':['elf','shadow'],
'raca-meio-elfo':['elf','wind'],'raca-orc':['tusk','orc'],'raca-meio-orc':['tusk','earth'],
'raca-an-o':['dwarf','fire'],'raca-meio-an-o':['dwarf','gold'],'raca-draconato-met-lico':['dragon','metal'],
'raca-draconato-crom-tico':['dragon','blood'],'raca-vampiro':['fang','blood'],'raca-dampiro':['fang','rose'],
'raca-golias':['mountain','sky'],'raca-nephilim-demon-aco':['horns','fire'],'raca-nephilim-angelical':['halowing','light'],
'raca-crascker':['paw','amber'],'raca-fada':['fairy','fairy'],'raca-mechatron':['robot','steel'],
'raca-kinguian':['wave','water'],'raca-platae':['tree','nature'],'raca-undead':['skull','death'],
'raca-gnomo':['bulb','amber'],'raca-soulbeast':['beast','arcane'],'raca-meio-elemental':['elements','teal']
};

/* ---------- Classificador por palavra-chave ----------
   [regex, glifo, tom, usaNoCorpo]  — a ordem importa (mais específico primeiro).
   Primeiro testa o NOME; se nada casar, testa só as regras marcadas com 1 no texto. */
var RULES = [
[/^aura\b|poder\W+aura/,'aura','fire'],
[/^mana\b|energia\W+mana/,'mana','mind'],
[/^fe\b|crenca\W+fe\b/,'faith','light'],
[/tracos? mentais/,'brain','mind'],
[/tracos? fisicos/,'fist','amber'],
[/transforma|forma ativa|estagio/,'morph','rose'],
[/invoca|convoca/,'portal','storm'],
[/familiar|companheiro|vinculo/,'familiar','nature'],
[/contrato|pacto|juramento/,'pact','fire'],
[/maldic|bencao|bencoes/,'duality','curse'],
[/encantament|\brunas?\b/,'rune','arcane'],
[/armadura|hp armor/,'armor','steel'],
[/criatura|bestiario/,'claw','orc'],
[/recompensa|espolio|saque/,'chest','gold'],
[/acao principal/,'swords','blood'],
[/acao de movimento|deslocamento/,'boot','life'],
[/acao de suporte|suporte\b/,'familiar','teal'],
[/iniciativa|turno|rodada|duracao/,'hourglass','amber'],
[/veneno|toxic|peconh|corrosiv|acido/,'flask','poison',1],
[/necrot|morto|morte|cadaver|undead|osso|caveira|cripta|funebre|zumbi/,'skull','death',1],
[/vampir|hemato|sede de sangue|gula|presa|sanguin|rubra/,'fang','blood',1],
[/gelo|glacial|inverno|neve|nevasca|congel|frio|geada/,'snow','ice',1],
[/oficio|ferreir|criacao de|fabric|ferrament|reparo|forja|alquimi/,'hammer','earth'],
[/dragao|draco|escama|rugido|tirano/,'dragon','fire',1],
[/fogo|chama|brasa|tocha|incend|inferno|queim|calor|explos|ardente|lava/,'flame','fire',1],
[/relampago|raio|choque|eletric|condu[i]te|tempestade|trovao|centelha|sobrecarga/,'bolt','storm',1],
[/asas|voo|voar|planar/,'wing','wind'],
[/vento|zefiro|vendaval|redemoinho|sopro|brisa|aereo/,'wind','wind',1],
[/agua|mare|oceano|marinh|aquatic|bolha|jato|onda|lagrima|inunda|abissal|profunde|nevoa|fluidez|tubarao|crustaceo|submers/,'drop','water',1],
[/luz|aurora|celest|seraf|sagrad|divin|bencao|purific|solar|brilho|farol|radiante|ilumin|esperanca|julgamento/,'sun','light',1],
[/sombra|trevas|noite|escur|crepuscul|obsidiana|noturn|submundo|vazio/,'moon','shadow',1],
[/abismo|maldi|amaldic|marca d|maldito|profano|infernal|pacto/,'sigil','curse'],
[/fada|cintil|travessura|encantad|\bpo de/,'fairy','fairy',1],
[/regenera|cura|curativ|cicatriz|vigor|vital|seiva|saude|recupera|sobrevivente|resiliencia|imunidade|sangue grosso/,'heart','life'],
[/estamina|folego|incansavel|cansa|corrida|correr|corredor|velocidade|arranque|caminhante|passos|fuga|propulsor/,'boot','life'],
[/reflexo|agil|acrobac|salto|equilibr|flexib|movimento|mobilidade|danca|felino|esquiva/,'feather','wind'],
[/furtiv|silenc|camufl|invisiv|emboscada|assassino/,'eyeslash','shadow'],
[/disfarce|mascara|rostos|ilusion|mimetismo|dupla|dualidade/,'mask','shadow'],
[/olho|visao|olhar|observ|percep|sensor|mira|precis|faro|detalhes|vigia/,'eye','mind'],
[/audi|escut|ouv|ecolocal/,'ear','mind'],
[/mente|memoria|intelect|estud|erudi|logic|analit|conhecimento|sabedoria|genio|concentra|foco|lampejo|estrateg|calcul|raciocin|enciclop|poliglota|leitor|paciencia|refletivo|teoric|pensante/,'brain','mind'],
[/livro|arquivo|escrita|historia|leitura|cartograf|mapa|biblio|codific/,'book','mind'],
[/magia|arcan|feitic|mistic|ritual|espirit|alma|elemental|despert|fusao|sintonia|oraculo|sobrenatural|poder/,'star','arcane'],
[/animal|fera|besta|selvag|predat|instinto|cacador|alcateia|lobo|garra|bestial|primitiv|faro/,'paw','earth'],
[/planta|floresta|natur|folha|raiz|vinha|casca|floracao|bosque|arvore|jardim|bosques/,'leaf','nature',1],
[/pedra|granito|montanha|rocha|mina|gigante|titan|cla\b/,'mountain','earth'],
[/maquina|modulo|canhao|mecan|robo|blindagem|chassi|nucleo/,'gear','metal'],
[/escudo|armadura|defesa|egide|barreira|protec|guardi|muralha|bloqueio|inquebr|aco\b|ferro|carapaca/,'shield','metal'],
[/ataque|golpe|espada|lamina|arma|combate|dano|luta|guerra|batalha|marcial|furia|brutal|veterano|guerreiro|duelo|quebra-guarda/,'swords','blood'],
[/forca|musculo|braco|punho|soco|levantar|carregar|atleta|desproporcional|peso/,'fist','blood'],
[/corpo|pele|constituicao|resistencia|tanque|fisico|ossos/,'shield','earth'],
[/social|persuas|diplom|lingua|comercio|barganha|lider|comando|negoci|carisma|etiqueta|voz|comunic|presenca|empatia|manipul|intimid|aparencia|nobreza|orgulho|ancestr/,'speech','social'],
[/sorte|inspira|destino|fortuna|estrela|acaso|escolhido/,'dice','light'],
[/economia|dinheiro|moeda|preco|custo|ouro|riqueza|ganancia|empreendedor/,'coin','gold'],
[/descanso|dormir|acampament|sono|repouso/,'tent','life'],
[/sanidade|loucura|insan|paranoi|obsess|psicop|medo|terror|horror|aterr|fragment|caos|caotic/,'spiral','shadow'],
[/nivel|experiencia|progress|evolu|treino|treinamento|ascens/,'stairs','gold'],
[/tecnica|habilidade|pericia/,'scroll','arcane'],
[/arco|flecha|atirador|distancia|projet/,'bow','nature'],
[/mestre|especialista|comando/,'medal','gold'],
[/humano/,'person','social'],
[/dado|rolagem|rolar|d20|teste/,'dice','gold']
];

/* Glifos "neutros" usados quando nada casa — escolhidos por hash do nome, para variar. */
var NEUTRAL = [['scroll','gold'],['diamond','amber'],['compass','mind'],['gem','arcane'],['star','light'],['feather','social'],['crown','gold'],['sigil','steel']];

function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
function hash(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))|0; } return Math.abs(h); }

/* Duotone: formas fechadas ganham um preenchimento suave (.f) e pontinhos viram sólidos (.d). */
var DUO = {};
function duo(glyph, body){
  if(DUO[glyph]) return DUO[glyph];
  var out = body.replace(/<path ([^>]*?)\/>/g, function(m, a){
    var d = (a.match(/d="([^"]*)"/)||[])[1] || '';
    return /[zZ]\s*$/.test(d) ? '<path class="f" '+a+'/>' : m;
  }).replace(/<circle ([^>]*?)\/>/g, function(m, a){
    var r = parseFloat((a.match(/ r="([\d.]+)"/)||a.match(/^r="([\d.]+)"/)||[])[1]);
    if(/dasharray/.test(a)) return m;
    return '<circle class="'+(r<=1.8?'d':'f')+'" '+a+'/>';
  }).replace(/<(rect|ellipse) /g, '<$1 class="f" ');
  return (DUO[glyph] = out);
}
function svg(glyph){
  var body = duo(G[glyph] ? glyph : 'diamond', G[glyph] || G.diamond);
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+body+'</svg>';
}
function badge(glyph, tone, size, extra){
  return '<span class="hs-ic tn-'+(tone||'gold')+' ic-'+(size||'md')+(extra?' '+extra:'')+'" aria-hidden="true">'+svg(glyph)+'</span>';
}

/* Devolve {g, t} para um nome (e descrição opcional). ctx.tone força o tom de fallback (ex.: cor da raça). */
function guess(name, desc, ctx){
  var n = norm(name), i, r;
  for(i=0;i<RULES.length;i++){ r=RULES[i]; if(r[0].test(n)) return {g:r[1], t:r[2]}; }
  if(desc){
    var d = norm(desc).slice(0, 260);
    for(i=0;i<RULES.length;i++){ r=RULES[i]; if(r[3] && r[0].test(d)) return {g:r[1], t:r[2]}; }
  }
  if(ctx && ctx.tone){ return {g: ctx.glyph || 'diamond', t: ctx.tone}; }
  var pick = NEUTRAL[hash(n) % NEUTRAL.length];
  return {g:pick[0], t:pick[1]};
}

function matches(name){ var n=norm(name); return RULES.some(function(r){ return r[0].test(n); }); }

var api = {
  /* Ícone de subtítulo: palavra-chave; se nada casar, herda o ícone do capítulo. */
  section: function(text, chapterId){
    var c = CHAPTER[chapterId];
    return (!c || matches(text)) ? guess(text) : {g:c[0], t:c[1]};
  },
  glyphs: G,
  svg: svg,
  badge: badge,
  guess: guess,
  chapter: function(id,size){ var c=CHAPTER[id]||['book','gold']; return badge(c[0],c[1],size||'sm'); },
  chapterTone: function(id){ return (CHAPTER[id]||['book','gold'])[1]; },
  race: function(id,size){ var c=RACE[id]||['mask','nature']; return badge(c[0],c[1],size||'md'); },
  raceTone: function(id){ return (RACE[id]||['mask','nature'])[1]; },
  raceGlyph: function(id){ return (RACE[id]||['mask','nature'])[0]; },
  /* Verbete de regra / traço (ícone + tom) */
  entry: function(name, desc, size, ctx){ var g=guess(name,desc,ctx); return badge(g.g,g.t,size||'sm'); },
  entryTone: function(name, desc, ctx){ return guess(name,desc,ctx).t; },
  /* Títulos e avisos */
  heading: function(text,size){ var g=guess(text,null,null); return badge(g.g,g.t,size||'xs'); },
  /* Raça pelo nome do título (para quando só se tem o texto) */
  raceByName: function(title, size){
    var k = 'raca-'+norm(title).replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
    return RACE[k] ? api.race(k,size) : '';
  },
  /* Categorias do catálogo de traços ("Traços Físicos — Benignos" etc.) */
  cat: function(title,size){
    var n=norm(title), tone=/malign/.test(n)?'curse':'life', g='star';
    if(/fisic/.test(n)) g='fist'; else if(/mental|mentais/.test(n)) g='brain'; else if(/especia/.test(n)) g='star';
    return badge(g,tone,size||'md');
  },
  /* Traço fixo / opcional de raça */
  fixed: function(raceId,size){ var t=api.raceTone(raceId); return badge('crown',t,size||'sm'); },
  racialTrait: function(raceId, name, desc, size){
    return api.entry(name, desc, size||'sm', {tone: api.raceTone(raceId), glyph: api.raceGlyph(raceId)});
  },
  racialTone: function(raceId, name, desc){
    return guess(name, desc, {tone: api.raceTone(raceId), glyph: api.raceGlyph(raceId)}).t;
  }
};
window.HSIcons = api;
})();

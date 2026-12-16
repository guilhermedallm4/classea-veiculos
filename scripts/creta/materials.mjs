import * as THREE from 'three'

const std = (o) => new THREE.MeshStandardMaterial(o)
const phy = (o) => new THREE.MeshPhysicalMaterial(o)

export const MATERIALS = {
  // Azul Abyss (#1d2f4f): azul-escuro metálico + verniz
  paint: phy({ name: 'paint_azul_abyss', color: 0x1d2f4f, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 }),
  roofBlack: phy({ name: 'paint_roof_black', color: 0x08090b, metalness: 0.4, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
  chrome: std({ name: 'chrome', color: 0xf2f2f2, metalness: 1, roughness: 0.08 }),
  satin: std({ name: 'satin_silver', color: 0xc3c6ca, metalness: 0.9, roughness: 0.34 }),
  grille: std({ name: 'grille_dark_chrome', color: 0x4a4d53, metalness: 1, roughness: 0.2 }),
  gloss: phy({ name: 'gloss_black', color: 0x060607, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  plastic: std({ name: 'black_plastic', color: 0x17181a, metalness: 0, roughness: 0.72 }),
  under: std({ name: 'underbody', color: 0x060606, metalness: 1, roughness: 1 }),
  rubber: std({ name: 'tyre_rubber', color: 0x101011, metalness: 0, roughness: 0.9 }),
  glass: phy({ name: 'glass_tinted', color: 0x0d1418, metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.02 }),
  lens: phy({ name: 'lamp_lens', color: 0xd9e2ea, metalness: 0.95, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }),
  lampDark: phy({ name: 'lamp_housing', color: 0x1b1d21, metalness: 0.8, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 }),
  drl: std({ name: 'led_drl', color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 1.6, roughness: 0.3 }),
  tailRed: phy({ name: 'tail_red', color: 0x9a060c, emissive: 0xff1020, emissiveIntensity: 0.6, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
  tailDark: phy({ name: 'tail_dark_red', color: 0x3a070b, metalness: 0.3, roughness: 0.12, clearcoat: 1 }),
  tailClear: phy({ name: 'tail_clear', color: 0xe8e8ea, metalness: 0.6, roughness: 0.15, clearcoat: 1 }),
  amber: std({ name: 'amber', color: 0xff8a12, emissive: 0xff6a00, emissiveIntensity: 0.25, roughness: 0.25 }),
  alloy: std({ name: 'alloy_machined', color: 0xd9dbde, metalness: 0.95, roughness: 0.2 }),
  alloyDark: std({ name: 'alloy_dark', color: 0x1c1d20, metalness: 0.6, roughness: 0.45 }),
  disc: std({ name: 'brake_disc', color: 0x55575b, metalness: 0.85, roughness: 0.5 }),
  seam: std({ name: 'panel_gap', color: 0x000000, metalness: 1, roughness: 1, side: THREE.DoubleSide }),
  liner: std({ name: 'wheel_liner', color: 0x070707, metalness: 1, roughness: 1, side: THREE.DoubleSide }),
  leather: std({ name: 'leather_black', color: 0x232326, metalness: 0, roughness: 0.55 }),
  cabin: std({ name: 'cabin_dark', color: 0x141416, metalness: 0, roughness: 0.85 }),
  headliner: std({ name: 'headliner', color: 0x8d8c88, metalness: 0, roughness: 0.95 }),
}

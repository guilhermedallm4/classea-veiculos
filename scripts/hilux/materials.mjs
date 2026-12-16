import * as THREE from 'three'

const std = (o) => new THREE.MeshStandardMaterial(o)
const phy = (o) => new THREE.MeshPhysicalMaterial(o)

export const MATERIALS = {
  // branco perolizado: base clara levemente quente + verniz
  paint: phy({ name: 'paint_white_pearl', color: 0xdfe1e4, metalness: 0.1, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05 }),
  chrome: std({ name: 'chrome', color: 0xf2f2f2, metalness: 1, roughness: 0.08 }),
  satin: std({ name: 'satin_silver', color: 0xb9bcc0, metalness: 0.9, roughness: 0.38 }),
  gloss: phy({ name: 'gloss_black', color: 0x060607, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  plastic: std({ name: 'black_plastic', color: 0x17181a, metalness: 0, roughness: 0.72 }),
  under: std({ name: 'underbody', color: 0x0c0c0d, metalness: 0, roughness: 0.95 }),
  rubber: std({ name: 'tyre_rubber', color: 0x101011, metalness: 0, roughness: 0.9 }),
  glass: phy({ name: 'glass_tinted', color: 0x0d1418, metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.02 }),
  lens: phy({ name: 'lamp_lens', color: 0xd9e2ea, metalness: 0.95, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }),
  lampDark: phy({ name: 'lamp_housing', color: 0x1b1d21, metalness: 0.8, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 }),
  drl: std({ name: 'led_drl', color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 1.6, roughness: 0.3 }),
  tailRed: phy({ name: 'tail_red', color: 0x7a0409, emissive: 0xff1020, emissiveIntensity: 0.35, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
  tailDark: phy({ name: 'tail_dark_red', color: 0x33060a, metalness: 0.3, roughness: 0.12, clearcoat: 1 }),
  tailClear: phy({ name: 'tail_clear', color: 0xe8e8ea, metalness: 0.6, roughness: 0.15, clearcoat: 1 }),
  amber: std({ name: 'amber', color: 0xff8a12, emissive: 0xff6a00, emissiveIntensity: 0.25, roughness: 0.25 }),
  alloy: std({ name: 'alloy_machined', color: 0xd4d6da, metalness: 0.95, roughness: 0.22 }),
  alloyDark: std({ name: 'alloy_dark', color: 0x2b2d31, metalness: 0.7, roughness: 0.42 }),
  disc: std({ name: 'brake_disc', color: 0x55575b, metalness: 0.85, roughness: 0.5 }),
  seam: std({ name: 'panel_gap', color: 0x050506, metalness: 0, roughness: 0.9, side: THREE.DoubleSide }),
  liner: std({ name: 'wheel_liner', color: 0x0a0a0b, metalness: 0, roughness: 0.95, side: THREE.DoubleSide }),
  leather: std({ name: 'leather_caramel', color: 0x8a5530, metalness: 0, roughness: 0.62 }),
  cabin: std({ name: 'cabin_dark', color: 0x1d1d20, metalness: 0, roughness: 0.85 }),
  headliner: std({ name: 'headliner', color: 0xa9a59c, metalness: 0, roughness: 0.95 }),
}

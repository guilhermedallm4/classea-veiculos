export type SnapshotView = 'front34' | 'rear34' | 'side' | 'interior' | 'top' | 'front' | 'rear'

export const SNAPSHOT_LABEL: Record<SnapshotView, string> = {
  front34: 'Dianteira 3/4',
  side: 'Lateral',
  rear34: 'Traseira 3/4',
  top: 'Vista superior',
  interior: 'Interior',
  front: 'Frente',
  rear: 'Traseira',
}

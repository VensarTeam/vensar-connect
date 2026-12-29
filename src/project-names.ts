// Projects renamed in the UI whose stored name may still be the old one. Keys stay unchanged for SSO.
const renamed: Record<string, { from: string; to: string }> = {
  railgrid: { from: 'railgrid', to: 'RailTrack' },
  'fleet-on': { from: 'fleeton', to: 'FleetTrack' },
  'mines-track': { from: 'minestrack', to: 'MineTrack' },
  roadlink: { from: 'roadlink', to: 'RoadTrack' },
}

/** The new name for a project still stored under its old one; any other stored name is kept. */
export function projectDisplayName(project: { project_key: string; project_name: string }): string {
  const rename = renamed[project.project_key]
  const stored = project.project_name.toLowerCase().replace(/[^a-z0-9]/g, '')
  return rename?.from === stored ? rename.to : project.project_name
}

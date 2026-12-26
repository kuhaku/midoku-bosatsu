export function stableRelease(release) {
  const version = /^app-v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
  if (!version || release.draft !== false || release.prerelease !== false) {
    throw new Error('Expected a published stable app-vX.Y.Z release');
  }

  function checksum(name) {
    const asset = release.assets.find((item) => item.name === name);
    const digest = /^sha256:([a-f0-9]{64})$/.exec(asset?.digest)?.[1];
    if (!digest) throw new Error(`Missing asset or SHA-256 digest for ${name}`);
    return digest;
  }

  return { version, checksum };
}

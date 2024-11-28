export async function getDevice(type: 'video' | 'audio', index: number = 0) {
  const devices = await navigator.mediaDevices.enumerateDevices();
  let device = devices.filter((d) => d.kind === `${type}input`)[index];

  if (!device) {
    if (index > 0) device = devices.filter((d) => d.kind === `${type}input`)[0]; // Try the first device if the index is not 0

    if (!device) throw new Error(`No ${type} devices found`); // Still no device found
  }

  return device;
}

import net from "node:net";

/** Try binding the wildcard used by Next, returning the socket error code when unavailable. */
function probePort(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on("error", (error) => {
      resolve({ free: false, code: error.code });
    });
    server.listen({ port, host, exclusive: true }, () => {
      server.close(() => resolve({ free: true }));
    });
  });
}

/**
 * Probes both address families. Next commonly listens on :::PORT; checking only 127.0.0.1
 * can incorrectly report that port as free on Windows while its IPv6 wildcard is occupied.
 */
async function isPortFree(port) {
  const ipv6 = await probePort(port, "::");
  if (ipv6.free) {
    const ipv4 = await probePort(port, "0.0.0.0");
    return ipv4.free;
  }

  // IPv6 can be unavailable on some hosts; in that case, still check the IPv4 wildcard.
  if (ipv6.code === "EAFNOSUPPORT" || ipv6.code === "EADDRNOTAVAIL" || ipv6.code === "EINVAL") {
    return (await probePort(port, "0.0.0.0")).free;
  }
  return false;
}

/**
 * Uses preferredPort (default 3000) first; only if busy, scans 3001, 3002, ... up to maxPort.
 */
export async function resolveAvailablePort(preferredPort = 3000, maxPort) {
  const start = Number(preferredPort) || 3000;
  const end = Math.min(65535, Math.max(start, Number(maxPort) || start + 20));
  for (let p = start; p <= end; p += 1) {
    // eslint-disable-next-line no-await-in-loop
    if (await isPortFree(p)) {
      return { port: String(p), fellBack: p !== start, requested: String(start) };
    }
  }
  throw new Error(`No free development port found from ${start} through ${end}.`);
}

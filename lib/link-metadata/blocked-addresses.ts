import net from "node:net";

/**
 * Address ranges we refuse to connect to: loopback, private networks, cloud
 * metadata endpoints and other non-public space.
 */
const BLOCKED_RANGES = [
  // IPv4
  "0.0.0.0/8", // "this" network
  "10.0.0.0/8", // private
  "100.64.0.0/10", // carrier-grade NAT
  "127.0.0.0/8", // loopback
  "169.254.0.0/16", // link-local, includes the cloud metadata service
  "172.16.0.0/12", // private
  "192.0.0.0/24", // IETF protocol assignments
  "192.0.2.0/24", // documentation
  "192.168.0.0/16", // private
  "198.18.0.0/15", // benchmarking
  "198.51.100.0/24", // documentation
  "203.0.113.0/24", // documentation
  "224.0.0.0/3", // multicast and reserved
  // IPv6
  "::/96", // unspecified, loopback and IPv4-compatible addresses
  "64:ff9b::/96", // NAT64: can wrap any IPv4 address
  "fc00::/7", // unique local
  "fe80::/10", // link-local
  "fec0::/10", // site-local
  "ff00::/8", // multicast
  "2001:db8::/32", // documentation
];

/*
 * Every address is converted to a single 128-bit number, so one comparison
 * works for both families. An IPv4 address becomes its IPv4-mapped IPv6 form
 * (::ffff:a.b.c.d); that is also how `::ffff:127.0.0.1` arrives, so that
 * trick lands in the same place as plain 127.0.0.1.
 *
 * This is done by hand instead of with net.BlockList because Bun's BlockList
 * silently matches nothing, and this code is a security boundary.
 */

const ALL_BITS = (1n << 128n) - 1n;
const IPV4_MAPPED_PREFIX = 0xffffn << 32n;

function ipv4ToNumber(ip: string): number {
  return ip.split(".").reduce((total, octet) => total * 256 + Number(octet), 0);
}

function ipv6ToBigInt(ip: string): bigint {
  const dotted = ip.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/);
  if (dotted) {
    const v4 = ipv4ToNumber(dotted[2]);
    ip = `${dotted[1]}${(v4 >>> 16).toString(16)}:${(v4 & 0xffff).toString(16)}`;
  }

  const [before, after] = ip.split("::");
  const head = before ? before.split(":") : [];
  const tail = after ? after.split(":") : [];
  const zeros = Array<string>(8 - head.length - tail.length).fill("0");

  return [...head, ...zeros, ...tail].reduce(
    (total, group) => (total << 16n) | BigInt(parseInt(group, 16)),
    0n,
  );
}

function toBigInt(ip: string): bigint | null {
  const address = ip.split("%")[0]; // drop an IPv6 zone like fe80::1%eth0

  // net.isIP returns 4, 6 or 0 (not an IP)
  switch (net.isIP(address)) {
    case 4:
      return IPV4_MAPPED_PREFIX | BigInt(ipv4ToNumber(address));
    case 6:
      return ipv6ToBigInt(address);
    default:
      return null;
  }
}

const ranges = BLOCKED_RANGES.map((cidr) => {
  const [address, bits] = cidr.split("/");
  const prefix = (net.isIPv4(address) ? 96 : 0) + Number(bits);
  const mask = ALL_BITS ^ ((1n << BigInt(128 - prefix)) - 1n);
  return { mask, network: toBigInt(address)! & mask };
});

/**
 * True for any address that must never be fetched. Anything that isn't a
 * valid IP is treated as blocked.
 */
export function isBlockedIp(ip: string): boolean {
  const value = toBigInt(ip);
  if (value === null) return true;
  return ranges.some(({ mask, network }) => (value & mask) === network);
}

let privateKey: CryptoKey | null = null
let publicKey: CryptoKey | null = null

// Generate RSA key pair using Web Crypto API
async function generateKeys() {
  if (privateKey && publicKey) {
    return { privateKey, publicKey }
  }

  try {
    // Generate a new key pair
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: { name: "SHA-256" },
      },
      true,
      ["sign", "verify"],
    )

    privateKey = keyPair.privateKey
    publicKey = keyPair.publicKey

    return { privateKey, publicKey }
  } catch (error) {
    console.error("Error generating keys:", error)

    // Fallback to pre-generated keys for demo purposes
    // In a real application, you would handle this differently
    const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: { name: "SHA-256" } }

    // These are placeholder keys - in a real app, you'd use proper key management
    const publicJWK = {
      kty: "RSA",
      e: "AQAB",
      n: "tGJWVXDD_Qw5q-7zTCu0GY01-B-QZjP-cQutX_KmxqlYi4JjYk1-rcKWyaRdS2vS8t85st6qfMJoH2TuVs3YLbCwkxHw",
      alg: "RS256",
    }

    const privateJWK = {
      kty: "RSA",
      e: "AQAB",
      n: "tGJWVXDD_Qw5q-7zTCu0GY01-B-QZjP-cQutX_KmxqlYi4JjYk1-rcKWyaRdS2vS8t85st6qfMJoH2TuVs3YLbCwkxHw",
      d: "FAKE_PRIVATE_KEY_FOR_DEMO",
      p: "FAKE_P",
      q: "FAKE_Q",
      dp: "FAKE_DP",
      dq: "FAKE_DQ",
      qi: "FAKE_QI",
      alg: "RS256",
    }

    privateKey = await window.crypto.subtle.importKey("jwk", privateJWK, algorithm, true, ["sign"])

    publicKey = await window.crypto.subtle.importKey("jwk", publicJWK, algorithm, true, ["verify"])

    return { privateKey, publicKey }
  }
}

// Get the private key
export async function getPrivateKey(): Promise<CryptoKey> {
  // For server-side rendering, return a mock key
  if (typeof window === "undefined") {
    return {} as CryptoKey
  }

  const { privateKey: privKey } = await generateKeys()
  return privKey
}

// Get the public key
export async function getPublicKey(): Promise<CryptoKey> {
  // For server-side rendering, return a mock key
  if (typeof window === "undefined") {
    return {} as CryptoKey
  }

  const { publicKey: pubKey } = await generateKeys()
  return pubKey
}


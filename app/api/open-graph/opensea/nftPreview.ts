import { publicEnv } from "@/config/env";
import { normalizeDecentralizedMediaUrl } from "@/lib/media/decentralized-media";
import type { LinkPreviewResponse } from "@/services/api/link-preview-api";
import {
  OPEN_SEA_IMAGE_CANDIDATE_SOURCES,
  OPEN_SEA_IMAGE_SOURCE_READERS,
  asNonEmptyString,
  getObjectKeys,
  toObjectRecord,
} from "./shared";
import {
  TOKEN_URI_PREFIXED_PLACEHOLDER_PATTERN,
  getTokenIdParts,
  hasTokenIdPlaceholder,
  replaceTokenIdPlaceholders,
} from "./tokenUri";
import type {
  AlchemyNftMetadata,
  OpenSeaTokenUriImageSource,
  ResolvedOpenSeaImage,
  TokenUriMetadata,
} from "./shared";

// Turns Alchemy NFT metadata into preview fields. The OpenSea and Transient
// previews share it; each keeps its own URL parsing, wording and fallbacks.

type PreviewImage = { url: string; type?: string | undefined };
type FetchTokenMetadata = (url: URL) => Promise<unknown>;

export const ALCHEMY_NETWORK_BY_CHAIN: Record<string, string> = {
  arbitrum: "arb-mainnet",
  base: "base-mainnet",
  ethereum: "eth-mainnet",
  linea: "linea-mainnet",
  matic: "polygon-mainnet",
  optimism: "opt-mainnet",
  polygon: "polygon-mainnet",
  zora: "zora-mainnet",
};

const normalizeMediaUrl = (value: string): string => {
  const trimmed = value.trim();
  return (
    normalizeDecentralizedMediaUrl(
      trimmed,
      publicEnv.MEDIA_RESOLVER_ENDPOINT
    ) ?? trimmed
  );
};

export const resolveAlchemyImage = (
  metadata: AlchemyNftMetadata
): ResolvedOpenSeaImage | null => {
  for (const source of OPEN_SEA_IMAGE_CANDIDATE_SOURCES) {
    const value = OPEN_SEA_IMAGE_SOURCE_READERS[source](metadata);
    if (!value) {
      continue;
    }

    return {
      source,
      url: normalizeMediaUrl(value),
    };
  }

  return null;
};

const buildTokenUriCandidates = (
  metadata: AlchemyNftMetadata,
  tokenId: string
): string[] => {
  const tokenUri =
    asNonEmptyString(metadata.tokenUri) ??
    asNonEmptyString(metadata.raw?.tokenUri);
  if (!tokenUri) {
    return [];
  }

  const normalizedTokenUri = normalizeMediaUrl(tokenUri);
  const tokenIdParts = getTokenIdParts(tokenId);

  if (!hasTokenIdPlaceholder(normalizedTokenUri) || !tokenIdParts) {
    return [normalizedTokenUri];
  }

  const usesPrefixedPlaceholder =
    TOKEN_URI_PREFIXED_PLACEHOLDER_PATTERN.test(normalizedTokenUri);
  const replacementCandidates = usesPrefixedPlaceholder
    ? [
        tokenIdParts.hex64NoPrefix,
        tokenIdParts.hexNoPrefix,
        tokenIdParts.decimal,
      ]
    : [
        tokenIdParts.decimal,
        `0x${tokenIdParts.hex64NoPrefix}`,
        `0x${tokenIdParts.hexNoPrefix}`,
        tokenIdParts.hex64NoPrefix,
        tokenIdParts.hexNoPrefix,
      ];

  const expandedCandidates: string[] = [];
  for (const replacement of replacementCandidates) {
    const expanded = normalizeMediaUrl(
      replaceTokenIdPlaceholders(normalizedTokenUri, replacement)
    );
    if (!expandedCandidates.includes(expanded)) {
      expandedCandidates.push(expanded);
    }
  }

  return expandedCandidates;
};

const extractTokenUriMetadata = (
  payload: unknown
): { metadata: TokenUriMetadata | null; topLevelKeys: string[] } => {
  const topLevelKeys = getObjectKeys(payload);
  const record = toObjectRecord(payload);
  if (!record) {
    return { metadata: null, topLevelKeys };
  }

  const nestedNft = toObjectRecord(record["nft"]);
  if (nestedNft) {
    return { metadata: nestedNft, topLevelKeys };
  }

  return { metadata: record, topLevelKeys };
};

const resolveTokenUriImage = (
  metadata: TokenUriMetadata
): ResolvedOpenSeaImage | null => {
  const sourceAndValue: Array<{
    source: OpenSeaTokenUriImageSource;
    value: unknown;
  }> = [
    {
      source: "tokenUri.image_original_url",
      value: metadata.image_original_url,
    },
    {
      source: "tokenUri.image",
      value: metadata.image,
    },
    {
      source: "tokenUri.image_url",
      value: metadata.image_url,
    },
    {
      source: "tokenUri.imageOriginalUrl",
      value: metadata.imageOriginalUrl,
    },
    {
      source: "tokenUri.imageUrl",
      value: metadata.imageUrl,
    },
  ];

  for (const { source, value } of sourceAndValue) {
    const candidate = asNonEmptyString(value);
    if (!candidate) {
      continue;
    }

    return {
      source,
      url: normalizeMediaUrl(candidate),
    };
  }

  return null;
};

const tryParseUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

const fetchTokenUriMetadataCandidate = async (
  candidateUrl: URL,
  fetchTokenMetadata: FetchTokenMetadata
): Promise<TokenUriMetadata | null> => {
  try {
    const payload = await fetchTokenMetadata(candidateUrl);
    return extractTokenUriMetadata(payload).metadata;
  } catch {
    return null;
  }
};

/** Follows the token URI to an image, skipping any that `isBlockedImageUrl` rejects. */
export async function resolveTokenUriFallbackImage(
  metadata: AlchemyNftMetadata,
  tokenId: string,
  fetchTokenMetadata: FetchTokenMetadata,
  isBlockedImageUrl: (url: string) => boolean = () => false
): Promise<ResolvedOpenSeaImage | null> {
  const tokenUriCandidates = buildTokenUriCandidates(metadata, tokenId);
  if (tokenUriCandidates.length === 0) {
    return null;
  }

  for (const candidate of tokenUriCandidates) {
    const candidateUrl = tryParseUrl(candidate);
    if (!candidateUrl) {
      continue;
    }

    const tokenUriMetadata = await fetchTokenUriMetadataCandidate(
      candidateUrl,
      fetchTokenMetadata
    );
    if (!tokenUriMetadata) {
      continue;
    }

    const resolvedImage = resolveTokenUriImage(tokenUriMetadata);
    if (!resolvedImage || isBlockedImageUrl(resolvedImage.url)) {
      continue;
    }

    return resolvedImage;
  }

  return null;
}

export const resolveNftTitle = (
  metadata: AlchemyNftMetadata,
  tokenId: string
): string => {
  const tokenName =
    asNonEmptyString(metadata.raw?.metadata?.name) ??
    asNonEmptyString(metadata.name) ??
    asNonEmptyString(metadata.title);
  const collectionName =
    asNonEmptyString(metadata.collection?.name) ??
    asNonEmptyString(metadata.contract?.name);

  if (tokenName) {
    return tokenName;
  }

  if (collectionName) {
    return `${collectionName} #${tokenId}`;
  }

  return `NFT #${tokenId}`;
};

export const resolveNftDescription = (
  metadata: AlchemyNftMetadata
): string | undefined =>
  asNonEmptyString(metadata.metadata?.description) ??
  asNonEmptyString(metadata.rawMetadata?.description) ??
  asNonEmptyString(metadata.raw?.metadata?.description) ??
  asNonEmptyString(metadata.description);

export const buildPreviewImageEntry = (
  image: PreviewImage | null
): PreviewImage | null => {
  if (!image?.url) {
    return null;
  }

  if (image.type) {
    return { url: image.url, type: image.type };
  }

  return { url: image.url };
};

export const resolveOpenGraphImage = (
  preview: LinkPreviewResponse
): PreviewImage | null => {
  const primaryImage = preview.image;
  const fallbackImage = preview.images?.[0];
  const imageUrl =
    asNonEmptyString(primaryImage?.url) ??
    asNonEmptyString(primaryImage?.secureUrl) ??
    asNonEmptyString(fallbackImage?.url) ??
    asNonEmptyString(fallbackImage?.secureUrl);
  if (!imageUrl) {
    return null;
  }

  const imageType =
    asNonEmptyString(primaryImage?.type) ??
    asNonEmptyString(fallbackImage?.type);

  if (imageType) {
    return {
      url: normalizeMediaUrl(imageUrl),
      type: imageType,
    };
  }

  return {
    url: normalizeMediaUrl(imageUrl),
  };
};

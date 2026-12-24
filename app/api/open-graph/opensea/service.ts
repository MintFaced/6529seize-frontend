import type { PreviewPlan } from "@/app/api/open-graph/compound/service";
import { buildResponse } from "@/app/api/open-graph/utils";
import { getAlchemyApiKey } from "@/config/alchemyEnv";
import { matchesDomainOrSubdomain } from "@/lib/url/domains";
import type { LinkPreviewResponse } from "@/services/api/link-preview-api";
import {
  OPEN_SEA_IMAGE_CANDIDATE_SOURCES,
  asNonEmptyString,
  createRequestId,
  truncateForLog,
} from "./shared";
import { fetchNftMetadata } from "./alchemy";
import {
  ALCHEMY_NETWORK_BY_CHAIN,
  buildPreviewImageEntry,
  resolveAlchemyImage,
  resolveNftDescription,
  resolveNftTitle,
  resolveOpenGraphImage,
  resolveTokenUriFallbackImage,
} from "./nftPreview";
import type {
  AlchemyNftMetadata,
  CreateOpenSeaPlanDeps,
  OpenSeaContext,
  OpenSeaFallbackReason,
  OpenSeaMetadataFetchResult,
  OpenSeaPreviewBuildResult,
} from "./shared";

const OPENSEA_CACHE_TTL_MS = 5 * 60 * 1000;
const OPENSEA_HOST = "opensea.io";
const OPENSEA_ITEM_PATH_PATTERN =
  /^\/item\/([^/]+)\/(0x[a-f0-9]{40})\/([^/?#]+)\/?$/i;
const OPENSEA_ASSET_PATH_PATTERN =
  /^\/assets\/([^/]+)\/(0x[a-f0-9]{40})\/([^/?#]+)\/?$/i;

const logFallback = (
  requestId: string,
  requestUrl: URL,
  reason: OpenSeaFallbackReason,
  details?: Record<string, unknown>
): void => {
  if (reason === "no_image_candidate") {
    return;
  }

  console.warn(
    `[open-graph:opensea:${requestId}] Unable to resolve OpenSea media (${reason}); returning non-OG preview`,
    {
      requestUrl: requestUrl.toString(),
      reason,
      ...details,
    }
  );
};

const extractOpenSeaContext = (url: URL): OpenSeaContext | null => {
  if (!matchesDomainOrSubdomain(url.hostname.toLowerCase(), OPENSEA_HOST)) {
    return null;
  }

  const itemMatch = OPENSEA_ITEM_PATH_PATTERN.exec(url.pathname);
  if (itemMatch) {
    const chainSegment = itemMatch[1]?.trim().toLowerCase();
    const contractAddress = itemMatch[2]?.trim();
    const tokenId = itemMatch[3]?.trim();

    if (!chainSegment || !contractAddress || !tokenId) {
      return null;
    }

    return {
      chainSegment,
      contractAddress,
      tokenId,
    };
  }

  const assetMatch = OPENSEA_ASSET_PATH_PATTERN.exec(url.pathname);
  if (!assetMatch) {
    return null;
  }

  const chainSegment = assetMatch[1]?.trim().toLowerCase();
  const contractAddress = assetMatch[2]?.trim();
  const tokenId = assetMatch[3]?.trim();

  if (!chainSegment || !contractAddress || !tokenId) {
    return null;
  }

  return {
    chainSegment,
    contractAddress,
    tokenId,
  };
};

const isBlockedMarketplaceOverlayUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();

    const isOpenSeaWebHost =
      matchesDomainOrSubdomain(host, "opensea.io") ||
      matchesDomainOrSubdomain(host, "testnets.opensea.io");
    return isOpenSeaWebHost && path.includes("opengraph");
  } catch {
    return false;
  }
};

const buildOpenSeaPreviewPayload = (
  requestUrl: URL,
  context: OpenSeaContext,
  metadata: AlchemyNftMetadata | undefined,
  image: { url: string; type?: string | undefined } | null
): LinkPreviewResponse => {
  const title = metadata
    ? resolveNftTitle(metadata, context.tokenId)
    : `NFT #${context.tokenId}`;
  const description = metadata ? resolveNftDescription(metadata) : undefined;
  const imageEntry = buildPreviewImageEntry(image);

  return {
    type: "opensea.nft",
    requestUrl: requestUrl.toString(),
    url: requestUrl.toString(),
    title,
    description,
    siteName: "OpenSea",
    mediaType: "website",
    contentType: null,
    image: imageEntry,
    images: imageEntry ? [imageEntry] : [],
  };
};

async function buildOpenSeaOpenGraphFallbackPreview(
  requestUrl: URL,
  context: OpenSeaContext,
  deps: CreateOpenSeaPlanDeps,
  metadata?: AlchemyNftMetadata
): Promise<LinkPreviewResponse | null> {
  let htmlResult: Awaited<ReturnType<CreateOpenSeaPlanDeps["fetchHtml"]>>;
  try {
    htmlResult = await deps.fetchHtml(requestUrl);
  } catch {
    return null;
  }

  let finalUrl: URL;
  try {
    finalUrl = new URL(htmlResult.finalUrl);
    await deps.assertPublicUrl(finalUrl);
  } catch {
    return null;
  }

  const openGraphPreview = buildResponse(
    finalUrl,
    htmlResult.html,
    htmlResult.contentType,
    htmlResult.finalUrl
  );

  const openGraphTitle = asNonEmptyString(openGraphPreview.title);
  const openGraphDescription = asNonEmptyString(openGraphPreview.description);
  const openGraphImageEntry = buildPreviewImageEntry(
    resolveOpenGraphImage(openGraphPreview)
  );
  if (!openGraphTitle && !openGraphDescription && !openGraphImageEntry) {
    return null;
  }

  const basePreview = buildOpenSeaPreviewPayload(
    requestUrl,
    context,
    metadata,
    null
  );

  return {
    ...basePreview,
    url: asNonEmptyString(openGraphPreview.url) ?? basePreview.url,
    title: openGraphTitle ?? basePreview.title,
    description: openGraphDescription ?? basePreview.description,
    contentType: openGraphPreview.contentType ?? basePreview.contentType,
    image: openGraphImageEntry ?? basePreview.image,
    images: openGraphImageEntry ? [openGraphImageEntry] : basePreview.images,
  };
}

async function fetchOpenSeaNftMetadata(
  context: OpenSeaContext
): Promise<OpenSeaMetadataFetchResult> {
  return fetchNftMetadata(
    ALCHEMY_NETWORK_BY_CHAIN[context.chainSegment],
    context.contractAddress,
    context.tokenId,
    getAlchemyApiKey
  );
}

async function buildOpenSeaPreview(
  requestUrl: URL,
  context: OpenSeaContext,
  deps: CreateOpenSeaPlanDeps
): Promise<OpenSeaPreviewBuildResult> {
  try {
    const metadataResult = await fetchOpenSeaNftMetadata(context);
    if (metadataResult.kind === "fallback") {
      const openGraphFallbackPreview =
        await buildOpenSeaOpenGraphFallbackPreview(requestUrl, context, deps);

      return {
        kind: "fallback",
        reason: metadataResult.reason,
        details: {
          network: metadataResult.network,
          requestedTokenId: metadataResult.requestedTokenId,
          status: metadataResult.status,
          errorMessage: metadataResult.errorMessage,
        },
        preview: openGraphFallbackPreview ?? undefined,
      };
    }

    const metadata = metadataResult.metadata;
    const resolvedImage = resolveAlchemyImage(metadata);
    if (!resolvedImage) {
      const tokenUriFallback = await resolveTokenUriFallbackImage(
        metadata,
        context.tokenId,
        deps.fetchTokenMetadata,
        isBlockedMarketplaceOverlayUrl
      );
      if (tokenUriFallback) {
        return {
          kind: "success",
          preview: buildOpenSeaPreviewPayload(requestUrl, context, metadata, {
            url: tokenUriFallback.url,
          }),
        };
      }

      const openGraphFallbackPreview =
        await buildOpenSeaOpenGraphFallbackPreview(
          requestUrl,
          context,
          deps,
          metadata
        );

      return {
        kind: "fallback",
        reason: "no_image_candidate",
        details: {
          candidatesChecked: OPEN_SEA_IMAGE_CANDIDATE_SOURCES,
          requestedTokenId: metadataResult.requestedTokenId,
          payloadTopLevelKeys: metadataResult.payloadTopLevelKeys,
        },
        preview:
          openGraphFallbackPreview ??
          buildOpenSeaPreviewPayload(requestUrl, context, metadata, null),
      };
    }

    if (isBlockedMarketplaceOverlayUrl(resolvedImage.url)) {
      const openGraphFallbackPreview =
        await buildOpenSeaOpenGraphFallbackPreview(
          requestUrl,
          context,
          deps,
          metadata
        );

      return {
        kind: "fallback",
        reason: "no_image_candidate",
        details: {
          blockedImageUrl: truncateForLog(resolvedImage.url),
          blockedImageSource: resolvedImage.source,
        },
        preview:
          openGraphFallbackPreview ??
          buildOpenSeaPreviewPayload(requestUrl, context, metadata, null),
      };
    }

    const imageType = asNonEmptyString(metadata.image?.contentType);
    return {
      kind: "success",
      preview: buildOpenSeaPreviewPayload(requestUrl, context, metadata, {
        url: resolvedImage.url,
        type: imageType,
      }),
    };
  } catch (error) {
    return {
      kind: "fallback",
      reason: "unexpected_error",
      details: {
        errorMessage: error instanceof Error ? error.message : "unknown",
      },
    };
  }
}

export function createOpenSeaPlan(
  url: URL,
  deps: CreateOpenSeaPlanDeps
): PreviewPlan | null {
  const requestContext = extractOpenSeaContext(url);
  if (!requestContext) {
    return null;
  }

  return {
    cacheKey: `opensea:nft:v3:${url.toString()}`,
    execute: async () => {
      const requestId = createRequestId();
      const openSeaPreview = await buildOpenSeaPreview(
        url,
        requestContext,
        deps
      );
      if (openSeaPreview.kind === "success") {
        return { data: openSeaPreview.preview, ttl: OPENSEA_CACHE_TTL_MS };
      }

      logFallback(
        requestId,
        url,
        openSeaPreview.reason,
        openSeaPreview.details
      );
      if (openSeaPreview.preview) {
        return { data: openSeaPreview.preview, ttl: OPENSEA_CACHE_TTL_MS };
      }
      const fallbackPreview = buildOpenSeaPreviewPayload(
        url,
        requestContext,
        undefined,
        null
      );
      return { data: fallbackPreview, ttl: OPENSEA_CACHE_TTL_MS };
    },
  };
}

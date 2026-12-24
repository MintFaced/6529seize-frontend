import type { PreviewPlan } from "@/app/api/open-graph/compound/service";
import { buildResponse } from "@/app/api/open-graph/utils";
import { getAlchemyApiKey } from "@/config/alchemyEnv";
import { matchesDomainOrSubdomain } from "@/lib/url/domains";
import type { LinkPreviewResponse } from "@/services/api/link-preview-api";
import { fetchNftMetadata } from "../opensea/alchemy";
import {
  ALCHEMY_NETWORK_BY_CHAIN,
  buildPreviewImageEntry,
  resolveAlchemyImage,
  resolveNftDescription,
  resolveNftTitle,
  resolveOpenGraphImage,
  resolveTokenUriFallbackImage,
} from "../opensea/nftPreview";
import {
  OPEN_SEA_IMAGE_CANDIDATE_SOURCES,
  asNonEmptyString,
  createRequestId,
} from "../opensea/shared";
import type { AlchemyNftMetadata } from "../opensea/shared";

const TRANSIENT_CACHE_TTL_MS = 5 * 60 * 1000;
const TRANSIENT_HOST = "transient.xyz";
const TRANSIENT_NFT_PATH_PATTERN =
  /^\/nfts\/([^/]+)\/(0x[a-f0-9]{40})\/([^/?#]+)\/?$/i;

type FetchHtmlResult = {
  readonly html: string;
  readonly contentType: string | null;
  readonly finalUrl: string;
};

interface CreateTransientPlanDeps {
  readonly fetchHtml: (url: URL) => Promise<FetchHtmlResult>;
  readonly assertPublicUrl: (url: URL) => Promise<void>;
  readonly fetchTokenMetadata: (url: URL) => Promise<unknown>;
}

type TransientContext = {
  readonly chainSegment: string;
  readonly contractAddress: string;
  readonly tokenId: string;
};

type TransientFallbackReason =
  | "unsupported_chain"
  | "missing_api_key"
  | "alchemy_http_error"
  | "alchemy_json_error"
  | "no_image_candidate"
  | "unexpected_error";

type TransientMetadataFetchResult =
  | {
      readonly kind: "success";
      readonly metadata: AlchemyNftMetadata;
      readonly network: string;
      readonly requestedTokenId: string;
      readonly payloadTopLevelKeys: readonly string[];
    }
  | {
      readonly kind: "fallback";
      readonly reason: TransientFallbackReason;
      readonly network?: string | undefined;
      readonly status?: number | undefined;
      readonly requestedTokenId?: string | undefined;
      readonly errorMessage?: string | undefined;
    };

type TransientPreviewBuildResult =
  | { readonly kind: "success"; readonly preview: LinkPreviewResponse }
  | {
      readonly kind: "fallback";
      readonly reason: TransientFallbackReason;
      readonly details?: Record<string, unknown> | undefined;
      readonly preview?: LinkPreviewResponse | undefined;
    };

const logFallback = (
  requestId: string,
  requestUrl: URL,
  reason: TransientFallbackReason,
  details?: Record<string, unknown>
): void => {
  if (reason === "no_image_candidate") {
    return;
  }

  console.warn(
    `[open-graph:transient:${requestId}] Unable to resolve Transient media (${reason}); returning fallback preview`,
    {
      requestUrl: requestUrl.toString(),
      reason,
      ...details,
    }
  );
};

const extractTransientContext = (url: URL): TransientContext | null => {
  if (!matchesDomainOrSubdomain(url.hostname.toLowerCase(), TRANSIENT_HOST)) {
    return null;
  }

  const match = TRANSIENT_NFT_PATH_PATTERN.exec(url.pathname);
  if (!match) {
    return null;
  }

  const chainSegment = match[1]?.trim().toLowerCase();
  const contractAddress = match[2]?.trim();
  const tokenId = match[3]?.trim();

  if (!chainSegment || !contractAddress || !tokenId) {
    return null;
  }

  return {
    chainSegment,
    contractAddress,
    tokenId,
  };
};

const buildTransientPreviewPayload = (
  requestUrl: URL,
  context: TransientContext,
  metadata: AlchemyNftMetadata | undefined,
  image: { url: string; type?: string | undefined } | null
): LinkPreviewResponse => {
  const title = metadata
    ? resolveNftTitle(metadata, context.tokenId)
    : `NFT #${context.tokenId}`;
  const description = metadata ? resolveNftDescription(metadata) : undefined;
  const imageEntry = buildPreviewImageEntry(image);

  return {
    type: "transient.nft",
    requestUrl: requestUrl.toString(),
    url: requestUrl.toString(),
    title,
    description,
    siteName: "Transient Labs",
    mediaType: "website",
    contentType: null,
    image: imageEntry,
    images: imageEntry ? [imageEntry] : [],
  };
};

async function buildTransientOpenGraphFallbackPreview(
  requestUrl: URL,
  context: TransientContext,
  deps: CreateTransientPlanDeps,
  metadata?: AlchemyNftMetadata
): Promise<LinkPreviewResponse | null> {
  let htmlResult: Awaited<ReturnType<CreateTransientPlanDeps["fetchHtml"]>>;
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

  const basePreview = buildTransientPreviewPayload(
    requestUrl,
    context,
    metadata,
    null
  );
  const preferAlchemyText = metadata !== undefined;

  return {
    ...basePreview,
    url: asNonEmptyString(openGraphPreview.url) ?? basePreview.url,
    title: preferAlchemyText
      ? basePreview.title
      : (openGraphTitle ?? basePreview.title),
    description: preferAlchemyText
      ? (basePreview.description ?? openGraphDescription)
      : (openGraphDescription ?? basePreview.description),
    contentType: openGraphPreview.contentType ?? basePreview.contentType,
    image: openGraphImageEntry ?? basePreview.image,
    images: openGraphImageEntry ? [openGraphImageEntry] : basePreview.images,
  };
}

async function fetchTransientNftMetadata(
  context: TransientContext
): Promise<TransientMetadataFetchResult> {
  return fetchNftMetadata(
    ALCHEMY_NETWORK_BY_CHAIN[context.chainSegment],
    context.contractAddress,
    context.tokenId,
    getAlchemyApiKey
  );
}

async function buildTransientPreview(
  requestUrl: URL,
  context: TransientContext,
  deps: CreateTransientPlanDeps
): Promise<TransientPreviewBuildResult> {
  try {
    const metadataResult = await fetchTransientNftMetadata(context);
    if (metadataResult.kind === "fallback") {
      const openGraphFallbackPreview =
        await buildTransientOpenGraphFallbackPreview(requestUrl, context, deps);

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
        deps.fetchTokenMetadata
      );
      if (tokenUriFallback) {
        return {
          kind: "success",
          preview: buildTransientPreviewPayload(requestUrl, context, metadata, {
            url: tokenUriFallback.url,
          }),
        };
      }

      const openGraphFallbackPreview =
        await buildTransientOpenGraphFallbackPreview(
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
          buildTransientPreviewPayload(requestUrl, context, metadata, null),
      };
    }

    const imageType = asNonEmptyString(metadata.image?.contentType);
    return {
      kind: "success",
      preview: buildTransientPreviewPayload(requestUrl, context, metadata, {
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

export function createTransientPlan(
  url: URL,
  deps: CreateTransientPlanDeps
): PreviewPlan | null {
  const requestContext = extractTransientContext(url);
  if (!requestContext) {
    return null;
  }

  return {
    cacheKey: `transient:nft:v1:${url.toString()}`,
    execute: async () => {
      const requestId = createRequestId();
      const transientPreview = await buildTransientPreview(
        url,
        requestContext,
        deps
      );
      if (transientPreview.kind === "success") {
        return { data: transientPreview.preview, ttl: TRANSIENT_CACHE_TTL_MS };
      }

      logFallback(
        requestId,
        url,
        transientPreview.reason,
        transientPreview.details
      );
      if (transientPreview.preview) {
        return { data: transientPreview.preview, ttl: TRANSIENT_CACHE_TTL_MS };
      }
      const fallbackPreview = buildTransientPreviewPayload(
        url,
        requestContext,
        undefined,
        null
      );
      return { data: fallbackPreview, ttl: TRANSIENT_CACHE_TTL_MS };
    },
  };
}

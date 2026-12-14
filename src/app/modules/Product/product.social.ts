import fs from 'fs/promises';
import path from 'path';
import httpStatus from 'http-status';
import config from '../../config';
import AppError from '../../errors/AppError';
import { Product } from './product.model';

export type FbCaptionLanguage = 'banglish' | 'bn' | 'en';

export interface GenerateCaptionInput {
  title: string;
  regularPrice: number;
  salePrice?: number | null;
  categoryName?: string;
  brandName?: string;
  warranty?: string;
  moq?: number;
  description?: string;
  specs?: string[];
  tags?: string[];
  slug?: string;
  language?: FbCaptionLanguage;
}

interface ResolvedPageAuth {
  pageId: string;
  pageName: string;
  pageAccessToken: string;
}

function buildProductUrl(slugOrTitle: string): string {
  const base = config.storefront_url.replace(/\/+$/, '');
  const slug = slugOrTitle
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base}/product/${slug || 'shop'}`;
}

function buildFallbackCaption(input: GenerateCaptionInput): string {
  const lang = input.language || 'banglish';
  const regular = Number(input.regularPrice || 0);
  const sale =
    typeof input.salePrice === 'number' &&
    input.salePrice > 0 &&
    input.salePrice < regular
      ? input.salePrice
      : undefined;
  const discountPct = sale
    ? Math.round(((regular - sale) / regular) * 100)
    : 0;
  const productUrl = buildProductUrl(input.slug || input.title);
  const specsLine =
    input.specs && input.specs.length > 0
      ? input.specs.slice(0, 3).map((s) => `✅ ${s}`).join('\n')
      : `✅ ${input.warranty || '1 Year Official Warranty'}`;

  if (lang === 'bn') {
    const priceLine = sale
      ? `💥 অফার মূল্য: $${sale.toFixed(2)} (${discountPct}% ছাড়! আগের দাম $${regular.toFixed(2)})`
      : `💰 মূল্য: $${regular.toFixed(2)}`;
    return [
      `🔥 নতুন কালেকশন: ${input.title}`,
      input.brandName ? `🏷️ ব্র্যান্ড: ${input.brandName}` : '',
      priceLine,
      '',
      specsLine,
      input.moq && input.moq > 1 ? `📦 ন্যূনতম অর্ডার (MOQ): ${input.moq} পিস` : '',
      '',
      `🛒 এখনই অর্ডার করুন 👉 ${productUrl}`,
      `#ElectroStore #TechBD #Electronics #GadgetOffer`,
    ]
      .filter((line) => line !== undefined && line !== '')
      .join('\n');
  }

  if (lang === 'en') {
    const priceLine = sale
      ? `🔥 Special Offer: $${sale.toFixed(2)} (${discountPct}% OFF — Regular $${regular.toFixed(2)})`
      : `💰 Price: $${regular.toFixed(2)}`;
    return [
      `✨ Now Available at Electro: ${input.title}`,
      priceLine,
      '',
      specsLine,
      `🛡️ ${input.warranty || '1 Year Official'} • Verified Official Store`,
      '',
      `🛒 Shop Now 👉 ${productUrl}`,
      `#ElectroStore #TechDeals #Gadgets #SmartTech`,
    ]
      .filter((line) => line !== undefined && line !== '')
      .join('\n');
  }

  const priceLine = sale
    ? `💥 Offer Price: $${sale.toFixed(2)} (${discountPct}% OFF! Regular $${regular.toFixed(2)})`
    : `💰 Price: $${regular.toFixed(2)}`;
  return [
    `🔥 New Arrival at Electro: ${input.title}!`,
    priceLine,
    '',
    specsLine,
    `🛡️ Warranty: ${input.warranty || '1 Year Official'}`,
    '',
    `🛒 Order korte click korun 👉 ${productUrl}`,
    `#ElectroStore #TechBangladesh #GadgetDeals #Electronics`,
  ]
    .filter((line) => line !== undefined && line !== '')
    .join('\n');
}

export async function generateFacebookCaptionWithGemini(
  input: GenerateCaptionInput,
): Promise<{
  caption: string;
  language: FbCaptionLanguage;
  provider: 'gemini' | 'template';
}> {
  const language: FbCaptionLanguage = input.language || 'banglish';
  const productUrl = buildProductUrl(input.slug || input.title);
  const regular = Number(input.regularPrice || 0);
  const sale =
    typeof input.salePrice === 'number' &&
    input.salePrice > 0 &&
    input.salePrice < regular
      ? input.salePrice
      : undefined;

  if (!config.gemini.api_key) {
    return {
      caption: buildFallbackCaption({ ...input, language }),
      language,
      provider: 'template',
    };
  }

  const languageInstruction =
    language === 'bn'
      ? 'Write the Facebook post completely in natural, engaging Bengali (বাংলা script), keeping model names, warranty numbers, and prices clear.'
      : language === 'en'
        ? 'Write the Facebook post in crisp, engaging English suitable for an electronics e-commerce brand page.'
        : 'Write the Facebook post in popular Bangladeshi e-commerce Banglish style (natural mix of friendly conversational Bengali written in English letters + English product terms, e.g., "Best deal paben ekhon... Order korte ekhon-e visit korun").';

  const prompt = [
    'You are a high-converting social media copywriter for Electro E-Commerce Store.',
    languageInstruction,
    'Include:',
    '1) A scroll-stopping opening hook with emoji',
    '2) Price & discount highlight if sale price exists',
    '3) 2-3 bullet highlights (specs, warranty, MOQ if > 1)',
    `4) Clear Call-to-Action with exact product URL: ${productUrl}`,
    '5) 4-5 relevant hashtags at the bottom.',
    'Keep the full caption under 160 words. Do NOT use markdown formatting such as **bold** or *italic*; use plain text and emojis only. Return ONLY the complete, ready-to-publish Facebook caption text.',
    '',
    `Product Title: ${input.title}`,
    `Category: ${input.categoryName || 'Electronics'}`,
    `Brand: ${input.brandName || 'Electro'}`,
    `Regular Price: $${regular.toFixed(2)}`,
    sale ? `Sale Price: $${sale.toFixed(2)}` : 'Sale Price: None',
    `Warranty: ${input.warranty || '1 Year Official'}`,
    `MOQ: ${input.moq || 1}`,
    `Description: ${input.description || 'High performance genuine electronics product.'}`,
    `Specs: ${(input.specs || []).join('; ') || 'Official Genuine Quality'}`,
    `Tags: ${(input.tags || []).join(', ')}`,
  ].join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.gemini.model}:generateContent?key=${config.gemini.api_key}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        candidates?: Array<{
          finishReason?: string;
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const candidate = json.candidates?.[0];
      const rawText = candidate?.content?.parts?.[0]?.text
        ?.replace(/\*\*/g, '')
        ?.trim();
      if (rawText && candidate?.finishReason !== 'MAX_TOKENS') {
        return { caption: rawText, language, provider: 'gemini' };
      }
    }
  } catch {
    // Fallback cleanly to deterministic copy when Gemini is unreachable
  }

  return {
    caption: buildFallbackCaption({ ...input, language }),
    language,
    provider: 'template',
  };
}

export async function resolveFacebookPageAuth(): Promise<ResolvedPageAuth> {
  const token = config.facebook.page_access_token.trim();
  const version = config.facebook.graph_version || 'v22.0';
  const configuredPageId = config.facebook.page_id.trim();

  if (!token) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'FB_PAGE_ACCESS_TOKEN is not configured in backend .env.',
    );
  }

  // 1. Check /me/accounts (works when token is a User Access Token with pages_show_list)
  const acctsRes = await fetch(
    `https://graph.facebook.com/${version}/me/accounts?fields=id,name,access_token,tasks&access_token=${encodeURIComponent(token)}`,
  );
  const acctsJson = (await acctsRes.json()) as {
    data?: Array<{ id: string; name: string; access_token?: string }>;
    error?: { message?: string };
  };

  if (Array.isArray(acctsJson.data) && acctsJson.data.length > 0) {
    const matched =
      (configuredPageId &&
        acctsJson.data.find((p) => p.id === configuredPageId)) ||
      acctsJson.data[0];

    if (matched?.id && matched?.access_token) {
      return {
        pageId: matched.id,
        pageName: matched.name || 'Facebook Page',
        pageAccessToken: matched.access_token,
      };
    }
  }

  // 2. Check /me (without fields that don't exist on User nodes) and verify token type via debug_token when possible
  const meRes = await fetch(
    `https://graph.facebook.com/${version}/me?fields=id,name&access_token=${encodeURIComponent(token)}`,
  );
  const meJson = (await meRes.json()) as {
    id?: string;
    name?: string;
    error?: { message?: string };
  };

  if (meJson.error) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Facebook Graph API error: ${meJson.error.message || 'Invalid or expired access token.'}`,
    );
  }

  // Check if token itself is a PAGE token via app debug_token or if a configured pageId responds cleanly
  let isPageToken = false;
  if (config.facebook.app_id && config.facebook.app_secret) {
    try {
      const appToken = `${config.facebook.app_id}|${config.facebook.app_secret}`;
      const dbgRes = await fetch(
        `https://graph.facebook.com/${version}/debug_token?input_token=${encodeURIComponent(token)}&access_token=${encodeURIComponent(appToken)}`,
      );
      const dbgJson = (await dbgRes.json()) as {
        data?: { type?: string };
      };
      if (dbgJson.data?.type === 'PAGE') {
        isPageToken = true;
      }
    } catch {
      // ignore debug_token network issues
    }
  }

  if (meJson.id && isPageToken) {
    return {
      pageId: configuredPageId || meJson.id,
      pageName: meJson.name || 'Facebook Page',
      pageAccessToken: token,
    };
  }

  throw new AppError(
    httpStatus.BAD_REQUEST,
    `Token is valid for user "${meJson.name || 'Facebook User'}", but no Facebook Page is linked to this token yet. Please select a Facebook Page in Meta Graph API Explorer (User or Page dropdown -> Page Access Token) and update FB_PAGE_ACCESS_TOKEN / FB_PAGE_ID in backend .env.`,
  );
}

export async function getFacebookConnectionStatus() {
  try {
    const page = await resolveFacebookPageAuth();
    return {
      connected: true,
      pageId: page.pageId,
      pageName: page.pageName,
      message: `Connected to Facebook Page "${page.pageName}" (${page.pageId}).`,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Facebook Page is not connected.';
    return {
      connected: false,
      message,
    };
  }
}

async function resolveProductImageAsset(frontImage?: string): Promise<{
  buffer?: Buffer;
  mimeType?: string;
  filename?: string;
  remoteUrl?: string;
}> {
  const raw = (frontImage || '').trim();
  if (!raw) return {};

  // 1. Base64 data URI uploaded locally
  const dataUriMatch = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/i);
  if (dataUriMatch) {
    const mimeType = dataUriMatch[1].toLowerCase();
    const ext = mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
    return {
      buffer: Buffer.from(dataUriMatch[2], 'base64'),
      mimeType,
      filename: `product.${ext}`,
    };
  }

  // 2. Relative storefront asset path (e.g. /images/digic-home7/l4-front.jpg)
  if (raw.startsWith('/')) {
    const rel = raw.replace(/^\/+/, '');
    const candidateDiskPaths = [
      path.resolve(process.cwd(), '..', 'e-commerce-hub-frontend', 'public', rel),
      path.resolve(process.cwd(), 'public', rel),
    ];
    for (const filePath of candidateDiskPaths) {
      try {
        const buffer = await fs.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase().replace('.', '') || 'jpg';
        const mimeType =
          ext === 'png'
            ? 'image/png'
            : ext === 'webp'
              ? 'image/webp'
              : 'image/jpeg';
        return { buffer, mimeType, filename: path.basename(filePath) };
      } catch {
        // try next location
      }
    }

    const remoteCandidate = `${config.storefront_url.replace(/\/+$/, '')}${raw}`;
    try {
      const imgRes = await fetch(remoteCandidate);
      const ct = imgRes.headers.get('content-type') || '';
      if (imgRes.ok && ct.startsWith('image/')) {
        const ab = await imgRes.arrayBuffer();
        return {
          buffer: Buffer.from(ab),
          mimeType: ct.split(';')[0].trim(),
          filename: path.basename(raw) || 'product.jpg',
          remoteUrl: remoteCandidate,
        };
      }
    } catch {
      // ignore fetch error
    }
    return { remoteUrl: remoteCandidate };
  }

  // 3. Public HTTP/HTTPS URL (Cloudinary or external CDN)
  if (/^https?:\/\//i.test(raw)) {
    try {
      const imgRes = await fetch(raw, {
        headers: { 'User-Agent': 'ElectroStoreBot/1.0' },
      });
      const ct = imgRes.headers.get('content-type') || '';
      if (imgRes.ok && ct.startsWith('image/')) {
        const ab = await imgRes.arrayBuffer();
        return {
          buffer: Buffer.from(ab),
          mimeType: ct.split(';')[0].trim(),
          filename: 'product.jpg',
          remoteUrl: raw,
        };
      }
    } catch {
      // fallback to remoteUrl string
    }
    return { remoteUrl: raw };
  }

  return {};
}

export async function publishProductToFacebookPage(params: {
  productId: string;
  caption?: string;
  language?: FbCaptionLanguage;
}) {
  const product = await Product.findOne({
    _id: params.productId,
    isDeleted: false,
  })
    .populate('category', 'name')
    .populate('brand', 'name');

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }

  const page = await resolveFacebookPageAuth();
  const version = config.facebook.graph_version || 'v22.0';
  const catDoc = product.category as unknown as { name?: string };
  const brandDoc = product.brand as unknown as { name?: string };

  let finalCaption = (params.caption || '').trim();
  if (!finalCaption) {
    const generated = await generateFacebookCaptionWithGemini({
      title: product.title,
      regularPrice: product.regularPrice,
      salePrice: product.salePrice,
      categoryName: catDoc?.name,
      brandName: brandDoc?.name,
      warranty: product.warranty,
      moq: product.moq,
      description: product.description,
      specs: product.specs,
      tags: product.tags,
      slug: product.slug,
      language: params.language || 'banglish',
    });
    finalCaption = generated.caption;
  }

  const productUrl = buildProductUrl(product.slug || product.title);
  const imageAsset = await resolveProductImageAsset(product.frontImage);
  const canPostPhoto = Boolean(imageAsset.buffer || imageAsset.remoteUrl);

  const endpoint = canPostPhoto
    ? `https://graph.facebook.com/${version}/${page.pageId}/photos`
    : `https://graph.facebook.com/${version}/${page.pageId}/feed`;

  let fbRes: Response;
  if (imageAsset.buffer) {
    const formData = new FormData();
    formData.append('access_token', page.pageAccessToken);
    formData.append('caption', finalCaption);
    formData.append(
      'source',
      new Blob([new Uint8Array(imageAsset.buffer)], {
        type: imageAsset.mimeType || 'image/jpeg',
      }),
      imageAsset.filename || 'product.jpg',
    );
    fbRes = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });
  } else if (imageAsset.remoteUrl) {
    const bodyParams = new URLSearchParams();
    bodyParams.set('access_token', page.pageAccessToken);
    bodyParams.set('url', imageAsset.remoteUrl);
    bodyParams.set('caption', finalCaption);
    fbRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams.toString(),
    });
  } else {
    const bodyParams = new URLSearchParams();
    bodyParams.set('access_token', page.pageAccessToken);
    bodyParams.set('message', finalCaption);
    bodyParams.set('link', productUrl);
    fbRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams.toString(),
    });
  }

  const fbJson = (await fbRes.json()) as {
    id?: string;
    post_id?: string;
    error?: { message?: string; code?: number };
  };

  if (!fbRes.ok || fbJson.error) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      fbJson.error?.message ||
        'Facebook Graph API rejected the post. Verify Page permissions and App Mode.',
    );
  }

  const fbPostId = fbJson.post_id || fbJson.id || '';
  const fbPostUrl = fbPostId ? `https://www.facebook.com/${fbPostId}` : '';
  const fbPostedAt = new Date();

  const updated = await Product.findByIdAndUpdate(
    product._id,
    {
      fbPostId,
      fbPostUrl,
      fbPostedAt,
      fbLastCaption: finalCaption,
    },
    { new: true },
  )
    .populate('category', 'name slug image')
    .populate('brand', 'name slug logo');

  return {
    product: updated,
    fbPostId,
    fbPostUrl,
    fbPostedAt,
    caption: finalCaption,
    pageName: page.pageName,
    usedPhotoPost: canPostPhoto,
  };
}

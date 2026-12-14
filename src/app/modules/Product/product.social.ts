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
    'Keep the full caption under 160 words. Return ONLY the ready-to-publish Facebook caption text without markdown fences or explanations.',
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
          maxOutputTokens: 450,
        },
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) {
        return { caption: text, language, provider: 'gemini' };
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
  const hasPublicImage = /^https:\/\//i.test(product.frontImage || '');

  const endpoint = hasPublicImage
    ? `https://graph.facebook.com/${version}/${page.pageId}/photos`
    : `https://graph.facebook.com/${version}/${page.pageId}/feed`;

  const bodyParams = new URLSearchParams();
  bodyParams.set('access_token', page.pageAccessToken);
  if (hasPublicImage) {
    bodyParams.set('url', product.frontImage);
    bodyParams.set('caption', finalCaption);
  } else {
    bodyParams.set('message', finalCaption);
    bodyParams.set('link', productUrl);
  }

  const fbRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: bodyParams.toString(),
  });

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
    usedPhotoPost: hasPublicImage,
  };
}

"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFacebookCaptionWithGemini = generateFacebookCaptionWithGemini;
exports.resolveFacebookPageAuth = resolveFacebookPageAuth;
exports.getFacebookConnectionStatus = getFacebookConnectionStatus;
exports.publishProductToFacebookPage = publishProductToFacebookPage;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const product_model_1 = require("./product.model");
function buildProductUrl(slugOrTitle) {
    const base = config_1.default.storefront_url.replace(/\/+$/, '');
    const slug = slugOrTitle
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '');
    return `${base}/product/${slug || 'shop'}`;
}
function buildFallbackCaption(input) {
    const lang = input.language || 'banglish';
    const regular = Number(input.regularPrice || 0);
    const sale = typeof input.salePrice === 'number' &&
        input.salePrice > 0 &&
        input.salePrice < regular
        ? input.salePrice
        : undefined;
    const discountPct = sale
        ? Math.round(((regular - sale) / regular) * 100)
        : 0;
    const productUrl = buildProductUrl(input.slug || input.title);
    const specsLine = input.specs && input.specs.length > 0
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
function generateFacebookCaptionWithGemini(input) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e, _f;
        const language = input.language || 'banglish';
        const productUrl = buildProductUrl(input.slug || input.title);
        const regular = Number(input.regularPrice || 0);
        const sale = typeof input.salePrice === 'number' &&
            input.salePrice > 0 &&
            input.salePrice < regular
            ? input.salePrice
            : undefined;
        if (!config_1.default.gemini.api_key) {
            return {
                caption: buildFallbackCaption(Object.assign(Object.assign({}, input), { language })),
                language,
                provider: 'template',
            };
        }
        const languageInstruction = language === 'bn'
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
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config_1.default.gemini.model}:generateContent?key=${config_1.default.gemini.api_key}`;
            const res = yield fetch(endpoint, {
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
                const json = (yield res.json());
                const candidate = (_a = json.candidates) === null || _a === void 0 ? void 0 : _a[0];
                const rawText = (_f = (_e = (_d = (_c = (_b = candidate === null || candidate === void 0 ? void 0 : candidate.content) === null || _b === void 0 ? void 0 : _b.parts) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.text) === null || _e === void 0 ? void 0 : _e.replace(/\*\*/g, '')) === null || _f === void 0 ? void 0 : _f.trim();
                if (rawText && (candidate === null || candidate === void 0 ? void 0 : candidate.finishReason) !== 'MAX_TOKENS') {
                    return { caption: rawText, language, provider: 'gemini' };
                }
            }
        }
        catch (_g) {
            // Fallback cleanly to deterministic copy when Gemini is unreachable
        }
        return {
            caption: buildFallbackCaption(Object.assign(Object.assign({}, input), { language })),
            language,
            provider: 'template',
        };
    });
}
function resolveFacebookPageAuth() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const token = config_1.default.facebook.page_access_token.trim();
        const version = config_1.default.facebook.graph_version || 'v22.0';
        const configuredPageId = config_1.default.facebook.page_id.trim();
        if (!token) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'FB_PAGE_ACCESS_TOKEN is not configured in backend .env.');
        }
        // 1. Check /me/accounts (works when token is a User Access Token with pages_show_list)
        const acctsRes = yield fetch(`https://graph.facebook.com/${version}/me/accounts?fields=id,name,access_token,tasks&access_token=${encodeURIComponent(token)}`);
        const acctsJson = (yield acctsRes.json());
        if (Array.isArray(acctsJson.data) && acctsJson.data.length > 0) {
            const matched = (configuredPageId &&
                acctsJson.data.find((p) => p.id === configuredPageId)) ||
                acctsJson.data[0];
            if ((matched === null || matched === void 0 ? void 0 : matched.id) && (matched === null || matched === void 0 ? void 0 : matched.access_token)) {
                return {
                    pageId: matched.id,
                    pageName: matched.name || 'Facebook Page',
                    pageAccessToken: matched.access_token,
                };
            }
        }
        // 2. Check /me (without fields that don't exist on User nodes) and verify token type via debug_token when possible
        const meRes = yield fetch(`https://graph.facebook.com/${version}/me?fields=id,name&access_token=${encodeURIComponent(token)}`);
        const meJson = (yield meRes.json());
        if (meJson.error) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Facebook Graph API error: ${meJson.error.message || 'Invalid or expired access token.'}`);
        }
        // Check if token itself is a PAGE token via app debug_token or if a configured pageId responds cleanly
        let isPageToken = false;
        if (config_1.default.facebook.app_id && config_1.default.facebook.app_secret) {
            try {
                const appToken = `${config_1.default.facebook.app_id}|${config_1.default.facebook.app_secret}`;
                const dbgRes = yield fetch(`https://graph.facebook.com/${version}/debug_token?input_token=${encodeURIComponent(token)}&access_token=${encodeURIComponent(appToken)}`);
                const dbgJson = (yield dbgRes.json());
                if (((_a = dbgJson.data) === null || _a === void 0 ? void 0 : _a.type) === 'PAGE') {
                    isPageToken = true;
                }
            }
            catch (_b) {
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
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Token is valid for user "${meJson.name || 'Facebook User'}", but no Facebook Page is linked to this token yet. Please select a Facebook Page in Meta Graph API Explorer (User or Page dropdown -> Page Access Token) and update FB_PAGE_ACCESS_TOKEN / FB_PAGE_ID in backend .env.`);
    });
}
function getFacebookConnectionStatus() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = yield resolveFacebookPageAuth();
            return {
                connected: true,
                pageId: page.pageId,
                pageName: page.pageName,
                message: `Connected to Facebook Page "${page.pageName}" (${page.pageId}).`,
            };
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Facebook Page is not connected.';
            return {
                connected: false,
                message,
            };
        }
    });
}
function resolveProductImageAsset(frontImage) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const raw = (frontImage || '').trim();
        if (!raw)
            return {};
        // 1. Base64 data URI uploaded locally
        const dataUriMatch = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/i);
        if (dataUriMatch) {
            const mimeType = dataUriMatch[1].toLowerCase();
            const ext = ((_a = mimeType.split('/')[1]) === null || _a === void 0 ? void 0 : _a.replace('jpeg', 'jpg')) || 'jpg';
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
                path_1.default.resolve(process.cwd(), '..', 'e-commerce-hub-frontend', 'public', rel),
                path_1.default.resolve(process.cwd(), 'public', rel),
            ];
            for (const filePath of candidateDiskPaths) {
                try {
                    const buffer = yield promises_1.default.readFile(filePath);
                    const ext = path_1.default.extname(filePath).toLowerCase().replace('.', '') || 'jpg';
                    const mimeType = ext === 'png'
                        ? 'image/png'
                        : ext === 'webp'
                            ? 'image/webp'
                            : 'image/jpeg';
                    return { buffer, mimeType, filename: path_1.default.basename(filePath) };
                }
                catch (_b) {
                    // try next location
                }
            }
            const remoteCandidate = `${config_1.default.storefront_url.replace(/\/+$/, '')}${raw}`;
            try {
                const imgRes = yield fetch(remoteCandidate);
                const ct = imgRes.headers.get('content-type') || '';
                if (imgRes.ok && ct.startsWith('image/')) {
                    const ab = yield imgRes.arrayBuffer();
                    return {
                        buffer: Buffer.from(ab),
                        mimeType: ct.split(';')[0].trim(),
                        filename: path_1.default.basename(raw) || 'product.jpg',
                        remoteUrl: remoteCandidate,
                    };
                }
            }
            catch (_c) {
                // ignore fetch error
            }
            return { remoteUrl: remoteCandidate };
        }
        // 3. Public HTTP/HTTPS URL (Cloudinary or external CDN)
        if (/^https?:\/\//i.test(raw)) {
            try {
                const imgRes = yield fetch(raw, {
                    headers: { 'User-Agent': 'ElectroStoreBot/1.0' },
                });
                const ct = imgRes.headers.get('content-type') || '';
                if (imgRes.ok && ct.startsWith('image/')) {
                    const ab = yield imgRes.arrayBuffer();
                    return {
                        buffer: Buffer.from(ab),
                        mimeType: ct.split(';')[0].trim(),
                        filename: 'product.jpg',
                        remoteUrl: raw,
                    };
                }
            }
            catch (_d) {
                // fallback to remoteUrl string
            }
            return { remoteUrl: raw };
        }
        return {};
    });
}
function publishProductToFacebookPage(params) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const product = yield product_model_1.Product.findOne({
            _id: params.productId,
            isDeleted: false,
        })
            .populate('category', 'name')
            .populate('brand', 'name');
        if (!product) {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
        }
        const page = yield resolveFacebookPageAuth();
        const version = config_1.default.facebook.graph_version || 'v22.0';
        const catDoc = product.category;
        const brandDoc = product.brand;
        let finalCaption = (params.caption || '').trim();
        if (!finalCaption) {
            const generated = yield generateFacebookCaptionWithGemini({
                title: product.title,
                regularPrice: product.regularPrice,
                salePrice: product.salePrice,
                categoryName: catDoc === null || catDoc === void 0 ? void 0 : catDoc.name,
                brandName: brandDoc === null || brandDoc === void 0 ? void 0 : brandDoc.name,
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
        const imageAsset = yield resolveProductImageAsset(product.frontImage);
        const canPostPhoto = Boolean(imageAsset.buffer || imageAsset.remoteUrl);
        const endpoint = canPostPhoto
            ? `https://graph.facebook.com/${version}/${page.pageId}/photos`
            : `https://graph.facebook.com/${version}/${page.pageId}/feed`;
        let fbRes;
        if (imageAsset.buffer) {
            const formData = new FormData();
            formData.append('access_token', page.pageAccessToken);
            formData.append('caption', finalCaption);
            formData.append('source', new Blob([new Uint8Array(imageAsset.buffer)], {
                type: imageAsset.mimeType || 'image/jpeg',
            }), imageAsset.filename || 'product.jpg');
            fbRes = yield fetch(endpoint, {
                method: 'POST',
                body: formData,
            });
        }
        else if (imageAsset.remoteUrl) {
            const bodyParams = new URLSearchParams();
            bodyParams.set('access_token', page.pageAccessToken);
            bodyParams.set('url', imageAsset.remoteUrl);
            bodyParams.set('caption', finalCaption);
            fbRes = yield fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: bodyParams.toString(),
            });
        }
        else {
            const bodyParams = new URLSearchParams();
            bodyParams.set('access_token', page.pageAccessToken);
            bodyParams.set('message', finalCaption);
            bodyParams.set('link', productUrl);
            fbRes = yield fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: bodyParams.toString(),
            });
        }
        const fbJson = (yield fbRes.json());
        if (!fbRes.ok || fbJson.error) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, ((_a = fbJson.error) === null || _a === void 0 ? void 0 : _a.message) ||
                'Facebook Graph API rejected the post. Verify Page permissions and App Mode.');
        }
        const fbPostId = fbJson.post_id || fbJson.id || '';
        const fbPostUrl = fbPostId ? `https://www.facebook.com/${fbPostId}` : '';
        const fbPostedAt = new Date();
        const updated = yield product_model_1.Product.findByIdAndUpdate(product._id, {
            fbPostId,
            fbPostUrl,
            fbPostedAt,
            fbLastCaption: finalCaption,
        }, { new: true })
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
    });
}

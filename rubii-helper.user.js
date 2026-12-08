// ==UserScript==
// @name         Rubii小助手ᗜ×ᗜ
// @namespace    local.choyi.rubii.helper
// @version      3.0.1
// @author       Choyi
// @description  Rubii 多账号管理与每日静默签到、角色总览与选模型一键SayHi、按作者与角色三层整理、网页当前页快藏、官方收藏夹管理与历史存档整理。作者 Choyi，禁止二传二改，仅限交流学习使用。
// @updateURL    https://raw.githubusercontent.com/QiaoRin/rubii-helper-Choyi/main/rubii-helper.user.js
// @downloadURL  https://raw.githubusercontent.com/QiaoRin/rubii-helper-Choyi/main/rubii-helper.user.js
// @match        https://rubii.ai/*
// @grant        unsafeWindow
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @connect      raw.githubusercontent.com
// @run-at       document-start
// @noframes
// ==/UserScript==
// 作者：Choyi | 禁止二传二改，仅限交流学习使用
(function(){'use strict';const W=typeof unsafeWindow!=='undefined'?unsafeWindow:window;const ORIGIN='https://rubii.ai';const EXPLORE_URL='https://rubii.ai/zh/explore';const CDN_ORIGIN='https://cdn.rubii.ai';const HOOK_FLAG='__rbhNetworkHookedV301';const BRIDGE_EVENT_TYPE='__RBH_PAGE_BRIDGE_V301__';const _RBH_SIG_CODES=[67,104,111,121,105,32,40,101,101,41];const _RBH_NS_CODES=[101,101,45,99,104,111,121,105,45,114,117,98,105,105];const RAW_VERSION=(typeof GM_info!=='undefined'&&GM_info&&GM_info.script&&GM_info.script.version)?String(GM_info.script.version):'3.0.1';const DISPLAY_VERSION=`v${RAW_VERSION.replace(/^v\.?/i,'')}`;const getOrigAuthorFingerprint=()=>String.fromCharCode(..._RBH_SIG_CODES);const getOrigBuildTag=()=>`${String.fromCharCode(..._RBH_NS_CODES)}-${RAW_VERSION}`;const CLOUD_UPDATE_URL='https://raw.githubusercontent.com/QiaoRin/rubii-helper-Choyi/main/rubii-helper.user.js';const UPDATE_CHECK_KEY='rbh_cloud_update_check_v1';const UPDATE_CHECK_INTERVAL_MS=30*60*1000;const DEFAULT_RUBII_MODELS=[{series:'Rubii',model:'rubii-plus',name:'布丁',price:1.0,fixPrice:2.0,isRubii:true},{series:'Rubii',model:'rubii-pro',name:'马卡龙',price:2.0,fixPrice:4.0,isRubii:true},{series:'Rubii',model:'rubii-ultra',name:'芭菲',price:3.0,fixPrice:6.0,isRubii:true},{series:'Rubii',model:'rubii-ultimate',name:'舒芙蕾',price:5.0,fixPrice:10.0,isRubii:true},];const SCRIPT_CHANGELOG=[{version:'v3.0.0 ~ v3.0.1',date:'2026-12-08',items:['优化界面',],},{version:'v2.0.9',date:'2026-12-08',items:['补齐每日 +30 Ruby 静默签到，单号按钮按状态切换「签到 / 刷新余额」',],},{version:'v2.0.8',date:'2026-12-08',items:['每日签到刷新时间对齐官方 UTC 0 点，账单保持本地 0 点统计',],},{version:'v2.0.6 ~ v2.0.7',date:'2026-12-08',items:['优化界面',],},{version:'v2.0.5',date:'2026-12-07',items:['优化流水刷新，提速轮数气泡并新增快捷刷新图标',],},];const sleep=(ms)=>new Promise((r)=>setTimeout(r,ms));const jitterSleep=(minMs,maxMs)=>sleep(minMs+Math.floor(Math.random()*Math.max(1,maxMs-minMs+1)));function makeUuidV4(){try{if(W.crypto&&typeof W.crypto.randomUUID==='function')return W.crypto.randomUUID();}catch(_){}
return'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,(c)=>{const r=(Math.random()*16)|0;const v=c==='x'?r:((r&0x3)|0x8);return v.toString(16);});}
const SVG_ICONS={back:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',close:'<svg class="rbh-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',resize:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',user:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',users:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',scan:'<svg class="rbh-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',radar:'<svg class="rbh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>',heart:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',heartFill:'<svg class="rbh-svg" viewBox="0 0 24 24"><path fill="currentColor" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',star:'<svg class="rbh-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',starFill:'<svg class="rbh-svg" viewBox="0 0 24 24"><polygon fill="currentColor" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',folder:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',archive:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',send:'<svg class="rbh-svg" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',spark:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',refresh:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',link:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',trash:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',plus:'<svg class="rbh-svg" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',eye:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',edit:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',switchAcc:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/></svg>',bolt:'<svg class="rbh-svg" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',copy:'<svg class="rbh-svg" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',download:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',lock:'<svg class="rbh-svg" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',globe:'<svg class="rbh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',chevRight:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>',chevDown:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',arrowRight:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',check:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',pin:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5V3h-9v2H8a1 1 0 0 1 1 1z"/></svg>',pinFill:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M12 17v5"/><path fill="currentColor" d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5V3h-9v2H8a1 1 0 0 1 1 1z"/></svg>',clock:'<svg class="rbh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',fileText:'<svg class="rbh-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',fold:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',checkSq:'<svg class="rbh-svg" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',pause:'<svg class="rbh-svg" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',play:'<svg class="rbh-svg" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>',starBadge:'<svg class="rbh-svg rbh-star-emblem" viewBox="0 0 28 28"><g class="rbh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="rbh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.48"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="rbh-sc-core"><polygon points="14,4.8 16.1,11.9 23.2,14 16.1,16.1 14,23.2 11.9,16.1 4.8,14 11.9,11.9" stroke-width="1.15" fill="#ffffff" fill-opacity="0.78"/><circle cx="14" cy="14" r="1.7" fill="#ffffff" stroke="currentColor" stroke-width="0.7"/></g><path class="rbh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="rbh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',miniStar:'<svg class="rbh-svg" viewBox="0 0 20 20"><path d="M10 1.4 L11.85 8.15 L18.6 10 L11.85 11.85 L10 18.6 L8.15 11.85 L1.4 10 L8.15 8.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="10" cy="10" r="1.35" fill="#ffffff" stroke="none"/></svg>',miniMoon:'<svg class="rbh-svg" viewBox="0 0 20 20"><path d="M13.6 3.2 A7.1 7.1 0 1 0 16.8 13.6 A5.5 5.5 0 1 1 13.6 3.2 Z" fill="#ffffff" fill-opacity="0.92" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',};const ico=(name)=>SVG_ICONS[name]||'';const DIAG_LOG_KEY='rbh_diag_logs_v1';const DIAG_LOG_MAX=80;let diagLogs=[];let pageBridgeStatus='pending';function sanitizeDiagText(text){return String(text==null?'':text).replace(/Bearer\s+[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/gi,'Bearer [MASKED]').replace(/eyJ[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{5,}/g,'[JWT_MASKED]').replace(/("(?:password|pwd|refresh_token)"\s*:\s*")([^"]*)(")/gi,'$1[MASKED]$3');}
function loadDiagLogs(){try{const raw=W.localStorage.getItem(DIAG_LOG_KEY);const parsed=raw?JSON.parse(raw):[];if(Array.isArray(parsed))diagLogs=parsed.slice(-DIAG_LOG_MAX);}catch(_){diagLogs=[];}}
function saveDiagLogs(){try{W.localStorage.setItem(DIAG_LOG_KEY,JSON.stringify(diagLogs.slice(-DIAG_LOG_MAX)));}catch(_){}}
function addDiagLog(level,message,detail=''){const lv=String(level||'info').toLowerCase();diagLogs.push({t:Date.now(),level:lv,msg:sanitizeDiagText(message).slice(0,260),detail:detail?sanitizeDiagText(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,500):'',});if(diagLogs.length>DIAG_LOG_MAX)diagLogs=diagLogs.slice(-DIAG_LOG_MAX);saveDiagLogs();}
function buildDiagReportText(onlyErrors=false){const ua=String(navigator.userAgent||'');const lines=['=== Rubii小助手ᗜ×ᗜ 诊断报告 ===',`版本: ${DISPLAY_VERSION}`,`构建标识: ${getOrigBuildTag()}`,`时间: ${new Date().toLocaleString('zh-CN')}`,`页面: ${location.pathname}${location.search}`,`视口: ${W.innerWidth}x${W.innerHeight} | 页面同步: ${pageBridgeStatus} | 登录凭证: ${authToken?'已读取':'会话模式'}`,`缓存统计: 作者 ${state.authorsMap.size} | 角色 ${state.charsMap.size} | 时刻 ${state.momentsMap.size} | 历史存档 ${state.sessions.length} | 收藏夹 ${state.collections.length}`,`UA: ${ua}`,'----------------------------------------',];const items=onlyErrors?diagLogs.filter((x)=>x.level==='error'||x.level==='warn'):diagLogs;if(!items.length)lines.push('(暂无日志记录)');else{items.forEach((x)=>{const ts=new Date(x.t).toLocaleTimeString('zh-CN',{hour12:false});lines.push(`[${ts}] [${x.level.toUpperCase()}] ${x.msg}${x.detail?'\n  -> '+x.detail:''}`);});}
return lines.join('\n');}
loadDiagLogs();addDiagLog('info',`Rubii小助手启动 ${DISPLAY_VERSION}`,`path=${location.pathname}${location.search}`);const rawFetch=W.fetch.bind(W);let authToken='';let accountScope='default';let uiReady=false;const pendingPageCaptures=[];function decodeJwtPayload(tokenStr){try{const raw=String(tokenStr||'').replace(/^Bearer\s+/i,'').trim();const parts=raw.split('.');if(parts.length!==3)return null;const b64=parts[1].replace(/-/g,'+').replace(/_/g,'/');const padded=b64.padEnd(Math.ceil(b64.length/4)*4,'=');const bin=atob(padded);const bytes=Uint8Array.from(bin,(c)=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(bytes));}catch(_){return null;}}
function isTokenUsable(tokenStr){if(!tokenStr)return false;const payload=decodeJwtPayload(tokenStr);if(!payload)return true;if(payload.exp&&Number(payload.exp)<=Date.now()/1000)return false;return true;}
function normalizeBearer(val){const s=String(val||'').trim().replace(/^"|"$/g,'');if(!s)return'';if(/^Bearer\s+\S+$/i.test(s))return'Bearer '+s.replace(/^Bearer\s+/i,'');if(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s))return'Bearer '+s;return'';}
function computeScopeFromUid(uid){const str=String(uid||'').trim();if(!str)return'default';let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return'u_'+(h>>>0).toString(36);}
function computeAccountScope(tokenStr){const p=decodeJwtPayload(tokenStr);if(!p||typeof p!=='object')return'default';const uid=p.sub||p.user_id||p.userId||p.uid||p.id||p.email;return computeScopeFromUid(uid);}
function resetAccountScopedMemoryState(){if(typeof state==='undefined')return;state.currentUser=null;state.authorsMap.clear();state.charsMap.clear();state.momentsMap.clear();state.sessions=[];state.collections=[];state.collectionDetailMap.clear();state.collectionItemMap.clear();state.collectedMomentIds.clear();state.authorRemarkMap.clear();state.momentRemarkMap.clear();state.selectedMomentIds.clear();state.sayHiSelectedIds.clear();state.newlyFoundMomentIds.clear();state.newAuthorIds.clear();state.selectedPageIds.clear();state.selectedOrgIds.clear();state.pvHiddenBySession.clear();state.rbMutedBySession.clear();state.orphanMoments=[];state.orphanExcludedDeleted=0;state.orphanExcludedHidden=0;state.orphanScannedOnce=false;state.colManageAutoLoaded=false;state.orgAuthorSelectedMomentIds.clear();state.orgTagSelectedIds.clear();state.orgTagPinnedMomentIds=[];state.savedAt=0;}
function adoptToken(candidate){const normalized=normalizeBearer(candidate);if(!normalized||!isTokenUsable(normalized))return false;authToken=normalized;const nextScope=computeAccountScope(normalized);if(nextScope!==accountScope){accountScope=nextScope;resetAccountScopedMemoryState();if(uiReady){void loadCachedDataForAccount().then(()=>void syncCurrentUserSnapshot(true));}}
return true;}
function getCookieValue(name){try{const m=String(document.cookie||'').match(new RegExp('(?:^|;\\s*)'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'=([^;]*)'));return m?decodeURIComponent(m[1]):'';}catch(_){return'';}}
function scanStoredAuth(){if(authToken&&isTokenUsable(authToken))return authToken;try{const direct=W.localStorage.getItem('accessToken');if(direct&&adoptToken(direct))return authToken;}catch(_){}
try{const ckTok=getCookieValue('accessToken');if(ckTok&&adoptToken(ckTok))return authToken;}catch(_){}
for(const st of[W.localStorage,W.sessionStorage]){if(!st)continue;try{for(let i=0;i<st.length;i++){const k=String(st.key(i)||'');if(!k||/^rbh_|^cmh_/i.test(k))continue;if(!/(token|auth|session|jwt)/i.test(k))continue;const raw=String(st.getItem(k)||'');if(raw&&adoptToken(raw))return authToken;}}catch(_){}}
return authToken;}
function storageKey(name){return`rbh_${accountScope}_${name}`;}
async function storeGet(key,fallback=null){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return v;}}catch(_){}
try{const v=W.localStorage.getItem(key);if(v!==null)return v;}catch(_){}
return fallback;}
async function storeSet(key,val){const str=typeof val==='string'?val:JSON.stringify(val);let ok=false;try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);ok=true;}}catch(_){}
if(!ok){try{if(typeof GM_setValue==='function'){GM_setValue(key,str);ok=true;}}catch(_){}}
if(!ok){try{W.localStorage.setItem(key,str);ok=true;}catch(_){}}
return ok;}
function hasGmVaultSupport(){return(typeof GM!=='undefined'&&typeof GM.setValue==='function'&&typeof GM.getValue==='function')||(typeof GM_setValue==='function'&&typeof GM_getValue==='function');}
async function gmVaultGet(key,fallback=''){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return String(v);}}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return String(v);}}catch(_){}
return fallback;}
async function gmVaultSet(key,val){const str=String(val==null?'':val);try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);return true;}}catch(_){}
try{if(typeof GM_setValue==='function'){GM_setValue(key,str);return true;}}catch(_){}
return false;}
async function gmVaultDelete(key){try{if(typeof GM!=='undefined'&&typeof GM.deleteValue==='function'){await GM.deleteValue(key);return true;}}catch(_){}
try{if(typeof GM_deleteValue==='function'){GM_deleteValue(key);return true;}}catch(_){}
try{await gmVaultSet(key,'');}catch(_){}
return false;}
async function copyToClipboard(text){try{if(W.navigator&&W.navigator.clipboard&&W.navigator.clipboard.writeText){await W.navigator.clipboard.writeText(String(text));return true;}}catch(_){}
try{const ta=document.createElement('textarea');ta.value=String(text);ta.style.cssText='position:fixed;left:-9999px;opacity:0;';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch(_){return false;}}
function downloadBlobFile(filename,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function escHtml(v){return String(v==null?'':v).replace(/[&<>"']/g,(ch)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',}[ch]));}
function resolveRubiiMedia(val){if(!val)return'';let s='';if(typeof val==='string')s=val.trim();else if(typeof val==='object')s=String(val.s3_key||val.url||val.image_url||val.avatar_url||val.cover_url||'').trim();if(!s)return'';if(/^https?:\/\//i.test(s))return s;if(s.startsWith('/'))return CDN_ORIGIN+s;return CDN_ORIGIN+'/'+s;}
function getOffsetDateKey(daysOffset=0){const d=new Date();d.setDate(d.getDate()+Number(daysOffset||0));const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function getTodayDateKey(){return getOffsetDateKey(0);}
function getYesterdayDateKey(){return getOffsetDateKey(-1);}
function getTodayUtcDateKey(){const d=new Date();const pad=(n)=>String(n).padStart(2,'0');return`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;}
function parseDateTimestamp(raw){if(raw==null||raw==='')return 0;if(typeof raw==='number'){if(!Number.isFinite(raw)||raw<=0)return 0;return raw<1e12?raw*1000:raw;}
const s=String(raw).trim();if(!s)return 0;const t=Date.parse(s);if(!Number.isNaN(t))return t;const t2=Date.parse(s.replace(/-/g,'/'));return Number.isNaN(t2)?0:t2;}
function extractRubiiEntityTime(obj,idStr=''){if(obj&&typeof obj==='object'){const cand=obj.created_at||obj.published_at||obj.create_time||obj.createdAt||obj.updated_at||obj.updatedAt;const ts=parseDateTimestamp(cand);if(ts>1577836800000)return ts;}
const hex=String(idStr||(obj&&(obj._id||obj.id||obj.moment_id||obj.character_id))||'').replace(/^chara_/i,'').trim();if(/^[a-f0-9]{24}$/i.test(hex)){const sec=parseInt(hex.slice(0,8),16);if(Number.isFinite(sec)&&sec>1577836800&&sec<2051222400)return sec*1000;}
return 0;}
function formatDateOnly(ts){if(!ts)return'';const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function formatUtcDateOnly(ts){if(!ts)return'';const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;}
function formatDateTimeShort(tsOrRaw){const ts=typeof tsOrRaw==='number'?tsOrRaw:parseDateTimestamp(tsOrRaw);if(!ts)return String(tsOrRaw||'').trim()||'未知时间';const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;}
function formatRubyNumber(val){const n=Number(val);if(!Number.isFinite(n))return'-';return Number(n.toFixed(1)).toLocaleString('zh-CN',{maximumFractionDigits:1});}
function formatRubyCompact(val){const n=Number(val);if(!Number.isFinite(n))return'-';if(n>=10000)return`${(n/10000).toFixed(2)}w`;return formatRubyNumber(n);}
function buildAuthorUrl(authorId,name='author'){const slug=encodeURIComponent(String(name||'author').trim()||'author');return`${ORIGIN}/profile/${slug}__${encodeURIComponent(String(authorId||''))}`;}
function buildCharacterUrl(characterId,name='character'){const slug=encodeURIComponent(String(name||'character').trim()||'character');return`${ORIGIN}/character/${slug}__${encodeURIComponent(String(characterId||''))}`;}
function buildMomentChatUrl(momentId,name='chat',sessionId=''){const slug=encodeURIComponent(String(name||'chat').trim()||'chat');const base=`${ORIGIN}/chat/${slug}__${encodeURIComponent(String(momentId||''))}`;return sessionId?`${base}?sessionId=${encodeURIComponent(String(sessionId))}`:base;}
function parseMomentIdFromInput(raw){const s=String(raw||'').trim();if(!s)return'';const mChat=s.match(/\/chat\/[^/?#]*__([a-f0-9]{16,36})/i);if(mChat&&mChat[1])return mChat[1];const mParam=s.match(/[?&]moment_id=([a-f0-9]{16,36})/i);if(mParam&&mParam[1])return mParam[1];if(/^[a-f0-9]{20,32}$/i.test(s))return s;return'';}
function extractVipBadges(u){if(!u||typeof u!=='object')return[];const now=Date.now();const specs=[{key:'plus_expires_at',label:'基础会员',cls:'bas'},{key:'pro_expires_at',label:'高级会员',cls:'mid'},{key:'premium_expires_at',label:'尊享会员',cls:'adv'},];const out=[];for(const sp of specs){const ts=parseDateTimestamp(u[sp.key]);if(ts>now){const days=Math.max(1,Math.ceil((ts-now)/86400000));out.push({level:sp.cls,text:`${sp.label} · ${days}天`});}}
if(!out.length&&u.is_rubii_plus)out.push({level:'bas',text:'基础会员'});return out;}
function getAccountVipBadgesFromObj(obj){if(!obj||typeof obj!=='object')return[];if(obj.plusExpiresAt||obj.proExpiresAt||obj.premiumExpiresAt){const fresh=extractVipBadges({plus_expires_at:obj.plusExpiresAt,pro_expires_at:obj.proExpiresAt,premium_expires_at:obj.premiumExpiresAt,is_rubii_plus:obj.isRubiiPlus,});if(fresh.length)return fresh;}
if(Array.isArray(obj.vipBadges)&&obj.vipBadges.length){return obj.vipBadges.map((b)=>({level:b.level||'bas',text:String(b.text||'').replace(/^Rubii\s*Plus/i,'基础会员').replace(/^Plus/i,'基础会员').replace(/^Pro/i,'高级会员').replace(/^Premium/i,'尊享会员'),}));}
return[];}
function cleanPlainSummary(raw,maxLen=72){const s=String(raw==null?'':raw).replace(/<(style|script|svg|noscript)\b[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();return s.length>maxLen?s.slice(0,maxLen)+'...':s;}
function shouldCaptureRubiiUrl(reqUrl,method='GET'){try{const m=String(method||'GET').toUpperCase();if(m!=='GET'&&m!=='POST')return false;const u=new URL(String(reqUrl||''),location.href);if(u.origin!==location.origin||!/^\/api\//i.test(u.pathname))return false;if(/\/auth\/|\/user\/me|\/transaction|\/track|\/display-config|\/signals|\/completion\/chat|\/onboarding|\/rules|\/count|\/toggle_like|\/character\/follow|\/persona-share|\/session\//i.test(u.pathname)){return false;}
return /\/moment\/|\/character\/|\/home|\/search|\/discover|\/recommend|\/feed|\/created/i.test(u.pathname);}catch(_){return false;}}
function normalizeRawMoment(raw,extra={}){if(!raw||typeof raw!=='object')return null;const card=raw.card&&typeof raw.card==='object'?raw.card:raw;const id=String(card.moment_id||raw.target_id||card._id||raw._id||extra.id||'').trim();if(!id||id.startsWith('chara_'))return null;const characterId=String(card.character_id||raw.character_id||extra.characterId||'').trim();const charName=String(card.name||card.character_name||raw.name||extra.charName||'未命名角色').trim();const title=String(card.title||raw.title||extra.title||charName||'未命名时刻').trim();const authorObj=(card.author&&typeof card.author==='object'?card.author:null)||(raw.author&&typeof raw.author==='object'?raw.author:null)||(card.creator&&typeof card.creator==='object'?card.creator:null)||(raw.creator&&typeof raw.creator==='object'?raw.creator:null)||(card.user&&typeof card.user==='object'?card.user:null);const authorId=String(card.author_id||raw.author_id||card.creator_id||raw.creator_id||(authorObj&&(authorObj._id||authorObj.user_id||authorObj.id))||(card.cover&&card.cover.user_id)||(card.avatar&&card.avatar.user_id)||extra.authorId||'').trim();const authorUid=String(card.author_uid||raw.author_uid||card.creator_uid||raw.creator_uid||(authorObj&&authorObj.uid)||extra.authorUid||'').trim();const authorName=String(card.author_name||raw.author_name||card.creator_name||raw.creator_name||(authorObj&&(authorObj.name||authorObj.nickname||authorObj.username))||extra.authorName||'').trim();const avatarUrl=resolveRubiiMedia(card.avatar_url||card.avatar||raw.avatar||extra.avatarUrl);const coverUrl=resolveRubiiMedia(card.cover_url||card.cover||raw.cover||extra.coverUrl);const tagsRaw=Array.isArray(card.tags)?card.tags:(Array.isArray(raw.tags)?raw.tags:[]);const tags=[...new Set(tagsRaw.map((t)=>String(t||'').trim()).filter(Boolean))];const likeCount=Number(card.like_count!=null?card.like_count:(card.like!=null?card.like:0))||0;const chatCount=Number(card.chat_count!=null?card.chat_count:(card.chat!=null?card.chat:0))||0;return{id,characterId,charName,title,authorId,authorUid,authorName,avatarUrl,coverUrl,tags,likeCount,chatCount,isMain:Boolean(raw.is_main||raw.is_default||extra.isMain),orderIndex:typeof extra.orderIndex==='number'?extra.orderIndex:999,isLiked:extra.forceLiked===true?true:(extra.ignoreRawLiked?null:(typeof raw.is_liked==='boolean'?raw.is_liked:null)),isCharFollowed:typeof raw.have_followed==='boolean'?raw.have_followed:null,status:extra.status||'unknown',hasChat:Boolean(extra.hasChat),roundCount:Number(extra.roundCount||0)||0,lastSessionId:String(extra.lastSessionId||''),lastChatAt:Number(extra.lastChatAt||0)||0,isReadonly:Boolean(extra.isReadonly||raw.is_readonly),createdAt:Number(extra.createdAt||0)||extractRubiiEntityTime(card,id)||extractRubiiEntityTime(raw,id),};}
function extractMomentsFromPayload(body){const out=new Map();const seen=new Set();const visit=(val,depth=0)=>{if(!val||depth>6||typeof val!=='object')return;if(seen.has(val))return;seen.add(val);if(Array.isArray(val)){for(const it of val)visit(it,depth+1);return;}
if(val._id&&(val.character_id||(val.title&&(val.cover||val.avatar||val.tags)))){const m=normalizeRawMoment(val,{status:'public'});if(m)out.set(m.id,m);}
for(const[k,v]of Object.entries(val)){if(/token|password|session/i.test(k))continue;if(v&&typeof v==='object')visit(v,depth+1);}};visit(body);return[...out.values()];}
function installPageBridge(){try{W.addEventListener('message',(ev)=>{if(!ev||ev.source!==W||!ev.data||ev.data.type!==BRIDGE_EVENT_TYPE)return;const d=ev.data;if(d.kind==='ready'){pageBridgeStatus='active';addDiagLog('info','页面实时监听已激活');return;}
if(d.kind==='auth'&&d.token){adoptToken(d.token);return;}
if(d.kind==='chat_settled'){if(typeof onPageChatSettled==='function')onPageChatSettled();return;}
if(d.kind==='session_meta'){if(typeof onBridgeSessionMeta==='function')onBridgeSessionMeta(d);return;}
if(d.kind==='history_meta'&&Array.isArray(d.sessions)){if(typeof onBridgeHistoryMeta==='function')onBridgeHistoryMeta(d.sessions);return;}
if(d.kind==='response'&&d.body){if(!shouldCaptureRubiiUrl(d.url,d.method))return;const rows=extractMomentsFromPayload(d.body);if(rows.length){state.pageLastApiUrl=String(d.url||'');addDiagLog('info',`页面累加捕获 ${rows.length} 个时刻`,String(d.url).slice(0,110));onCapturedPageMoments(rows,false);}}});const bridgeCode=`(function(){
        var MARK='${HOOK_FLAG}_MAIN';
        var EV='${BRIDGE_EVENT_TYPE}';
        if(window[MARK]) return;
        window[MARK]=true;
        window.__rbh_ee_fp='${getOrigBuildTag()}';
        function isApi(raw){
          try{
            var u=new URL(String(raw||''),location.href);
            return u.origin===location.origin && /^\\/api\\//i.test(u.pathname);
          }catch(_){ return false; }
        }
        function emitAuth(h,raw){
          try{
            if(!isApi(raw)) return;
            var hdr=new Headers(h||{});
            var a=hdr.get('authorization');
            if(a) window.postMessage({type:EV,kind:'auth',token:a},'*');
          }catch(_){}
        }
        function isChatComp(u){ return /\\/completion\\/chat/i.test(String(u||'')); }
        function emitSessionSummary(u,body){
          try{
            var p=new URL(String(u||''),location.href).pathname;
            if(/^\\/api\\/session\\/history/i.test(p)){
              var list=(body&&body.data&&Array.isArray(body.data.sessions))?body.data.sessions:(body&&Array.isArray(body.data)?body.data:(body&&Array.isArray(body.sessions)?body.sessions:[]));
              if(list.length) window.postMessage({type:EV,kind:'history_meta',sessions:list},'*');
              return true;
            }
            var mLat=p.match(/^\\/api\\/session\\/moment\\/latest\\/([^/?#]+)/i);
            var mSid=!mLat&&p.match(/^\\/api\\/session\\/([a-f0-9_-]{12,64})$/i);
            if(!mLat&&!mSid) return false;
            var d=(body&&Object.prototype.hasOwnProperty.call(body,'data'))?body.data:body;
            var msgs=Array.isArray(d)?d:(d&&Array.isArray(d.messages)?d.messages:null);
            if(!Array.isArray(msgs)) return true;
            var arr=msgs.slice();
            if(arr.length>=2){
              var t0=Date.parse(String((arr[0]&&arr[0].created_at)||''))||0;
              var t1=Date.parse(String((arr[arr.length-1]&&arr[arr.length-1].created_at)||''))||0;
              if(t0>0&&t1>0&&t0>t1) arr.reverse();
            }
            var rounds=0, wait=false, lastUser='', lastAt='', sid=mSid?mSid[1]:'';
            for(var i=0;i<arr.length;i++){
              var it=arr[i]; if(!it) continue;
              if(!sid&&it.session_id) sid=String(it.session_id);
              if(it.created_at) lastAt=String(it.created_at);
              if(it.role==='user'){ wait=true; if(it.text) lastUser=String(it.text).slice(0,120); }
              else if(wait){ rounds++; wait=false; }
            }
            window.postMessage({type:EV,kind:'session_meta',momentId:mLat?mLat[1]:'',sessionId:sid,rounds:rounds,lastAt:lastAt,lastQuery:lastUser},'*');
            return true;
          }catch(_){ return false; }
        }
        if(typeof window.fetch==='function'){
          var of=window.fetch;
          window.fetch=function(input,init){
            var reqUrl=''; var reqMethod='GET';
            try{ reqUrl=typeof input==='string'?input:(input&&input.url)||''; }catch(_){}
            try{ reqMethod=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase(); }catch(_){}
            try{ emitAuth((init&&init.headers)||(input&&input.headers),reqUrl); }catch(_){}
            var p=of.apply(this,arguments);
            if(isApi(reqUrl)&&reqMethod==='POST'&&isChatComp(reqUrl)){
              Promise.resolve(p).then(function(res){
                if(!res||!res.ok||typeof res.clone!=='function') return;
                try{
                  var cl=res.clone();
                  if(cl.body&&typeof cl.body.getReader==='function'){
                    var rd=cl.body.getReader();
                    (function drain(){
                      rd.read().then(function(ck){
                        if(ck&&ck.done){ window.postMessage({type:EV,kind:'chat_settled',url:reqUrl},'*'); return; }
                        drain();
                      }).catch(function(){ window.postMessage({type:EV,kind:'chat_settled',url:reqUrl},'*'); });
                    })();
                  }else{
                    cl.text().then(function(){ window.postMessage({type:EV,kind:'chat_settled',url:reqUrl},'*'); }).catch(function(){});
                  }
                }catch(_){}
              }).catch(function(){});
            } else if(isApi(reqUrl)&&(reqMethod==='GET'||reqMethod==='POST')){
              Promise.resolve(p).then(function(res){
                if(!res||!res.ok||typeof res.clone!=='function') return;
                var ct=String(res.headers.get('content-type')||'');
                if(ct.indexOf('json')===-1) return;
                res.clone().json().then(function(body){
                  if(reqMethod==='GET'&&emitSessionSummary(reqUrl,body)) return;
                  window.postMessage({type:EV,kind:'response',url:reqUrl,method:reqMethod,body:body},'*');
                }).catch(function(){});
              }).catch(function(){});
            }
            return p;
          };
        }
        if(window.XMLHttpRequest){
          var oo=XMLHttpRequest.prototype.open;
          var os=XMLHttpRequest.prototype.setRequestHeader;
          XMLHttpRequest.prototype.open=function(m,url){
            this.__rbhU=String(url||''); this.__rbhM=String(m||'GET').toUpperCase();
            if(!this.__rbhB){
              this.__rbhB=true;
              this.addEventListener('loadend',function(){
                try{
                  if(this.status<200||this.status>=300||!isApi(this.__rbhU)) return;
                  if(this.__rbhM==='POST'&&isChatComp(this.__rbhU)){
                    window.postMessage({type:EV,kind:'chat_settled',url:this.__rbhU},'*');
                    return;
                  }
                  var b=(this.responseType==='json'&&this.response)?this.response:JSON.parse(String(this.responseText||''));
                  if(this.__rbhM==='GET'&&emitSessionSummary(this.__rbhU,b)) return;
                  window.postMessage({type:EV,kind:'response',url:this.__rbhU,method:this.__rbhM,body:b},'*');
                }catch(_){}
              });
            }
            return oo.apply(this,arguments);
          };
          XMLHttpRequest.prototype.setRequestHeader=function(k,v){
            if(/^authorization$/i.test(String(k))) emitAuth({authorization:v},this.__rbhU);
            return os.apply(this,arguments);
          };
        }
        window.postMessage({type:EV,kind:'ready'},'*');
      })();`;const inject=()=>{try{const s=document.createElement('script');s.textContent=bridgeCode;(document.head||document.documentElement).appendChild(s);s.remove();}catch(_){pageBridgeStatus='blocked';}};if(document.documentElement)inject();else document.addEventListener('DOMContentLoaded',inject,{once:true});}catch(_){pageBridgeStatus='blocked';}}
try{installPageBridge();}catch(_){}
try{scanStoredAuth();}catch(_){}
function decodeNextFlightStreams(rawHtml){const chunks=[];const str=String(rawHtml||'');const rePush=/self\.__next_f\.push\(\[\s*1\s*,\s*("(?:\\.|[^"\\])*")\s*\]\)/g;let m;while((m=rePush.exec(str))!==null){try{chunks.push(JSON.parse(m[1]));}catch(_){}}
if(chunks.length)return chunks.join('\n');return str.replace(/\\"/g,'"').replace(/\\\\/g,'\\');}
function extractEnclosingJsonObject(text,anchorIndex,maxSpan=65000){let start=-1;let depth=0;const minPos=Math.max(0,anchorIndex-12000);for(let i=anchorIndex;i>=minPos;i--){const ch=text[i];if(ch==='}')depth++;else if(ch==='{'){if(depth===0){start=i;break;}
depth--;}}
if(start===-1)return null;let inStr=false;let esc=false;let level=0;const maxPos=Math.min(text.length,start+maxSpan);for(let j=start;j<maxPos;j++){const c=text[j];if(inStr){if(esc){esc=false;continue;}
if(c==='\\'){esc=true;continue;}
if(c==='"')inStr=false;continue;}
if(c==='"'){inStr=true;continue;}
if(c==='{')level++;else if(c==='}'){level--;if(level===0){try{return JSON.parse(text.slice(start,j+1));}catch(_){return null;}}}}
return null;}
function extractRubiiDataStrict(rawHtml,opts={}){const{mode='explore',strictCharId='',strictCharName='',strictAuthorId='',strictAuthorName='',fallbackAvatar='',fallbackCover='',}=opts;const decoded=decodeNextFlightStreams(rawHtml);const moments=[];const momentsSeen=new Map();const chars=[];const charsSeen=new Map();const mainHintIds=new Set();const reMainHint=/"(?:main_moment_id|default_moment_id|primary_moment_id)"\s*:\s*"([a-f0-9]{20,32})"/g;let mh;while((mh=reMainHint.exec(decoded))!==null)mainHintIds.add(mh[1]);const addMoment=(obj,extra={})=>{const m=normalizeRawMoment(obj,{characterId:extra.characterId||'',charName:extra.charName||strictCharName||'',authorId:extra.authorId||strictAuthorId||'',authorName:extra.authorName||strictAuthorName||'',avatarUrl:fallbackAvatar,coverUrl:fallbackCover,status:'public',ignoreRawLiked:mode==='character'||mode==='author',...extra,});if(!m)return;if(mode==='character'&&strictCharId&&m.characterId!==strictCharId)return;if(mode==='author'&&strictAuthorId){const objAuthorId=String(obj.author_id||obj.creator_id||(obj.cover&&obj.cover.user_id)||(obj.avatar&&obj.avatar.user_id)||'');const objAuthorName=String(obj.author_name||'');const idOk=objAuthorId&&objAuthorId===strictAuthorId;const nameOk=!objAuthorId&&strictAuthorName&&objAuthorName===strictAuthorName;const fromOwnedChar=Boolean(extra.fromOwnedChar);if(!idOk&&!nameOk&&!fromOwnedChar)return;}
if(mainHintIds.has(m.id))m.isMain=true;if(momentsSeen.has(m.id)){const idx=momentsSeen.get(m.id);moments[idx]={...moments[idx],...m,title:(m.title&&m.title!=='未命名时刻')?m.title:moments[idx].title,tags:m.tags.length?m.tags:moments[idx].tags,isMain:Boolean(moments[idx].isMain||m.isMain),orderIndex:Math.min(moments[idx].orderIndex,m.orderIndex),};}else{m.orderIndex=moments.length;momentsSeen.set(m.id,moments.length);moments.push(m);}};const addChar=(obj)=>{if(!obj||typeof obj!=='object')return;const cid=String(obj._id||obj.character_id||'').trim();if(!cid||!cid.startsWith('chara_'))return;const objAuthorId=String(obj.author_id||obj.user_id||(obj.cover&&obj.cover.user_id)||(obj.avatar&&obj.avatar.user_id)||'');if(mode==='author'&&strictAuthorId&&objAuthorId&&objAuthorId!==strictAuthorId)return;if(mode==='character'&&strictCharId&&cid!==strictCharId)return;if(!charsSeen.has(cid)){const c={id:cid,name:String(obj.name||obj.character_name||'未命名角色').trim(),description:String(obj.description||'').trim(),authorId:objAuthorId||strictAuthorId||'',authorName:String(obj.author_name||strictAuthorName||'').trim(),avatarUrl:resolveRubiiMedia(obj.avatar_url||obj.avatar),coverUrl:resolveRubiiMedia(obj.cover_url||obj.cover),follower:Number(obj.follower||0)||0,chat:Number(obj.chat||0)||0,haveFollowed:typeof obj.have_followed==='boolean'?obj.have_followed:null,createdAt:extractRubiiEntityTime(obj,cid),};charsSeen.set(cid,chars.length);chars.push(c);}};const reAnyId=/"_id"\s*:\s*"((?:chara_)?[a-f0-9]{20,32})"/g;let m;while((m=reAnyId.exec(decoded))!==null){const rawId=m[1];const obj=extractEnclosingJsonObject(decoded,m.index);if(!obj||typeof obj!=='object')continue;if(rawId.startsWith('chara_')){if(obj.name||obj.description||obj.avatar||obj.cover){addChar(obj);const charOwned=mode==='character'?rawId===strictCharId:(mode==='author'?charsSeen.has(rawId):true);if(charOwned&&Array.isArray(obj.moments)){obj.moments.forEach((mm,idx)=>{if(!mm||typeof mm!=='object'||mm.content!=null||mm.reply_count!=null)return;if(!(typeof mm.title==='string'&&mm.title.trim().length>0))return;addMoment(mm,{characterId:rawId,charName:obj.name||strictCharName||'',authorId:obj.author_id||obj.user_id||(obj.avatar&&obj.avatar.user_id)||strictAuthorId||'',authorName:obj.author_name||strictAuthorName||'',isMain:idx===0,orderIndex:idx,fromOwnedChar:true,});});}}}else{const ownCid=String(obj.character_id||'').trim();if(!ownCid||!ownCid.startsWith('chara_'))continue;if(mode==='character'&&strictCharId&&ownCid!==strictCharId)continue;if(obj.content!=null||obj.reply_count!=null||obj.parent_id!=null||obj.reply_to!=null||obj.session_id!=null||obj.round_id!=null||obj.role!=null||obj.file_type!=null||obj.s3_key!=null||obj.mime_type!=null)continue;const hasRealTitle=typeof obj.title==='string'&&obj.title.trim().length>0;const hasMomentShape=Boolean(obj.cover||obj.cover_url||Array.isArray(obj.tags)||typeof obj.like==='number'||typeof obj.chat==='number'||typeof obj.like_count==='number'||typeof obj.chat_count==='number'||typeof obj.rate==='string'||typeof obj.greeting==='string'||typeof obj.opening==='string');if(!hasRealTitle||!hasMomentShape)continue;addMoment(obj,{characterId:ownCid});}}
const mainIdx=moments.findIndex((x)=>x.isMain);if(mainIdx>0){const[first]=moments.splice(mainIdx,1);moments.unshift(first);}
if(mode==='character'&&moments.length>0){moments.forEach((x,idx)=>{x.isMain=idx===0;x.orderIndex=idx;});}
return{moments,chars};}
async function apiRequest(path,options={}){const{method='GET',body=null,token=undefined,credentials='include',rawEnvelope=false,allowNon200Code=false,silentLog=false,}=options;scanStoredAuth();const url=new URL(String(path||''),ORIGIN);if(url.origin!==ORIGIN)throw new Error('已拦截非官方域名请求');const useToken=token!==undefined?token:authToken;const headers={Accept:'application/json'};if(useToken)headers.Authorization=normalizeBearer(useToken)||`Bearer ${useToken}`;if(body!=null)headers['Content-Type']='application/json';const res=await rawFetch(url.href,{method,headers,credentials,cache:'no-store',body:body!=null?JSON.stringify(body):undefined,});const rawText=await res.text();let json=null;try{json=rawText?JSON.parse(rawText):null;}catch(_){}
if(!res.ok){const msg=(json&&(json.message||json.detail||json.reason))||rawText.slice(0,160)||'';const err=new Error(`HTTP ${res.status}${msg?'：'+msg:''}`);err.status=res.status;err.body=json;err.rawText=rawText;if(!silentLog&&res.status!==404&&res.status!==429){addDiagLog('error',`接口异常 ${method} ${url.pathname}`,err.message);}
throw err;}
if(!allowNon200Code&&json&&Object.prototype.hasOwnProperty.call(json,'code')&&Number(json.code)!==200){const err=new Error(json.message||json.detail||`接口返回 code=${json.code}`);err.status=Number(json.code);err.body=json;err.rawText=rawText;throw err;}
if(rawEnvelope)return json;return json&&Object.prototype.hasOwnProperty.call(json,'data')?json.data:json;}
async function safeApiWrite(path,options={},maxRetries=2){for(let i=0;i<=maxRetries;i++){try{return await apiRequest(path,options);}
catch(err){const isRate=Number(err&&err.status)===429||/rate|too many|频繁|限流/i.test(String(err&&err.message||''));if(isRate&&i<maxRetries){await jitterSleep(4500,7000);continue;}
throw err;}}}
async function apiGetMe(tokenOverride=undefined,credentials='include'){return apiRequest('/api/user/me',{method:'GET',token:tokenOverride,credentials});}
async function apiLoginPassword(email,password,credentials='include'){return apiRequest('/api/auth/login',{method:'POST',body:{email:String(email).trim(),password:String(password),provider:'password'},token:'',credentials,rawEnvelope:true,});}
async function apiLogout(tokenOverride=undefined,credentials='include'){return apiRequest('/api/auth/logout',{method:'POST',body:null,token:tokenOverride,credentials,allowNon200Code:true,silentLog:true});}
async function apiClaimDailyRuby(tokenOverride=undefined,credentials='include'){try{const env=await apiRequest('/api/user/daily-ruby',{method:'POST',body:null,token:tokenOverride,credentials,rawEnvelope:true,allowNon200Code:true,silentLog:true,});const code=Number(env&&env.code);const reward=Number(env&&env.data);const claimed=(code===200||(env&&!Object.prototype.hasOwnProperty.call(env,'code')))&&Number.isFinite(reward)&&reward>0;return{ok:true,claimed,reward:claimed?reward:0,message:String((env&&env.message)||'')};}catch(err){return{ok:false,claimed:false,reward:0,message:String(err&&err.message?err.message:err)};}}
async function apiGetTransactions(type='all',page=1,pageSize=20,tokenOverride=undefined,credentials='include'){const data=await apiRequest(`/api/v2/user/transaction?page=${page}&page_size=${pageSize}&type=${encodeURIComponent(String(type||'all'))}`,{method:'GET',token:tokenOverride,credentials});return Array.isArray(data)?data:(Array.isArray(data&&data.items)?data.items:[]);}
async function apiGetEarnedTransactions(page=1,pageSize=20,tokenOverride=undefined,credentials='include'){return apiGetTransactions('earned',page,pageSize,tokenOverride,credentials);}
async function apiToggleMomentLike(momentId,liked=true){return safeApiWrite(`/api/moment/toggle_like?moment_id=${encodeURIComponent(String(momentId))}&liked=${liked?'true':'false'}`,{method:'POST'});}
async function apiFollowCharacter(characterId,follow=true){return safeApiWrite(`/api/character/follow?character_id=${encodeURIComponent(String(characterId))}&follow=${follow?'true':'false'}`,{method:'POST'});}
async function apiFetchAllSubscribedAuthors(userId,onProgress){const out=[];const seen=new Set();const num=20;for(let offset=0;offset<2000;offset+=num){const data=await apiRequest(`/api/user/subscribed/${encodeURIComponent(String(userId))}?num=${num}&offset=${offset}&query=`);const rows=Array.isArray(data)?data:(Array.isArray(data&&data.items)?data.items:[]);if(!rows.length)break;let added=0;for(const raw of rows){const id=String(raw&&(raw._id||raw.user_id||raw.id)||'').trim();if(!id||seen.has(id))continue;seen.add(id);out.push({id,uid:String(raw.uid||''),name:String(raw.name||'未命名作者').trim(),avatarUrl:resolveRubiiMedia(raw.avatar),sign:String(raw.sign||'').trim(),level:Number(raw.level||0)||0,subscriberCount:Number(raw.subscriber_count||0)||0,characterCount:Number(raw.character_count||0)||0,momentCount:Number(raw.moment_count||0)||0,isSubscribed:true,});added++;}
if(onProgress)onProgress(out.length);if(data&&typeof data.has_more==='boolean'){if(!data.has_more)break;}else if(rows.length<num||added===0){break;}
await sleep(90);}
return out;}
async function apiFetchAllFollowedCharacters(userId,onProgress){const out=[];const seen=new Set();const num=20;let emptyStreak=0;for(let offset=0;offset<6000;offset+=num){const data=await apiRequest(`/api/v2/character/user/follow/${encodeURIComponent(String(userId))}?num=${num}&offset=${offset}&query=`);const rows=Array.isArray(data&&data.characters)?data.characters:(Array.isArray(data)?data:[]);const hasMoreFlag=data&&typeof data.has_more==='boolean'?data.has_more:null;if(!rows.length){if(hasMoreFlag===true&&emptyStreak<2){emptyStreak++;await sleep(90);continue;}
break;}
emptyStreak=0;let added=0;for(const raw of rows){const id=String(raw&&(raw._id||raw.character_id)||'').trim();if(!id||seen.has(id))continue;seen.add(id);out.push({id,name:String(raw.name||'未命名角色').trim(),description:String(raw.description||'').trim(),authorId:String(raw.author_id||raw.user_id||(raw.avatar&&raw.avatar.user_id)||(raw.cover&&raw.cover.user_id)||'').trim(),authorName:String(raw.author_name||'').trim(),avatarUrl:resolveRubiiMedia(raw.avatar_url||raw.avatar),coverUrl:resolveRubiiMedia(raw.cover_url||raw.cover),follower:Number(raw.follower||0)||0,chat:Number(raw.chat||0)||0,haveFollowed:true,createdAt:extractRubiiEntityTime(raw,id),});added++;}
if(onProgress)onProgress(out.length);if(hasMoreFlag!==null){if(!hasMoreFlag)break;}else if(rows.length<num||added===0){break;}
await sleep(90);}
return out;}
async function apiFetchAllLikedMoments(onProgress){const out=[];const seen=new Set();const limit=20;let emptyStreak=0;for(let offset=0;offset<8000;offset+=limit){const data=await apiRequest(`/api/v2/moment/self/liked?limit=${limit}&offset=${offset}`);const rows=Array.isArray(data&&data.moments)?data.moments:(Array.isArray(data)?data:[]);const hasMoreFlag=data&&typeof data.has_more==='boolean'?data.has_more:null;if(!rows.length){if(hasMoreFlag===true&&emptyStreak<2){emptyStreak++;await sleep(90);continue;}
break;}
emptyStreak=0;let added=0;for(const raw of rows){const m=normalizeRawMoment(raw,{forceLiked:true});if(m&&!seen.has(m.id)){seen.add(m.id);out.push(m);added++;}}
if(onProgress)onProgress(out.length);if(hasMoreFlag!==null){if(!hasMoreFlag)break;}else if(rows.length<limit||added===0){break;}
await sleep(90);}
return out;}
function normalizeRawHistorySession(raw){if(!raw||typeof raw!=='object')return null;const sid=String(raw.session_id||raw._id||'').trim();if(!sid)return null;return{sessionId:sid,momentId:String(raw.moment_id||'').trim(),characterId:String(raw.character_id||'').trim(),characterName:String(raw.character_name||'未命名角色').trim(),title:String(raw.title||'').trim(),customTitle:String(raw.custom_title||'').trim(),authorId:String((raw.avatar&&raw.avatar.user_id)||raw.author_id||'').trim(),avatarUrl:resolveRubiiMedia(raw.avatar),isTop:Boolean(raw.is_top),isReadonly:Boolean(raw.is_readonly),roundCount:Number(raw.round_count||0)||0,lastResponseAt:String(raw.last_response_at||''),lastResponseTs:parseDateTimestamp(raw.last_response_at),lastQuery:String(raw.last_query||''),};}
async function apiGetRecentSessionHistory(num=20,offset=0){const data=await apiRequest(`/api/session/history?num=${num}&offset=${offset}`,{method:'GET',silentLog:true});const rows=Array.isArray(data&&data.sessions)?data.sessions:(Array.isArray(data)?data:[]);return rows.map(normalizeRawHistorySession).filter(Boolean);}
async function apiFetchAllSessionHistory(onProgress){const out=[];const seen=new Set();const num=20;for(let offset=0;offset<4000;offset+=num){const data=await apiRequest(`/api/session/history?num=${num}&offset=${offset}`);const rows=Array.isArray(data&&data.sessions)?data.sessions:(Array.isArray(data)?data:[]);if(!rows.length)break;let added=0;for(const raw of rows){const item=normalizeRawHistorySession(raw);if(!item||seen.has(item.sessionId))continue;seen.add(item.sessionId);out.push(item);added++;}
if(onProgress)onProgress(out.length);if(data&&data.has_more===false)break;if(rows.length<num||added===0)break;await sleep(90);}
return out;}
async function apiCloneSaveChat(sessionId){return apiRequest(`/api/save_chat/${encodeURIComponent(String(sessionId))}`,{method:'GET'});}
async function apiGetSessionMessages(sessionId){const data=await apiRequest(`/api/session/${encodeURIComponent(String(sessionId))}`,{method:'GET'});return Array.isArray(data)?data:(Array.isArray(data&&data.messages)?data.messages:[]);}
async function apiRenameSession(sessionId,customTitle){const clean=String(customTitle==null?'':customTitle).trim();return safeApiWrite(`/api/session/history/${encodeURIComponent(String(sessionId))}`,{method:'PATCH',body:{custom_title:clean?clean:null},});}
async function apiGetLatestMomentMessages(momentId){const data=await apiRequest(`/api/session/moment/latest/${encodeURIComponent(String(momentId))}`,{method:'GET',silentLog:true});return Array.isArray(data)?data:(Array.isArray(data&&data.messages)?data.messages:[]);}
async function apiDeleteSessions(sessionIds){return safeApiWrite('/api/session',{method:'DELETE',body:{session_ids:(sessionIds||[]).map(String)}});}
async function apiProbeMomentAccessible(momentId){try{await apiRequest(`/api/session/moment/latest/${encodeURIComponent(String(momentId))}`,{method:'GET',silentLog:true});return'ok';}catch(err){const st=Number(err&&err.status||0);if(st===404||st===410||/not\s*found|不存在|已删除|deleted/i.test(String(err&&err.message||'')))return'deleted';if(st===429)return'ratelimit';return'unknown';}}
async function probeHiddenMomentLikedState(momentObj){if(!momentObj||!momentObj.id)return null;try{const res=await rawFetch(buildMomentChatUrl(momentObj.id,momentObj.charName||'chat'),{method:'GET',credentials:'include'});if(!res.ok)return null;const decoded=decodeNextFlightStreams(await res.text());const mIdEsc=momentObj.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let pos=decoded.indexOf(momentObj.id);while(pos>=0){const seg=decoded.slice(Math.max(0,pos-300),Math.min(decoded.length,pos+1400));const mLike=seg.match(/"is_liked"\s*:\s*(true|false)/i);if(mLike)return mLike[1].toLowerCase()==='true';pos=decoded.indexOf(momentObj.id,pos+momentObj.id.length);}
const mGlobal=decoded.match(new RegExp(`"${mIdEsc}"[\\s\\S]{0,800}"is_liked"\s*:\s*(true|false)`,'i'));if(mGlobal)return mGlobal[1].toLowerCase()==='true';}catch(_){}
return null;}
async function apiGetCollections(userId){const data=await apiRequest(`/api/v2/collections/user/${encodeURIComponent(String(userId))}`);const items=Array.isArray(data&&data.items)?data.items:(Array.isArray(data)?data:[]);return items.filter((x)=>x&&x._id);}
async function apiGetCollectionDetail(collectionId){const first=await apiRequest(`/api/v2/collections/${encodeURIComponent(String(collectionId))}`);if(!first||typeof first!=='object')return first;const baseItems=Array.isArray(first.items)?first.items.slice():[];const totalExpected=Number(first.item_count||first.total||0)||0;const needMore=first.has_more===true||(totalExpected>baseItems.length&&baseItems.length>0);if(!needMore)return first;const seen=new Set(baseItems.map((it)=>String((it&&(it.target_id||(it.card&&it.card.moment_id)||it._id))||'')).filter(Boolean));const step=Math.max(20,baseItems.length);for(let offset=baseItems.length;offset<2000;offset+=step){try{const next=await apiRequest(`/api/v2/collections/${encodeURIComponent(String(collectionId))}?limit=${step}&offset=${offset}`,{silentLog:true});const rows=Array.isArray(next&&next.items)?next.items:[];if(!rows.length)break;let added=0;for(const it of rows){const tid=String((it&&(it.target_id||(it.card&&it.card.moment_id)||it._id))||'');if(!tid||seen.has(tid))continue;seen.add(tid);baseItems.push(it);added++;}
if(next&&next.has_more===false)break;if(added===0||(totalExpected>0&&baseItems.length>=totalExpected))break;await sleep(70);}catch(_){break;}}
return{...first,items:baseItems};}
async function apiCreateCollection(title,isPublic=false){return safeApiWrite('/api/v2/collections',{method:'POST',body:{title:String(title||'').trim(),is_public:Boolean(isPublic)}});}
async function apiAddToCollection(collectionId,targetId,targetType='moment'){return safeApiWrite(`/api/v2/collections/${encodeURIComponent(String(collectionId))}/items`,{method:'POST',body:{target_type:targetType,target_id:String(targetId)}});}
async function apiRemoveFromCollection(collectionId,targetId,targetType='moment'){return safeApiWrite(`/api/v2/collections/${encodeURIComponent(String(collectionId))}/items/${encodeURIComponent(String(targetId))}?target_type=${encodeURIComponent(targetType)}`,{method:'DELETE'});}
async function apiDeleteCollection(collectionId){return safeApiWrite(`/api/v2/collections/${encodeURIComponent(String(collectionId))}`,{method:'DELETE'});}
async function apiGetModels(){const data=await apiRequest('/api/v2/completion/list/model?v2=true');const out=[];const seen=new Set();if(Array.isArray(data)){for(const series of data){const sName=String(series&&series.series_name||'其他模型');const list=Array.isArray(series&&series.models)?series.models:[];for(const m of list){const id=String(m&&m.model||'').trim();if(!id||seen.has(id))continue;seen.add(id);out.push({series:sName,model:id,name:String(m.name||m.base_name||id),price:Number(m.price||0),fixPrice:Number(m.fix_price||0),isRubii:/rubii|布丁|马卡龙|芭菲|舒芙蕾|pudding/i.test(`${sName} ${m.name||''} ${id}`),});}}}
return out;}
function extractSessionIdFromSse(rawText){const m=String(rawText||'').match(/"session_id"\s*:\s*"([a-f0-9_-]{12,64})"/i);return m?m[1]:'';}
async function apiSendMomentChat(momentId,modelId,queryText,sessionId=''){scanStoredAuth();const payload={query:String(queryText||'hi'),model:String(modelId||'rubii-plus'),moment_id:String(momentId),client_turn_id:makeUuidV4(),extra_budget:0,memory_boost:false,};if(sessionId)payload.session_id=String(sessionId);const headers={Accept:'text/event-stream, application/json','Content-Type':'application/json'};if(authToken)headers.Authorization=authToken;const controller=new AbortController();const timeoutId=setTimeout(()=>{try{controller.abort();}catch(_){}},90000);try{const res=await rawFetch(`${ORIGIN}/api/v3/completion/chat`,{method:'POST',headers,credentials:'include',body:JSON.stringify(payload),signal:controller.signal,});if(!res.ok){const errText=await res.text().catch(()=>'');let detail=errText;try{const j=JSON.parse(errText);detail=j.message||j.detail||errText;}catch(_){}
const err=new Error(`HTTP ${res.status}${detail?'：'+String(detail).slice(0,140):''}`);err.status=res.status;throw err;}
let collected='';let foundSid=sessionId||'';if(res.body&&typeof res.body.getReader==='function'){const reader=res.body.getReader();const decoder=new TextDecoder('utf-8');while(true){const{done,value}=await reader.read();if(done)break;const piece=decoder.decode(value,{stream:true});if(!foundSid){collected+=piece;foundSid=extractSessionIdFromSse(collected);if(collected.length>65536)collected=collected.slice(-4096);}}}else{collected=await res.text();if(!foundSid)foundSid=extractSessionIdFromSse(collected);}
return{ok:true,sessionId:foundSid};}catch(err){if(err&&err.name==='AbortError')throw new Error('响应超时，请在消息中心确认是否已发出');throw err;}finally{clearTimeout(timeoutId);}}
const ACCOUNT_VAULT_KEY='rbh_account_vault_v1';const ACCOUNT_CRED_PREFIX='rbh_acc_cred_v1_';const ACCOUNT_FORM_PENDING_KEY='rbh_acc_form_pending_v1';const state={view:'home',currentUser:null,savedAccounts:[],accountSwitching:false,accountCheckinRunning:false,accountCheckinStop:false,accountRefreshingId:'',authorsMap:new Map(),charsMap:new Map(),momentsMap:new Map(),authorRemarkMap:new Map(),momentRemarkMap:new Map(),roleCategory:'all',allMomentsStatusFilter:'all',allMomentsByChar:false,roleSearch:'',roleExpandedAuthorKey:'',roleExpandedCharId:'',roleExpandedAuthorCharId:'',pinnedAuthorIds:new Set(),loadingCharIds:new Set(),loadingAuthorIds:new Set(),selectedMomentIds:new Set(),scanning:false,scanStop:false,scanPaused:false,sayHiTab:'authors',sayHiUnchattedView:'flat',sayHiSearch:'',sayHiExpandedAuthorKey:'',sayHiExpandedAuthorCharId:'',sayHiExpandedCharId:'',sayHiSelectedIds:new Set(),models:DEFAULT_RUBII_MODELS.slice(),modelsLoaded:false,modelsLoading:false,selectedModel:'rubii-plus',sayHiMessage:'hi',sayHiDelayMin:1.5,sayHiDelayMax:2.5,sayHiRunning:false,sayHiStop:false,authorAutoSyncRunning:false,authorAutoSyncStop:false,newlyFoundMomentIds:new Set(),newAuthorIds:new Set(),pageMoments:[],pageScopeKey:'',pageFeedKey:'',pageLastApiUrl:'',pageClearedIds:new Set(),pageViewMode:'flat',pageExpandedAuthorKey:'',pageExpandedAuthorCharId:'',selectedPageIds:new Set(),pageSearch:'',pageOnlyUnliked:false,pageBusy:false,pvHiddenBySession:new Map(),rbMutedBySession:new Map(),sharedAuthorCache:new Map(),sharedOrigNames:new Map(),colSubTab:'author',collections:[],collectionDetailMap:new Map(),collectionItemMap:new Map(),collectedMomentIds:new Set(),expandedColIds:new Set(),colExpandedCharKey:'',loadingColIds:new Set(),colManageAutoLoaded:false,colManageLoadingAll:false,colSearch:'',colOnlyEmpty:false,colNewTitle:'',colNewPublic:false,colBusy:false,orgAuthorSearch:'',orgSelectedAuthorKey:'',orgAuthorSelectedMomentIds:new Set(),orgAuthorTargetColId:'',orgAuthorFolderSearch:'',orgTagSearch:'',orgTagSelectedIds:new Set(),orgTagTargetColId:'',orgTagFolderSearch:'',orgTagPinnedMomentIds:[],orgTagQueryBusy:false,orphanMoments:[],orphanExcludedDeleted:0,orphanExcludedHidden:0,orphanScannedOnce:false,orphanScanning:false,orphanSearch:'',selectedOrgIds:new Set(),orphanTargetColId:'',orphanFolderSearch:'',sessions:[],archiveViewMode:'all',archiveSort:'recent',archiveSearch:'',archiveExpandedKey:'',archiveRefreshingKeys:new Set(),archiveBusy:false,roundRemindEnabled:true,exportBusy:false,updateChecking:false,updateAvailable:false,latestVersion:'',updateInstallUrl:'',statusText:'准备就绪',statusTone:'info',progressPct:0,savedAt:0,};function upsertAuthor(a){if(!a||!a.id)return null;const id=String(a.id).trim();const prev=state.authorsMap.get(id);const next=prev?{...prev,...a,id,uid:a.uid||prev.uid||'',name:(a.name&&a.name!=='未命名作者'&&a.name!=='未知作者')?a.name:(prev.name||a.name||'未知作者'),avatarUrl:a.avatarUrl||prev.avatarUrl||'',sign:a.sign||prev.sign||'',level:Math.max(Number(prev.level||0),Number(a.level||0)),subscriberCount:Math.max(Number(prev.subscriberCount||0),Number(a.subscriberCount||0)),characterCount:Math.max(Number(prev.characterCount||0),Number(a.characterCount||0)),momentCount:Math.max(Number(prev.momentCount||0),Number(a.momentCount||0)),isSubscribed:typeof a.isSubscribed==='boolean'?a.isSubscribed:Boolean(prev.isSubscribed),}:{id,uid:String(a.uid||''),name:String(a.name||'未知作者'),avatarUrl:String(a.avatarUrl||''),sign:String(a.sign||''),level:Number(a.level||0)||0,subscriberCount:Number(a.subscriberCount||0)||0,characterCount:Number(a.characterCount||0)||0,momentCount:Number(a.momentCount||0)||0,isSubscribed:Boolean(a.isSubscribed),syncedAt:Number(a.syncedAt||0),};state.authorsMap.set(id,next);if(next.name&&next.name!=='未知作者'&&next.name!=='未命名作者'){state.sharedAuthorCache.set(id,next.name);state.sharedOrigNames.set(`au:${id}`,next.name);}
return next;}
function upsertCharacter(c){if(!c||!c.id)return null;const id=String(c.id).trim();const prev=state.charsMap.get(id);const authorId=String(c.authorId||(prev&&prev.authorId)||'').trim();const knownAuthor=authorId?state.authorsMap.get(authorId):null;const authorName=String((c.authorName&&c.authorName!=='未知作者'?c.authorName:'')||(prev&&prev.authorName&&prev.authorName!=='未知作者'?prev.authorName:'')||(knownAuthor?knownAuthor.name:'')).trim();if(authorId&&!knownAuthor&&authorName){upsertAuthor({id:authorId,name:authorName,isSubscribed:false});}
const next=prev?{...prev,...c,id,name:(c.name&&c.name!=='未命名角色')?c.name:(prev.name||c.name||'未命名角色'),description:(c.description&&c.description.length>=(prev.description||'').length)?c.description:(prev.description||c.description||''),authorId,authorName,avatarUrl:c.avatarUrl||prev.avatarUrl||'',coverUrl:c.coverUrl||prev.coverUrl||'',follower:Math.max(Number(prev.follower||0),Number(c.follower||0)),chat:Math.max(Number(prev.chat||0),Number(c.chat||0)),isFollowed:typeof c.isFollowed==='boolean'?c.isFollowed:(typeof c.haveFollowed==='boolean'?c.haveFollowed:Boolean(prev.isFollowed)),momentsSyncedAt:Math.max(Number(prev.momentsSyncedAt||0),Number(c.momentsSyncedAt||0)),createdAt:Math.max(Number(prev.createdAt||0),Number(c.createdAt||0),extractRubiiEntityTime(c,id)),}:{id,name:String(c.name||'未命名角色'),description:String(c.description||''),authorId,authorName,avatarUrl:String(c.avatarUrl||''),coverUrl:String(c.coverUrl||''),follower:Number(c.follower||0)||0,chat:Number(c.chat||0)||0,isFollowed:Boolean(c.isFollowed||c.haveFollowed),momentsSyncedAt:Number(c.momentsSyncedAt||0),createdAt:Number(c.createdAt||0)||extractRubiiEntityTime(c,id),};state.charsMap.set(id,next);if(next.name&&next.name!=='未命名角色'){state.sharedOrigNames.set(`ch:${id}`,next.name);}
return next;}
function upsertMoment(m){if(!m||!m.id||String(m.id).startsWith('chara_'))return null;const id=String(m.id).trim();const prev=state.momentsMap.get(id);const charId=String(m.characterId||(prev&&prev.characterId)||'').trim();const knownChar=charId?state.charsMap.get(charId):null;const authorId=String(m.authorId||(prev&&prev.authorId)||(knownChar&&knownChar.authorId)||'').trim();const knownAuthor=authorId?state.authorsMap.get(authorId):null;const authorName=String((m.authorName&&m.authorName!=='未知作者'?m.authorName:'')||(prev&&prev.authorName&&prev.authorName!=='未知作者'?prev.authorName:'')||(knownAuthor?knownAuthor.name:'')||(knownChar?knownChar.authorName:'')).trim();const charName=String((m.charName&&m.charName!=='未命名角色'?m.charName:'')||(prev&&prev.charName&&prev.charName!=='未命名角色'?prev.charName:'')||(knownChar?knownChar.name:'未命名角色')).trim();if(authorId&&!knownAuthor&&authorName){upsertAuthor({id:authorId,name:authorName,isSubscribed:false});}
if(charId&&!knownChar){upsertCharacter({id:charId,name:charName,authorId,authorName,avatarUrl:m.avatarUrl||'',coverUrl:m.coverUrl||'',isFollowed:m.isCharFollowed===true,});}else if(knownChar&&authorId&&!knownChar.authorId){knownChar.authorId=authorId;if(authorName&&!knownChar.authorName)knownChar.authorName=authorName;}
let nextStatus=prev?(prev.status||'unknown'):'unknown';if(m.status&&m.status!=='unknown'){nextStatus=m.status;}
const next=prev?{...prev,...m,id,characterId:charId,charName,title:(m.title&&m.title!=='未命名时刻')?m.title:(prev.title||m.title||'未命名时刻'),authorId,authorName,avatarUrl:m.avatarUrl||prev.avatarUrl||(knownChar&&knownChar.avatarUrl)||'',coverUrl:m.coverUrl||prev.coverUrl||(knownChar&&knownChar.coverUrl)||'',tags:(m.tags&&m.tags.length)?m.tags:(prev.tags||[]),likeCount:Math.max(Number(prev.likeCount||0),Number(m.likeCount||0)),chatCount:Math.max(Number(prev.chatCount||0),Number(m.chatCount||0)),isMain:Boolean(prev.isMain||m.isMain),orderIndex:Math.min(typeof prev.orderIndex==='number'?prev.orderIndex:999,typeof m.orderIndex==='number'?m.orderIndex:999),isLiked:m.isLiked!==null&&m.isLiked!==undefined?Boolean(m.isLiked):Boolean(prev.isLiked),status:nextStatus,hasChat:Boolean(prev.hasChat||m.hasChat||m.roundCount>0||m.lastSessionId),roundCount:Math.max(Number(prev.roundCount||0),Number(m.roundCount||0)),lastSessionId:m.lastSessionId||prev.lastSessionId||'',lastChatAt:Math.max(Number(prev.lastChatAt||0),Number(m.lastChatAt||0)),isReadonly:Boolean(prev.isReadonly||m.isReadonly),checkedAt:Math.max(Number(prev.checkedAt||0),Number(m.checkedAt||0)),createdAt:Math.max(Number(prev.createdAt||0),Number(m.createdAt||0),extractRubiiEntityTime(m,id)),}:{id,characterId:charId,charName,title:String(m.title||charName||'未命名时刻'),authorId,authorName,avatarUrl:String(m.avatarUrl||(knownChar&&knownChar.avatarUrl)||''),coverUrl:String(m.coverUrl||(knownChar&&knownChar.coverUrl)||''),tags:Array.isArray(m.tags)?m.tags:[],likeCount:Number(m.likeCount||0)||0,chatCount:Number(m.chatCount||0)||0,isMain:Boolean(m.isMain),orderIndex:typeof m.orderIndex==='number'?m.orderIndex:999,isLiked:Boolean(m.isLiked),status:nextStatus,hasChat:Boolean(m.hasChat||m.roundCount>0||m.lastSessionId),roundCount:Number(m.roundCount||0)||0,lastSessionId:String(m.lastSessionId||''),lastChatAt:Number(m.lastChatAt||0)||0,isReadonly:Boolean(m.isReadonly),checkedAt:Number(m.checkedAt||0),createdAt:Number(m.createdAt||0)||extractRubiiEntityTime(m,id),};state.momentsMap.set(id,next);return next;}
function getAuthorDisplayName(authorId,fallbackName=''){const uid=String(authorId||'').trim();const remark=uid?String(state.authorRemarkMap.get(uid)||'').trim():'';const aObj=uid?state.authorsMap.get(uid):null;const raw=(aObj&&aObj.name)||fallbackName||'未知作者';if(remark&&remark!==raw)return`${remark} (${raw})`;return remark||raw;}
function getAuthorShortUid(authorId,fallbackUid=''){if(fallbackUid)return String(fallbackUid).trim();const a=authorId?state.authorsMap.get(authorId):null;if(a&&a.uid)return a.uid;return authorId?authorId.slice(0,8):'';}
function getMomentDisplayTitle(m){if(!m)return'未命名时刻';const rem=String(state.momentRemarkMap.get(m.id)||'').trim();return rem||m.title||m.charName||'未命名时刻';}
function getMomentsForCharacter(charId){const list=[];for(const m of state.momentsMap.values()){if(m.characterId===charId)list.push(m);}
list.sort((a,b)=>{const aNew=state.newlyFoundMomentIds.has(a.id)?1:0;const bNew=state.newlyFoundMomentIds.has(b.id)?1:0;if(aNew!==bNew)return bNew-aNew;const ta=Number(a.createdAt||0)||extractRubiiEntityTime(a,a.id);const tb=Number(b.createdAt||0)||extractRubiiEntityTime(b,b.id);if(tb!==ta)return tb-ta;if((a.orderIndex??999)!==(b.orderIndex??999))return(a.orderIndex??999)-(b.orderIndex??999);return Number(b.chatCount||0)-Number(a.chatCount||0);});return list;}
function getLikedMomentsList(){return[...state.momentsMap.values()].filter((m)=>m.isLiked);}
function getFollowedCharsCount(){let n=0;for(const c of state.charsMap.values())if(c.isFollowed)n++;return n;}
function getSubscribedAuthorsCount(){let n=0;for(const a of state.authorsMap.values())if(a.isSubscribed)n++;return n;}
const SHARED_AUTHOR_CACHE_KEY='rbh_author_cache_v1';const SHARED_ORIG_NAMES_KEY='rbh_orig_names_v1';const SHARED_PINNED_AUTHORS_KEY='rbh_pinned_authors_v1';const UI_PREFS_KEY='rbh_ui_prefs_v1';const PV_HIDDEN_LIMIT_ENTRIES=1500;const PV_HIDDEN_LIMIT_BYTES=500*1024;let pvCapacityWarned=false;function makeTextAnchorEntry(rawText){const s=String(rawText||'');if(s.length<=160)return{full:s,textLen:s.length,preview:s.slice(0,80)};return{startAnchor:s.slice(0,48),endAnchor:s.slice(-40),textLen:s.length,preview:s.slice(0,80),};}
function findAnchorRangeInText(fullText,entry){if(!fullText||!entry)return null;if(typeof entry==='string'){const i=fullText.indexOf(entry);return i>=0?{start:i,end:i+entry.length}:null;}
if(entry.full){const i=fullText.indexOf(entry.full);return i>=0?{start:i,end:i+entry.full.length}:null;}
if(entry.startAnchor&&entry.endAnchor){const sIdx=fullText.indexOf(entry.startAnchor);if(sIdx<0)return null;const expectEnd=sIdx+Math.max(entry.startAnchor.length,Number(entry.textLen||0)-entry.endAnchor.length);let eIdx=fullText.indexOf(entry.endAnchor,Math.max(sIdx+entry.startAnchor.length,expectEnd-60));if(eIdx<0)eIdx=fullText.indexOf(entry.endAnchor,sIdx+entry.startAnchor.length);if(eIdx>=0)return{start:sIdx,end:eIdx+entry.endAnchor.length};}
return null;}
function getSessionPvRule(sessionId){const sid=String(sessionId||'');if(!state.pvHiddenBySession.has(sid)){state.pvHiddenBySession.set(sid,{hiddenIdx:[],foldedIdx:[],snippets:{},folds:{}});}
return state.pvHiddenBySession.get(sid);}
async function savePvHiddenCacheNow(){const cleaned={};let totalEntries=0;for(const[sid,rule]of state.pvHiddenBySession.entries()){if(!sid||!rule)continue;const hiddenIdx=[...new Set((rule.hiddenIdx||[]).map(Number).filter(Number.isFinite))];const foldedIdx=[...new Set((rule.foldedIdx||[]).map(Number).filter(Number.isFinite))];const snippets={};if(rule.snippets&&typeof rule.snippets==='object'){for(const[k,arr]of Object.entries(rule.snippets)){if(Array.isArray(arr)&&arr.length){snippets[k]=arr;totalEntries+=arr.length;}}}
const folds={};if(rule.folds&&typeof rule.folds==='object'){for(const[k,arr]of Object.entries(rule.folds)){if(Array.isArray(arr)&&arr.length){folds[k]=arr;totalEntries+=arr.length;}}}
totalEntries+=hiddenIdx.length+foldedIdx.length;if(hiddenIdx.length||foldedIdx.length||Object.keys(snippets).length||Object.keys(folds).length){cleaned[sid]={hiddenIdx,foldedIdx,snippets,folds};}}
const serialized=JSON.stringify(cleaned);await storeSet(storageKey('pv_hidden_v1'),serialized);if(!pvCapacityWarned&&(totalEntries>=PV_HIDDEN_LIMIT_ENTRIES||serialized.length>=PV_HIDDEN_LIMIT_BYTES)){pvCapacityWarned=true;showPortalToast(`隐藏/折叠缓存已达 ${totalEntries} 条（约 ${Math.round(serialized.length/1024)} KB），建议导出纯净版后按需清理`,'warn');}}
async function loadSharedGlobalCaches(){try{const rawAu=await storeGet(SHARED_AUTHOR_CACHE_KEY,null);const auObj=typeof rawAu==='string'?JSON.parse(rawAu):rawAu;if(auObj&&typeof auObj==='object'){for(const[k,v]of Object.entries(auObj))if(k&&v)state.sharedAuthorCache.set(k,String(v));}
const rawOrig=await storeGet(SHARED_ORIG_NAMES_KEY,null);const origObj=typeof rawOrig==='string'?JSON.parse(rawOrig):rawOrig;if(origObj&&typeof origObj==='object'){for(const[k,v]of Object.entries(origObj))if(k&&v)state.sharedOrigNames.set(k,String(v));}
const rawPins=await storeGet(SHARED_PINNED_AUTHORS_KEY,null);const pinsArr=typeof rawPins==='string'?JSON.parse(rawPins):rawPins;if(Array.isArray(pinsArr)){state.pinnedAuthorIds.clear();pinsArr.forEach((id)=>{if(id)state.pinnedAuthorIds.add(String(id));});}}catch(_){}}
let saveTimer=0;function scheduleSaveCache(){if(saveTimer)return;saveTimer=setTimeout(()=>{saveTimer=0;void saveCacheNow();},1500);}
async function saveCacheNow(){clearTimeout(saveTimer);saveTimer=0;state.savedAt=Date.now();const cleanAuRemarks={};for(const[k,v]of state.authorRemarkMap.entries()){const tv=String(v||'').trim();if(k&&tv)cleanAuRemarks[k]=tv;}
const cleanMoRemarks={};for(const[k,v]of state.momentRemarkMap.entries()){const tv=String(v||'').trim();if(k&&tv)cleanMoRemarks[k]=tv;}
const cleanSessions=(state.sessions||[]).filter((s)=>s&&s.sessionId&&!s.error);await Promise.all([storeSet(storageKey('items_v1'),{savedAt:state.savedAt,authors:[...state.authorsMap.values()],chars:[...state.charsMap.values()],moments:[...state.momentsMap.values()],collections:state.collections,collectionItemsByCol:Object.fromEntries([...state.collectionItemMap.entries()].map(([cid,s])=>[cid,[...s]])),collectedMomentIds:[...state.collectedMomentIds],pinnedAuthorIds:[...state.pinnedAuthorIds],selectedModel:state.selectedModel,sayHiMessage:state.sayHiMessage,sayHiDelayMin:state.sayHiDelayMin,sayHiDelayMax:state.sayHiDelayMax,}),storeSet(storageKey('chat_meta_v1'),{savedAt:state.savedAt,sessions:cleanSessions,}),storeSet(storageKey('remarks_v1'),{authorRemarks:cleanAuRemarks,momentRemarks:cleanMoRemarks,}),savePvHiddenCacheNow(),storeSet(SHARED_AUTHOR_CACHE_KEY,Object.fromEntries([...state.sharedAuthorCache.entries()].slice(-1500))),storeSet(SHARED_ORIG_NAMES_KEY,Object.fromEntries([...state.sharedOrigNames.entries()].slice(-2500))),storeSet(SHARED_PINNED_AUTHORS_KEY,[...state.pinnedAuthorIds]),]);}
async function loadCachedDataForAccount(){await loadSharedGlobalCaches();try{let itemsRaw=await storeGet(storageKey('items_v1'),null);let chatRaw=await storeGet(storageKey('chat_meta_v1'),null);let remRaw=await storeGet(storageKey('remarks_v1'),null);let pvRaw=await storeGet(storageKey('pv_hidden_v1'),null);let migratedFromLegacy=false;if(!itemsRaw){const legacy=await storeGet(storageKey('graph_v3'),null);if(legacy){const parsedLeg=typeof legacy==='string'?JSON.parse(legacy):legacy;itemsRaw=parsedLeg;chatRaw={sessions:parsedLeg&&parsedLeg.sessions?parsedLeg.sessions:[]};remRaw={authorRemarks:parsedLeg&&parsedLeg.authorRemarks,momentRemarks:parsedLeg&&parsedLeg.momentRemarks};migratedFromLegacy=true;}}
const data=typeof itemsRaw==='string'?JSON.parse(itemsRaw):itemsRaw;if(data&&typeof data==='object'){state.authorsMap.clear();state.charsMap.clear();state.momentsMap.clear();if(Array.isArray(data.authors))data.authors.forEach((a)=>upsertAuthor(a));if(Array.isArray(data.chars))data.chars.forEach((c)=>upsertCharacter(c));if(Array.isArray(data.moments))data.moments.forEach((m)=>upsertMoment(m));if(Array.isArray(data.collections))state.collections=data.collections;state.collectionItemMap.clear();if(data.collectionItemsByCol&&typeof data.collectionItemsByCol==='object'){for(const[cid,arr]of Object.entries(data.collectionItemsByCol)){if(cid&&Array.isArray(arr))state.collectionItemMap.set(cid,new Set(arr.filter(Boolean).map(String)));}
rebuildCollectedMomentIds();}else{state.collectedMomentIds.clear();if(Array.isArray(data.collectedMomentIds)&&data.collectedMomentIds.length){state.collectionItemMap.set('__legacy__',new Set(data.collectedMomentIds.filter(Boolean).map(String)));rebuildCollectedMomentIds();}}
if(Array.isArray(data.pinnedAuthorIds)&&data.pinnedAuthorIds.length){let mergedPin=false;data.pinnedAuthorIds.forEach((id)=>{if(id&&!state.pinnedAuthorIds.has(String(id))){state.pinnedAuthorIds.add(String(id));mergedPin=true;}});if(mergedPin)void storeSet(SHARED_PINNED_AUTHORS_KEY,[...state.pinnedAuthorIds]);}
if(typeof data.selectedModel==='string'&&data.selectedModel)state.selectedModel=data.selectedModel;if(typeof data.sayHiMessage==='string'&&data.sayHiMessage.trim())state.sayHiMessage=data.sayHiMessage;if(Number.isFinite(Number(data.sayHiDelayMin))&&Number(data.sayHiDelayMin)>=1.0)state.sayHiDelayMin=Number(data.sayHiDelayMin);if(Number.isFinite(Number(data.sayHiDelayMax))&&Number(data.sayHiDelayMax)>=state.sayHiDelayMin)state.sayHiDelayMax=Number(data.sayHiDelayMax);state.savedAt=Number(data.savedAt||0);}
const chatData=typeof chatRaw==='string'?JSON.parse(chatRaw):chatRaw;if(chatData&&Array.isArray(chatData.sessions))state.sessions=chatData.sessions;const remData=typeof remRaw==='string'?JSON.parse(remRaw):remRaw;state.authorRemarkMap.clear();state.momentRemarkMap.clear();if(remData&&typeof remData==='object'){if(remData.authorRemarks&&typeof remData.authorRemarks==='object'){for(const[k,v]of Object.entries(remData.authorRemarks))if(k&&v)state.authorRemarkMap.set(k,String(v));}
if(remData.momentRemarks&&typeof remData.momentRemarks==='object'){for(const[k,v]of Object.entries(remData.momentRemarks))if(k&&v)state.momentRemarkMap.set(k,String(v));}}
const pvData=typeof pvRaw==='string'?JSON.parse(pvRaw):pvRaw;state.pvHiddenBySession.clear();if(pvData&&typeof pvData==='object'){for(const[sid,rule]of Object.entries(pvData)){if(sid&&rule&&typeof rule==='object')state.pvHiddenBySession.set(sid,rule);}}
if(migratedFromLegacy)void saveCacheNow();}catch(_){}
if(uiReady)renderAll();}
function parseDailyCheckInFromTx(rows,utcTodayKey=getTodayUtcDateKey()){if(!Array.isArray(rows)||!rows.length)return null;for(const it of rows){if(!it||typeof it!=='object')continue;const typeStr=String(it.type||'').toLowerCase();const descStr=String(it.description||'').trim();if(!(typeStr==='daily'||/daily\s*ruby|每日奖励|签到/i.test(descStr)))continue;const ts=parseDateTimestamp(it.timestamp||it.created_at||it.createdAt);const utcDate=ts?formatUtcDateOnly(ts):String(it.timestamp||'').slice(0,10);if(utcDate===utcTodayKey){return{date:utcTodayKey,amount:Number(it.amount||30)||30,at:ts?formatDateTimeShort(ts):String(it.timestamp||'')};}}
return null;}
async function loadAccountVault(){try{const raw=await storeGet(ACCOUNT_VAULT_KEY,null);const parsed=typeof raw==='string'?JSON.parse(raw):raw;if(Array.isArray(parsed)){state.savedAccounts=parsed.filter((a)=>a&&a.id&&a.email).map((a)=>({id:String(a.id),note:String(a.note||a.email.split('@')[0]||'未命名账号'),email:String(a.email).trim(),userId:String(a.userId||''),uid:String(a.uid||''),scope:String(a.scope||(a.userId?computeScopeFromUid(a.userId):'')),username:String(a.username||''),avatarUrl:String(a.avatarUrl||''),hasPwd:Boolean(a.hasPwd),token:a.token!=null&&Number.isFinite(Number(a.token))?Number(a.token):null,plusExpiresAt:String(a.plusExpiresAt||''),proExpiresAt:String(a.proExpiresAt||''),premiumExpiresAt:String(a.premiumExpiresAt||''),isRubiiPlus:Boolean(a.isRubiiPlus),vipBadges:Array.isArray(a.vipBadges)?a.vipBadges:[],lastCheckInDate:String(a.lastCheckInDate||''),lastCheckInReward:Number(a.lastCheckInReward||0)||0,lastCheckInAt:String(a.lastCheckInAt||''),rubyWatchEnabled:a.rubyWatchEnabled===undefined?true:Boolean(a.rubyWatchEnabled),billCache:a.billCache&&typeof a.billCache==='object'?a.billCache:null,infoUpdatedAt:Number(a.infoUpdatedAt||0),lastErr:String(a.lastErr||''),}));}}catch(_){state.savedAccounts=[];}}
async function saveAccountVault(){await storeSet(ACCOUNT_VAULT_KEY,state.savedAccounts.slice(0,50));}
async function getAccountCred(id){return id?gmVaultGet(ACCOUNT_CRED_PREFIX+String(id),''):'';}
async function setAccountCred(id,pwd){return id?gmVaultSet(ACCOUNT_CRED_PREFIX+String(id),String(pwd||'')):false;}
async function clearAccountCred(id){if(id)await gmVaultDelete(ACCOUNT_CRED_PREFIX+String(id));}
function findMatchedSavedAccount(userSnap=state.currentUser){if(!userSnap)return null;const uid=String(userSnap.id||'').trim();const email=String(userSnap.email||'').trim().toLowerCase();return state.savedAccounts.find((a)=>(uid&&a.userId&&a.userId===uid)||(email&&a.email&&a.email.toLowerCase()===email))||null;}
function buildUserSnapshot(u,txHit=null){return{id:String(u._id||''),uid:String(u.uid||''),name:String(u.name||'未命名用户'),email:String(u.email||''),avatarUrl:resolveRubiiMedia(u.avatar),token:Number(u.token!=null?u.token:0)||0,plusExpiresAt:String(u.plus_expires_at||''),proExpiresAt:String(u.pro_expires_at||''),premiumExpiresAt:String(u.premium_expires_at||''),isRubiiPlus:Boolean(u.is_rubii_plus),vipBadges:extractVipBadges(u),checkedInToday:Boolean(txHit),todayReward:txHit?Number(txHit.amount||30):0,todayCheckInAt:txHit?String(txHit.at||''):'',updatedAt:Date.now(),};}
function applyUserSnapshotToAccount(acc,snap){if(!acc||!snap)return;if(snap.id){acc.userId=snap.id;acc.scope=computeScopeFromUid(snap.id);}
if(snap.uid)acc.uid=snap.uid;if(snap.name)acc.username=snap.name;if(snap.avatarUrl)acc.avatarUrl=snap.avatarUrl;acc.token=snap.token;acc.plusExpiresAt=snap.plusExpiresAt||'';acc.proExpiresAt=snap.proExpiresAt||'';acc.premiumExpiresAt=snap.premiumExpiresAt||'';acc.isRubiiPlus=Boolean(snap.isRubiiPlus);acc.vipBadges=snap.vipBadges||[];const utcToday=getTodayUtcDateKey();if(snap.checkedInToday){acc.lastCheckInDate=utcToday;acc.lastCheckInReward=snap.todayReward||30;acc.lastCheckInAt=snap.todayCheckInAt||'';}else if(acc.lastCheckInDate&&acc.lastCheckInDate>utcToday){acc.lastCheckInDate='';}
acc.infoUpdatedAt=Date.now();acc.lastErr='';}
function getRubyWatchPrefKey(scope=accountScope){return`rbh_ruby_watch_${scope||'default'}`;}
function isRubyWatchEnabledForCurrent(){const matched=findMatchedSavedAccount(state.currentUser);if(matched)return matched.rubyWatchEnabled!==false;try{const v=W.localStorage.getItem(getRubyWatchPrefKey());return v==='0'?false:true;}catch(_){return true;}}
function setRubyWatchEnabledForCurrent(val){const flag=Boolean(val);const matched=findMatchedSavedAccount(state.currentUser);if(matched){matched.rubyWatchEnabled=flag;void saveAccountVault();}
try{W.localStorage.setItem(getRubyWatchPrefKey(),flag?'1':'0');}catch(_){}}
function parseModelLabelFromTxDesc(desc){const s=String(desc||'').trim();if(!s)return'对话消耗';const m=s.match(/使用模型[:：]\s*([^，,。]+)/);if(m&&m[1])return m[1].trim();return s.slice(0,28);}
function summarizeTransactionsForDays(rows){const todayKey=getTodayDateKey();const yesterdayKey=getYesterdayDateKey();const todayMap=new Map();const yestMap=new Map();let todayTotal=0;let todayCount=0;let yesterdayTotal=0;let yesterdayCount=0;let latestSpentTs=0;let latestSpentAmount=0;let latestSpentKey='';for(const it of(rows||[])){if(!it||typeof it!=='object')continue;const amt=Number(it.amount||0);const isSpent=String(it.category||'').toLowerCase()==='spent'||amt<0;if(!isSpent||amt===0)continue;const absAmt=Math.abs(amt);const ts=parseDateTimestamp(it.timestamp||it.created_at||it.createdAt);const dayKey=ts?formatDateOnly(ts):String(it.timestamp||'').slice(0,10);const txKey=`${it.timestamp||ts}|${amt}|${String(it.description||'').slice(0,24)}`;if(ts>latestSpentTs){latestSpentTs=ts;latestSpentAmount=absAmt;latestSpentKey=txKey;}
const model=parseModelLabelFromTxDesc(it.description);if(dayKey===todayKey){todayTotal+=absAmt;todayCount++;const prev=todayMap.get(model)||{model,total:0,count:0};prev.total+=absAmt;prev.count++;todayMap.set(model,prev);}else if(dayKey===yesterdayKey){yesterdayTotal+=absAmt;yesterdayCount++;const prev=yestMap.get(model)||{model,total:0,count:0};prev.total+=absAmt;prev.count++;yestMap.set(model,prev);}}
const toSorted=(mp)=>[...mp.values()].sort((a,b)=>b.total-a.total||b.count-a.count);return{todayKey,yesterdayKey,todayTotal:Number(todayTotal.toFixed(2)),todayCount,todayByModel:toSorted(todayMap).slice(0,6),yesterdayTotal:Number(yesterdayTotal.toFixed(2)),yesterdayCount,yesterdayByModel:toSorted(yestMap).slice(0,6),latestSpentTs,latestSpentAmount,latestSpentKey,fetchedAt:Date.now(),};}
async function fetchRecentDaysBillSummary(tokenOverride=undefined,credentials='include',maxPages=6){const yesterdayKey=getYesterdayDateKey();const collected=[];const seen=new Set();let checkInHit=null;for(let page=1;page<=maxPages;page++){const rows=await apiGetTransactions('all',page,20,tokenOverride,credentials);if(!rows.length)break;if(page===1)checkInHit=parseDailyCheckInFromTx(rows);let oldestDay='';for(const r of rows){const k=`${r.timestamp||''}|${r.amount}|${r.type||''}|${r.description||''}`;if(!seen.has(k)){seen.add(k);collected.push(r);}
const ts=parseDateTimestamp(r.timestamp||r.created_at||r.createdAt);const dk=ts?formatDateOnly(ts):String(r.timestamp||'').slice(0,10);if(dk&&(!oldestDay||dk<oldestDay))oldestDay=dk;}
if(rows.length<20)break;if(oldestDay&&oldestDay<yesterdayKey)break;await sleep(70);}
const summary=summarizeTransactionsForDays(collected);summary.checkInHit=checkInHit;return summary;}
let lastSeenSpentKey='';let lastSeenSpentTs=0;let rubyWatchBaselineReady=false;let rubyCheckPendingTimer=0;async function primeRubyWatchBaseline(){try{const rows=await apiGetTransactions('all',1,6);const sum=summarizeTransactionsForDays(rows);if(sum.latestSpentKey){lastSeenSpentKey=sum.latestSpentKey;lastSeenSpentTs=sum.latestSpentTs;}
rubyWatchBaselineReady=true;}catch(_){}}
function showRubyFlyBubble(spentAbs){const val=Number(spentAbs);if(!Number.isFinite(val)||val<=0)return;const portal=ensurePortal();const b=document.createElement('div');b.className='rbh-ruby-fly';const rand=(min,max)=>min+Math.random()*(max-min);const sparkSvg='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.5 L9.45 6.55 L15.5 8 L9.45 9.45 L8 15.5 L6.55 9.45 L0.5 8 L6.55 6.55 Z"/></svg>';let x=W.innerWidth-52;let y=Math.round(W.innerHeight*0.45);let side='right';try{if(fab){const rc=fab.getBoundingClientRect();if(rc.width>0&&rc.height>0){y=Math.round(rc.top+rc.height*rand(0.14,0.54));if(rc.left<W.innerWidth/2){side='left';x=Math.round(rc.right+rand(4,14));}else{side='right';x=Math.round(rc.left-rand(4,14));}}}}catch(_){}
const starCount=Math.random()<0.6?5:4;const zones=[{lx:[-6,18],ty:[-6,18]},{lx:[78,106],ty:[-10,20]},{lx:[74,106],ty:[70,104]},{lx:[-4,24],ty:[72,104]},{lx:[34,68],ty:[-16,4]},{lx:[32,66],ty:[84,108]},].sort(()=>Math.random()-0.5).slice(0,starCount);const goldCount=Math.random()<0.45?2:1;const tones=[];for(let i=0;i<starCount;i++){if(i<goldCount)tones.push('gold');else if(i===goldCount)tones.push('pink');else tones.push(Math.random()<0.55?'soft':'pink');}
tones.sort(()=>Math.random()-0.5);const starsHtml=zones.map((z,idx)=>{const tone=tones[idx];const isMain=idx<2;const lx=rand(z.lx[0],z.lx[1]).toFixed(1);const ty=rand(z.ty[0],z.ty[1]).toFixed(1);const sz=(tone==='gold'?rand(8.6,12.2):(isMain?rand(7.4,10.6):rand(5.4,8.0))).toFixed(1);const smax=(tone==='gold'?rand(0.88,1.0):(isMain?rand(0.76,0.96):rand(0.45,0.74))).toFixed(2);const sdur=rand(0.88,1.48).toFixed(2);const sdel=rand(0.05,0.95).toFixed(2);const sdx=rand(-5,5).toFixed(1);const sdy=rand(-7,-2).toFixed(1);return`<span class="rbh-rf-star ${tone}" aria-hidden="true" style="left:${lx}%;top:${ty}%;width:${sz}px;height:${sz}px;--smax:${smax};--sdur:${sdur}s;--sdel:${sdel}s;--sdx:${sdx}px;--sdy:${sdy}px;">${sparkSvg}</span>`;}).join('');b.innerHTML=`<span class="rbh-rf-sway">`+`<span class="rbh-rf-core"><span class="rbh-rf-num">-${escHtml(formatRubyNumber(val))}</span>${starsHtml}</span>`+`</span>`;const roll=Math.random();const curveMode=roll<0.34?'sway':(roll<0.64?'arc':(roll<0.84?'feather':'mist'));const durMs=Math.round(rand(4250,4850));const rise=Math.round(rand(78,106));const openDir=side==='left'?1:-1;b.dataset.curve=curveMode;b.style.setProperty('--dur',`${(durMs/1000).toFixed(2)}s`);b.style.setProperty('--rise',`${-rise}px`);if(curveMode==='sway'){const dir=Math.random()<0.5?1:-1;const amp=rand(8.5,14.5);const tilt=rand(1.6,3.0);const swayDur=rand(3.1,4.0);b.style.setProperty('--amp',`${(dir*amp).toFixed(1)}px`);b.style.setProperty('--amp-neg',`${(-dir*amp).toFixed(1)}px`);b.style.setProperty('--tilt',`${(dir*tilt).toFixed(2)}deg`);b.style.setProperty('--tilt-neg',`${(-dir*tilt).toFixed(2)}deg`);b.style.setProperty('--sway-dur',`${swayDur.toFixed(2)}s`);}else if(curveMode==='arc'){const useOpen=Math.random()<0.78;const arcDir=useOpen?openDir:-openDir;const arcDist=useOpen?rand(17,29):rand(8,14);const arcRot=rand(2.0,4.0);b.style.setProperty('--arc-x',`${(arcDir*arcDist).toFixed(1)}px`);b.style.setProperty('--arc-r',`${(arcDir*arcRot).toFixed(2)}deg`);}else if(curveMode==='feather'){const fOut=rand(15,24);const fBack=fOut*rand(0.28,0.48);const fRot1=rand(2.0,3.5);const fRot2=rand(0.6,1.4);b.style.setProperty('--f-x1',`${(openDir*fOut).toFixed(1)}px`);b.style.setProperty('--f-x2',`${(openDir*fBack).toFixed(1)}px`);b.style.setProperty('--f-r1',`${(openDir*fRot1).toFixed(2)}deg`);b.style.setProperty('--f-r2',`${(-openDir*fRot2).toFixed(2)}deg`);}else{const dir=Math.random()<0.5?1:-1;const mX=rand(5.2,8.8);const mR=rand(1.0,1.9);b.style.setProperty('--m-x1',`${(dir*mX).toFixed(1)}px`);b.style.setProperty('--m-x2',`${(-dir*mX*0.35).toFixed(1)}px`);b.style.setProperty('--m-r1',`${(dir*mR).toFixed(2)}deg`);b.style.setProperty('--m-r2',`${(-dir*mR*0.5).toFixed(2)}deg`);}
b.style.top=`${Math.max(44,Math.min(W.innerHeight-68,y))}px`;if(side==='left'){b.style.left=`${Math.max(8,Math.min(W.innerWidth-104,x))}px`;}else{const rightOff=Math.max(8,Math.min(W.innerWidth-104,W.innerWidth-x));b.style.right=`${rightOff}px`;}
portal.appendChild(b);setTimeout(()=>b.remove(),durMs+260);}
async function checkLatestSpentAndPop(attempt=1){if(!isRubyWatchEnabledForCurrent())return;try{const[rows,me]=await Promise.all([apiGetTransactions('all',1,6),apiGetMe().catch(()=>null),]);if(me&&me._id&&state.currentUser&&state.currentUser.id===String(me._id)){const newTok=Number(me.token!=null?me.token:state.currentUser.token);if(Number.isFinite(newTok)){state.currentUser.token=newTok;const matched=findMatchedSavedAccount(state.currentUser);if(matched){matched.token=newTok;void saveAccountVault();}
if(uiReady&&(state.view==='home'||state.view==='accounts'))renderAll();}}
const sum=summarizeTransactionsForDays(rows);if(!rubyWatchBaselineReady){lastSeenSpentKey=sum.latestSpentKey;lastSeenSpentTs=sum.latestSpentTs;rubyWatchBaselineReady=true;return;}
const isFresh=sum.latestSpentKey&&sum.latestSpentKey!==lastSeenSpentKey&&sum.latestSpentTs>=lastSeenSpentTs&&(Date.now()-sum.latestSpentTs)<120000;if(isFresh&&sum.latestSpentAmount>0){lastSeenSpentKey=sum.latestSpentKey;lastSeenSpentTs=sum.latestSpentTs;showRubyFlyBubble(sum.latestSpentAmount);return;}
if(attempt<3){const nextDelay=attempt===1?2200:3200;rubyCheckPendingTimer=setTimeout(()=>void checkLatestSpentAndPop(attempt+1),nextDelay);}}catch(_){}}
function onPageChatSettled(){setTimeout(()=>void refreshCurrentActiveChatSession({showBubble:false,preferLight:true}),900);if(!state.sayHiRunning&&isRubyWatchEnabledForCurrent()){clearTimeout(rubyCheckPendingTimer);rubyCheckPendingTimer=setTimeout(()=>void checkLatestSpentAndPop(1),1200);}}
function getYesterdayNoticeShownKey(scope=accountScope){return`rbh_yest_bill_shown_${scope||'default'}`;}
async function maybeAutoShowYesterdayBillAfterCheckIn(accOrSnap,forceFetch=false){const todayKey=getTodayDateKey();const scope=(accOrSnap&&accOrSnap.scope)||accountScope;const storeK=getYesterdayNoticeShownKey(scope);try{if(W.localStorage.getItem(storeK)===todayKey)return;}catch(_){}
try{let bill=(accOrSnap&&accOrSnap.billCache&&accOrSnap.billCache.todayKey===todayKey)?accOrSnap.billCache:null;if(!bill&&forceFetch){bill=await fetchRecentDaysBillSummary(undefined,'include',6);const matched=findMatchedSavedAccount(state.currentUser);if(matched){matched.billCache=bill;await saveAccountVault();}}
if(!bill)return;try{W.localStorage.setItem(storeK,todayKey);}catch(_){}
if(panel&&!panel.hidden&&(state.view==='accounts'||state.view==='home')){const label=(accOrSnap&&(accOrSnap.note||accOrSnap.name))||(state.currentUser&&state.currentUser.name)||'当前账号';openRubyBillFloatCard({title:`昨日消耗总计 · ${bill.yesterdayKey}`,accountLabel:label,balance:accOrSnap&&accOrSnap.token!=null?accOrSnap.token:(state.currentUser?state.currentUser.token:null),bill,focusYesterday:true,isCurrentAccount:true,accountObj:findMatchedSavedAccount(state.currentUser),autoRefresh:false,});}}catch(_){}}
async function syncCurrentUserSnapshot(silent=true,tryClaim=false){scanStoredAuth();try{let claimRes=null;if(tryClaim){claimRes=await apiClaimDailyRuby(undefined,'include');if(claimRes&&claimRes.claimed)await sleep(350);}
const u=await apiGetMe();if(!u||!u._id){if(!silent)showToast('当前未登录 Rubii 账号','warn');return null;}
const nextScope=computeScopeFromUid(u._id);if(nextScope!=='default'&&nextScope!==accountScope){accountScope=nextScope;rubyWatchBaselineReady=false;lastSeenSpentKey='';lastSeenSpentTs=0;resetAccountScopedMemoryState();await loadCachedDataForAccount();}
let txHit=null;let txAllRows=null;try{txAllRows=await apiGetTransactions('all',1,20);txHit=parseDailyCheckInFromTx(txAllRows);if(!txHit)txHit=parseDailyCheckInFromTx(await apiGetEarnedTransactions(1,20));}catch(_){}
if(!txHit&&claimRes&&claimRes.claimed){txHit={date:getTodayUtcDateKey(),amount:claimRes.reward||30,at:formatDateTimeShort(Date.now())};}
if(txAllRows&&!rubyWatchBaselineReady){const baseSum=summarizeTransactionsForDays(txAllRows);if(baseSum.latestSpentKey){lastSeenSpentKey=baseSum.latestSpentKey;lastSeenSpentTs=baseSum.latestSpentTs;}
rubyWatchBaselineReady=true;}
const snap=buildUserSnapshot(u,txHit);snap.claimedNow=Boolean(claimRes&&claimRes.claimed);snap.claimedReward=(claimRes&&claimRes.reward)||0;state.currentUser=snap;const matched=findMatchedSavedAccount(snap);if(matched){applyUserSnapshotToAccount(matched,snap);await saveAccountVault();}
if(uiReady&&(state.view==='home'||state.view==='accounts'))renderAll();if(snap.checkedInToday&&uiReady&&panel&&!panel.hidden&&state.view==='accounts'){void maybeAutoShowYesterdayBillAfterCheckIn(matched||snap,true);}
return snap;}catch(err){if(!silent)showToast(`读取当前账号失败：${err&&err.message?err.message:err}`,'warn');return null;}}
function applyRubiiBrowserSession(accessToken,refreshToken){const pureTok=String(accessToken||'').replace(/^Bearer\s+/i,'').trim();if(!pureTok)return false;try{W.localStorage.setItem('accessToken',pureTok);}catch(_){}
try{const maxAge=60*60*24*14;document.cookie=`accessToken=${encodeURIComponent(pureTok)}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;if(refreshToken)document.cookie=`rubii_refresh=${encodeURIComponent(String(refreshToken).trim())}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;}catch(_){}
authToken=normalizeBearer(pureTok);return true;}
function clearRubiiBrowserSession(){try{W.localStorage.removeItem('accessToken');}catch(_){}
try{document.cookie='accessToken=; path=/; max-age=0; SameSite=Lax; Secure';document.cookie='rubii_refresh=; path=/; max-age=0; SameSite=Lax; Secure';}catch(_){}
authToken='';}
async function silentCheckInOneAccountOmit(acc,pwd,tryClaim=true){try{const env=await apiLoginPassword(acc.email,pwd,'omit');const d=env&&env.data?env.data:{};const accessTok=String((d.session&&d.session.access_token)||'').trim();if(!accessTok)return{ok:false,reason:'登录响应未返回有效令牌'};let claimRes=null;if(tryClaim){claimRes=await apiClaimDailyRuby(accessTok,'omit');await sleep(claimRes&&claimRes.claimed?600:300);}else{await sleep(260);}
let finalUser=d.user||null;try{const me=await apiGetMe(accessTok,'omit');if(me&&me._id)finalUser=me;}catch(_){}
let txHit=null;let billSnap=null;try{billSnap=await fetchRecentDaysBillSummary(accessTok,'omit',3);txHit=billSnap.checkInHit||parseDailyCheckInFromTx(await apiGetEarnedTransactions(1,20,accessTok,'omit'));}catch(_){}
if(!txHit&&claimRes&&claimRes.claimed){txHit={date:getTodayUtcDateKey(),amount:claimRes.reward||30,at:formatDateTimeShort(Date.now())};}
if(finalUser){const snap=buildUserSnapshot(finalUser,txHit);if(!snap.checkedInToday&&tryClaim){await sleep(600);try{const tx2=parseDailyCheckInFromTx(await apiGetEarnedTransactions(1,20,accessTok,'omit'));if(tx2){snap.checkedInToday=true;snap.todayReward=tx2.amount;snap.todayCheckInAt=tx2.at;}}catch(_){}}
applyUserSnapshotToAccount(acc,snap);if(billSnap)acc.billCache=billSnap;}
try{await apiLogout(accessTok,'omit');}catch(_){}
return{ok:true,claimedNow:Boolean(claimRes&&claimRes.claimed),reward:(claimRes&&claimRes.reward)||0,checkedInToday:acc.lastCheckInDate===getTodayUtcDateKey(),};}catch(err){return{ok:false,reason:String(err&&err.message?err.message:err)};}}
async function refreshSingleSavedAccount(acc){if(!acc||state.accountCheckinRunning||state.accountSwitching||state.accountRefreshingId)return;const matched=findMatchedSavedAccount();const isCur=Boolean(matched&&matched.id===acc.id);const utcToday=getTodayUtcDateKey();const alreadyChecked=isCur?Boolean((state.currentUser&&state.currentUser.checkedInToday)||acc.lastCheckInDate===utcToday):(acc.lastCheckInDate===utcToday);state.accountRefreshingId=acc.id;renderAll();let finalMsg='';let finalTone='ok';try{if(isCur){setProgress(alreadyChecked?'刷新余额':'签到中',40);setStatus(alreadyChecked?`正在刷新「${acc.note}」余额...`:`正在为「${acc.note}」领取每日 +30 Ruby...`);const snap=await syncCurrentUserSnapshot(false,!alreadyChecked);if(snap){if(snap.claimedNow)finalMsg=`「${acc.note}」签到成功 +${formatRubyNumber(snap.claimedReward||30)} · Ruby ${formatRubyCompact(snap.token)}`;else if(!alreadyChecked&&snap.checkedInToday)finalMsg=`「${acc.note}」今日已签 · Ruby ${formatRubyCompact(snap.token)}`;else finalMsg=`已刷新余额：Ruby ${formatRubyCompact(snap.token)}`;showToast(finalMsg,'ok');}
return;}
const pwd=await getAccountCred(acc.id);if(!pwd){showToast(`「${acc.note}」未保存密码，请编辑补充`,'warn');return;}
setProgress(alreadyChecked?'刷新余额':'静默签到中',35);setStatus(alreadyChecked?`正在刷新「${acc.note}」余额...`:`正在静默签到「${acc.note}」...`);const res=await silentCheckInOneAccountOmit(acc,pwd,!alreadyChecked);if(res.ok){await saveAccountVault();if(res.claimedNow)finalMsg=`「${acc.note}」签到成功 +${formatRubyNumber(res.reward||30)} · Ruby ${formatRubyCompact(acc.token)}`;else if(!alreadyChecked&&res.checkedInToday)finalMsg=`「${acc.note}」今日已签 · Ruby ${formatRubyCompact(acc.token)}`;else finalMsg=`「${acc.note}」已刷新余额 · Ruby ${formatRubyCompact(acc.token)}`;finalTone='ok';showToast(finalMsg,'ok');}else{acc.lastErr=res.reason||'签到失败';await saveAccountVault();finalMsg=`「${acc.note}」失败：${acc.lastErr}`;finalTone='err';showToast(`操作失败：${acc.lastErr}`,'err');}}finally{state.accountRefreshingId='';renderAll();if(finalMsg)setStatus(finalMsg,finalTone);}}
async function runSilentBatchCheckIn(){if(state.accountCheckinRunning||state.accountSwitching)return;if(!state.savedAccounts.length&&!state.currentUser){showToast('请先添加账号','warn');return;}
state.accountCheckinRunning=true;state.accountCheckinStop=false;renderAll();try{setStatus('正在为当前在线账号签到与核验...');setProgress('当前账号签到',10);const curSnap=await syncCurrentUserSnapshot(true,true);const curMatched=findMatchedSavedAccount();const queue=[];for(const acc of state.savedAccounts){const pwd=await getAccountCred(acc.id);acc.hasPwd=Boolean(pwd);if(pwd&&(!curMatched||acc.id!==curMatched.id))queue.push({acc,pwd});}
let claimedTotal=(curSnap&&curSnap.claimedNow)?1:0;if(!queue.length){await saveAccountVault();setProgress('签到完成',100);const msg=claimedTotal?`当前账号签到成功 +30 Ruby；暂无其他存密小号`:(curMatched?`已核验主号「${curMatched.note}」；暂无其他存密小号`:'已刷新主号，可为小号保存密码以批量签到');setStatus(msg,'ok');showToast(msg,'ok');return;}
let okCount=curMatched?1:0;let failCount=0;for(let i=0;i<queue.length;i++){if(state.accountCheckinStop)break;const{acc,pwd}=queue[i];setProgress(`静默签到 (${i+1}/${queue.length})`,15+Math.round(((i+1)/queue.length)*85));setStatus(`正在静默签到 (${i+1}/${queue.length})：${acc.note}...`);renderMainList();const res=await silentCheckInOneAccountOmit(acc,pwd,true);if(res.ok){okCount++;if(res.claimedNow)claimedTotal++;}else{acc.lastErr=res.reason||'登录失败';failCount++;}
await saveAccountVault();renderMainList();if(i<queue.length-1&&!state.accountCheckinStop)await jitterSleep(600,1100);}
await saveAccountVault();setProgress(state.accountCheckinStop?'已停止':'签到完成',100);const claimNote=claimedTotal>0?`（新领 +30 ×${claimedTotal}）`:'';const summary=`${state.accountCheckinStop?'已停止':'静默一键签到完成'}：成功 ${okCount} 个${claimNote}${failCount?`，失败 ${failCount} 个`:''}`;setStatus(summary,failCount?'warn':'ok');showToast(summary,failCount?'warn':'ok');if(state.currentUser&&state.currentUser.checkedInToday){void maybeAutoShowYesterdayBillAfterCheckIn(curMatched||state.currentUser,true);}}finally{state.accountCheckinRunning=false;state.accountCheckinStop=false;renderAll();}}
async function switchToAccount(acc){if(!acc||state.accountSwitching||state.accountCheckinRunning)return;const cur=findMatchedSavedAccount();if(cur&&cur.id===acc.id){showToast(`当前已登录「${acc.note}」`,'ok');return;}
const pwd=await getAccountCred(acc.id);const hasPwd=Boolean(pwd);const msg=hasPwd?`确认切换到账号「${acc.note}」（${acc.email}）吗？\n切换前会自动保存缓存，完成后直达发现页。`:`「${acc.note}」未保存密码，将退出当前号并复制邮箱供你手动登录，确认吗？`;if(!W.confirm(msg))return;state.accountSwitching=true;renderAll();try{await saveCacheNow();setStatus('正在退出当前账号...');try{await apiLogout(authToken,'include');}catch(_){}
clearRubiiBrowserSession();resetAccountScopedMemoryState();accountScope='default';if(!hasPwd){await copyToClipboard(acc.email);try{W.sessionStorage.setItem(ACCOUNT_FORM_PENDING_KEY,JSON.stringify({email:acc.email,note:acc.note,ts:Date.now()}));}catch(_){}
showToast(`已退出并复制邮箱，前往发现页...`,'ok');setTimeout(()=>W.location.assign(EXPLORE_URL),350);return;}
setStatus(`正在登录目标账号「${acc.note}」...`);const env=await apiLoginPassword(acc.email,pwd,'include');const d=env&&env.data?env.data:{};const accessTok=String((d.session&&d.session.access_token)||'').trim();const refreshTok=String((d.session&&d.session.refresh_token)||'').trim();if(!accessTok)throw new Error('登录未返回 access_token');applyRubiiBrowserSession(accessTok,refreshTok);let finalUser=d.user||null;let txHit=null;try{const me=await apiGetMe(accessTok,'include');if(me&&me._id)finalUser=me;}catch(_){}
try{txHit=parseDailyCheckInFromTx(await apiGetEarnedTransactions(1,20,accessTok,'include'));}catch(_){}
if(finalUser)applyUserSnapshotToAccount(acc,buildUserSnapshot(finalUser,txHit));acc.lastErr='';await saveAccountVault();showToast(`已切换到「${acc.note}」，正在进入发现页...`,'ok');setTimeout(()=>W.location.assign(EXPLORE_URL),350);}catch(err){acc.lastErr=String(err&&err.message?err.message:err);await saveAccountVault();setStatus(`切换失败：${acc.lastErr}`,'err');showToast(`切换失败：${acc.lastErr}`,'err');state.accountSwitching=false;renderAll();}}
async function ensureCurrentUserId(){if(state.currentUser&&state.currentUser.id)return state.currentUser.id;const snap=await syncCurrentUserSnapshot(true);return snap&&snap.id?snap.id:'';}
async function syncSingleCharacterMoments(charObj,silent=false){if(!charObj||!charObj.id)return[];const cid=charObj.id;if(state.loadingCharIds.has(cid))return getMomentsForCharacter(cid);state.loadingCharIds.add(cid);syncBackgroundUI();if(!silent)renderMainList();try{if(!silent)setStatus(`正在校验角色「${charObj.name}」的公开与隐藏时刻...`);const res=await rawFetch(buildCharacterUrl(cid,charObj.name),{method:'GET',credentials:'include'});const publicIds=new Set();if(res.ok){const html=await res.text();const parsed=extractRubiiDataStrict(html,{mode:'character',strictCharId:cid,strictCharName:charObj.name,strictAuthorId:charObj.authorId||'',strictAuthorName:charObj.authorName||'',fallbackAvatar:charObj.avatarUrl||'',fallbackCover:charObj.coverUrl||'',});if(parsed.chars.length){const pc=parsed.chars[0];upsertCharacter({...pc,id:cid,isFollowed:charObj.isFollowed});}
parsed.moments.forEach((m,idx)=>{publicIds.add(m.id);upsertMoment({...m,characterId:cid,isMain:idx===0,orderIndex:idx,status:'public',checkedAt:Date.now(),});});const existing=getMomentsForCharacter(cid).filter((m)=>!publicIds.has(m.id));for(const m of existing){if(!m.isLiked&&!m.hasChat){state.momentsMap.delete(m.id);continue;}
const probe=await apiProbeMomentAccessible(m.id);if(probe==='deleted'){m.status='deleted';}else if(probe==='ok'){m.status='hidden';if(!m.isLiked){const hLiked=await probeHiddenMomentLikedState(m);if(hLiked===true)m.isLiked=true;}}
m.checkedAt=Date.now();await sleep(70);}}else if(res.status===404||res.status===410){for(const m of getMomentsForCharacter(cid)){const probe=await apiProbeMomentAccessible(m.id);m.status=probe==='ok'?'hidden':'deleted';m.checkedAt=Date.now();await sleep(70);}}
const freshChar=state.charsMap.get(cid);if(freshChar)freshChar.momentsSyncedAt=Date.now();scheduleSaveCache();const result=getMomentsForCharacter(cid);if(!silent){const msg=`「${charObj.name}」校验完成：共 ${result.length} 个时刻（公开 ${publicIds.size}）`;setStatus(msg,'ok');showToast(msg,'ok');}
return result;}catch(err){if(!silent)setStatus(`读取「${charObj.name}」时刻失败：${err&&err.message?err.message:err}`,'warn');return getMomentsForCharacter(cid);}finally{state.loadingCharIds.delete(cid);syncBackgroundUI();if(!silent)renderMainList();}}
const authorFetchInFlight=new Map();async function syncSingleAuthorWorks(authorObj){if(!authorObj||!authorObj.id)return;const aid=authorObj.id;if(authorFetchInFlight.has(aid))return authorFetchInFlight.get(aid);const task=(async()=>{state.loadingAuthorIds.add(aid);syncBackgroundUI();renderMainList();try{setStatus(`正在读取作者「${authorObj.name}」主页的全部角色与时刻...`);const ownedCharIds=new Set();for(const c of state.charsMap.values()){if(c.authorId===aid)ownedCharIds.add(c.id);}
const hadExisting=state.momentsMap.size>0||state.charsMap.size>0;const beforeCharIds=new Set(state.charsMap.keys());const beforeIds=new Set(state.momentsMap.keys());let newCnt=0;let hasNewForAuthor=false;const res=await rawFetch(buildAuthorUrl(aid,authorObj.name),{method:'GET',credentials:'include'});if(res.status===429){throw new Error('HTTP 429：请求过于频繁，请稍后再试');}
if(res.ok){const html=await res.text();const parsed=extractRubiiDataStrict(html,{mode:'author',strictAuthorId:aid,strictAuthorName:authorObj.name,});parsed.chars.forEach((c)=>{if(hadExisting&&!beforeCharIds.has(c.id))hasNewForAuthor=true;upsertCharacter({...c,authorId:aid,authorName:authorObj.name});ownedCharIds.add(c.id);});parsed.moments.forEach((m)=>{if(hadExisting&&!beforeIds.has(m.id)){state.newlyFoundMomentIds.add(m.id);hasNewForAuthor=true;newCnt++;}
upsertMoment({...m,authorId:aid,authorName:authorObj.name,status:'public',checkedAt:Date.now()});if(m.characterId)ownedCharIds.add(m.characterId);});}
const charList=[...ownedCharIds].map((id)=>state.charsMap.get(id)).filter(Boolean);const needCharSync=charList.filter((c)=>!c.momentsSyncedAt||getMomentsForCharacter(c.id).length===0).slice(0,20);if(needCharSync.length){await runDetailScanQueue(needCharSync,{labelPrefix:`读取「${authorObj.name}」角色`,silentToast:true,});if(hadExisting){for(const mid of state.momentsMap.keys()){if(!beforeIds.has(mid)&&!state.newlyFoundMomentIds.has(mid)){state.newlyFoundMomentIds.add(mid);hasNewForAuthor=true;newCnt++;}}}}
if(hasNewForAuthor)state.newAuthorIds.add(aid);const freshAuthor=state.authorsMap.get(aid);if(freshAuthor)freshAuthor.syncedAt=Date.now();await saveCacheNow();const totalChars=[...state.charsMap.values()].filter((c)=>c.authorId===aid).length;const totalMoments=[...state.momentsMap.values()].filter((m)=>m.authorId===aid).length;const msg=`「${authorObj.name}」同步完成：${totalChars} 个角色 · ${totalMoments} 个时刻${newCnt>0?`（发现 ${newCnt} 个新发布）`:''}`;setStatus(msg,'ok');showToast(msg,'ok');}catch(err){setStatus(`同步作者失败：${err&&err.message?err.message:err}`,'warn');}finally{state.loadingAuthorIds.delete(aid);authorFetchInFlight.delete(aid);syncBackgroundUI();renderAll();}})();authorFetchInFlight.set(aid,task);return task;}
let lastAutoAuthorBatchTs=0;async function syncAuthorsLatestBatch(mode='auto'){if(state.authorAutoSyncRunning||state.scanning||state.sayHiRunning)return;const now=Date.now();if(mode==='auto'&&(now-lastAutoAuthorBatchTs)<10000)return;const allEntries=[...state.charsMap.values()].map((c)=>({char:c,moments:getMomentsForCharacter(c.id).filter((m)=>m.status!=='deleted'),}));const allGroups=buildAuthorGroupsList(allEntries,'').filter((g)=>Boolean(g.authorId));if(!allGroups.length)return;const totalCount=allGroups.length;let candidates=[];let scopeLabel='作者';if(mode==='auto'){if(totalCount<5){candidates=allGroups.slice();scopeLabel='全部作者';}else{candidates=allGroups.filter((g)=>g.isPinned);scopeLabel='置顶作者';}
if(!candidates.length)return;lastAutoAuthorBatchTs=now;}else{candidates=allGroups.slice();scopeLabel='全部作者';}
state.authorAutoSyncRunning=true;state.authorAutoSyncStop=false;syncBackgroundUI();renderControls();const hadExisting=state.momentsMap.size>0||state.charsMap.size>0;const beforeAllCharIds=new Set(state.charsMap.keys());const beforeAllIds=new Set(state.momentsMap.keys());let doneCount=0;let newMomentTotal=0;let rateLimited=false;try{for(let i=0;i<candidates.length;i++){if(state.authorAutoSyncStop)break;const g=candidates[i];const aid=g.authorId;const auName=g.rawName||g.authorName||'作者';setProgress(`拉取${scopeLabel} (${i+1}/${candidates.length})`,Math.max(5,Math.round(((i+1)/candidates.length)*100)));setStatus(`正在拉取${g.isPinned?'置顶':''}作者最新页 (${i+1}/${candidates.length})：${auName}`);try{const res=await rawFetch(buildAuthorUrl(aid,auName),{method:'GET',credentials:'include'});if(res.status===429){rateLimited=true;break;}
if(res.ok){const html=await res.text();const parsed=extractRubiiDataStrict(html,{mode:'author',strictAuthorId:aid,strictAuthorName:auName,});const newCharObjs=[];let authorFoundNew=false;parsed.chars.forEach((c)=>{const existedBefore=beforeAllCharIds.has(c.id);if(hadExisting&&!existedBefore){beforeAllCharIds.add(c.id);authorFoundNew=true;}
const savedC=upsertCharacter({...c,authorId:aid,authorName:auName});if(savedC&&(!existedBefore||getMomentsForCharacter(c.id).length===0)){newCharObjs.push(savedC);}});parsed.moments.forEach((m)=>{if(hadExisting&&!beforeAllIds.has(m.id)){state.newlyFoundMomentIds.add(m.id);beforeAllIds.add(m.id);authorFoundNew=true;newMomentTotal++;}
upsertMoment({...m,authorId:aid,authorName:auName,status:'public',checkedAt:Date.now()});});const toCheck=newCharObjs.filter((c)=>getMomentsForCharacter(c.id).length===0).slice(0,5);for(const nc of toCheck){if(state.authorAutoSyncStop)break;try{const cRes=await rawFetch(buildCharacterUrl(nc.id,nc.name),{method:'GET',credentials:'include'});if(cRes.status===429){rateLimited=true;break;}
if(cRes.ok){const cParsed=extractRubiiDataStrict(await cRes.text(),{mode:'character',strictCharId:nc.id,strictCharName:nc.name,strictAuthorId:aid,strictAuthorName:auName,fallbackAvatar:nc.avatarUrl||'',fallbackCover:nc.coverUrl||'',});cParsed.moments.forEach((m,idx)=>{if(hadExisting&&!beforeAllIds.has(m.id)){state.newlyFoundMomentIds.add(m.id);beforeAllIds.add(m.id);authorFoundNew=true;newMomentTotal++;}
upsertMoment({...m,characterId:nc.id,isMain:idx===0,orderIndex:idx,status:'public',checkedAt:Date.now()});});nc.momentsSyncedAt=Date.now();}}catch(_){}
if(rateLimited)break;await jitterSleep(450,750);}
if(authorFoundNew)state.newAuthorIds.add(aid);const freshAu=state.authorsMap.get(aid)||upsertAuthor({id:aid,name:auName,isSubscribed:false});if(freshAu)freshAu.syncedAt=Date.now();doneCount++;scheduleSaveCache();if(state.view==='sayhi'||state.view==='roles')renderMainList();}}catch(err){if(Number(err&&err.status)===429||/429|频繁|限流/i.test(String(err&&err.message||''))){rateLimited=true;break;}}
if(rateLimited||state.authorAutoSyncStop)break;if(i<candidates.length-1)await jitterSleep(900,1500);}
await saveCacheNow();if(rateLimited){const msg=`触发官方频率限制，已自动停止更新作者（已完成 ${doneCount}/${candidates.length} 位）`;setStatus(msg,'warn');showToast(msg,'warn');}else{const msg=`${state.authorAutoSyncStop?'已停止更新':`已更新 ${doneCount} 位${scopeLabel}`}${newMomentTotal>0?`，发现 ${newMomentTotal} 个新发布时刻`:'，暂无新发布时刻'}`;setStatus(msg,'ok');if(newMomentTotal>0||mode==='manual'||state.authorAutoSyncStop)showToast(msg,'ok');}}finally{state.authorAutoSyncRunning=false;state.authorAutoSyncStop=false;syncBackgroundUI();renderAll();}}
async function waitIfScanPaused(){while(state.scanPaused&&!state.scanStop){await sleep(300);}}
async function runDetailScanQueue(targets,opts={}){if(!Array.isArray(targets)||!targets.length)return;const{pctBase=0,pctSpan=100,labelPrefix='校验角色时刻'}=opts;let concurrency=3;const maxConcurrency=4;let active=0;let minGap=140;let lastStart=0;let cooldownUntil=0;let rateStreak=0;let successStreak=0;const acquire=async()=>{for(;;){if(state.scanStop)return false;await waitIfScanPaused();while(!state.scanStop&&Date.now()<cooldownUntil){const sec=Math.max(1,Math.ceil((cooldownUntil-Date.now())/1000));setStatus(`请求较快，等待 ${sec} 秒后自动继续...`,'warn');await sleep(Math.min(1000,Math.max(80,cooldownUntil-Date.now())));}
const now=Date.now();if(active<concurrency&&now-lastStart>=minGap){active++;lastStart=now;return true;}
await sleep(50);}};const inspectOne=async(charObj)=>{for(let attempt=0;attempt<3&&!state.scanStop;attempt++){if(!(await acquire()))return false;let held=true;const release=()=>{if(held){held=false;active--;}};try{const cid=charObj.id;const res=await rawFetch(buildCharacterUrl(cid,charObj.name),{method:'GET',credentials:'include'});if(res.status===429){release();rateStreak++;successStreak=0;concurrency=Math.max(1,concurrency-1);minGap=Math.min(2000,Math.round(minGap*1.6));cooldownUntil=Math.max(cooldownUntil,Date.now()+Math.min(15000,1500*Math.pow(2,Math.min(4,rateStreak-1))));attempt--;if(rateStreak>10)return false;continue;}
if(res.status===401||res.status===403){release();scanStoredAuth();state.scanPaused=true;setStatus('检测到登录状态异常，已暂停。请在页面刷新登录态后点击「继续」','err');renderControls();await waitIfScanPaused();scanStoredAuth();continue;}
const html=res.ok?await res.text():'';release();rateStreak=0;minGap=Math.max(120,Math.round(minGap*0.94));successStreak++;if(successStreak>=20&&concurrency<maxConcurrency){concurrency++;successStreak=0;}
const publicIds=new Set();if(res.ok&&html){const parsed=extractRubiiDataStrict(html,{mode:'character',strictCharId:cid,strictCharName:charObj.name,strictAuthorId:charObj.authorId||'',strictAuthorName:charObj.authorName||'',fallbackAvatar:charObj.avatarUrl||'',fallbackCover:charObj.coverUrl||'',});if(parsed.chars.length)upsertCharacter({...parsed.chars[0],id:cid,isFollowed:charObj.isFollowed});parsed.moments.forEach((m,idx)=>{publicIds.add(m.id);upsertMoment({...m,characterId:cid,isMain:idx===0,orderIndex:idx,status:'public',checkedAt:Date.now()});});const existing=getMomentsForCharacter(cid).filter((m)=>!publicIds.has(m.id));for(const m of existing){if(!m.isLiked&&!m.hasChat){state.momentsMap.delete(m.id);continue;}
const probe=await apiProbeMomentAccessible(m.id);if(probe==='ratelimit'){cooldownUntil=Math.max(cooldownUntil,Date.now()+5000);m.status='unknown';}else if(probe==='deleted'){m.status='deleted';}else if(probe==='ok'){m.status='hidden';if(!m.isLiked){const hLiked=await probeHiddenMomentLikedState(m);if(hLiked===true)m.isLiked=true;}}
m.checkedAt=Date.now();await sleep(75);}}else if(res.status===404||res.status===410){for(const m of getMomentsForCharacter(cid)){const probe=await apiProbeMomentAccessible(m.id);m.status=probe==='ok'?'hidden':(probe==='deleted'?'deleted':'unknown');m.checkedAt=Date.now();await sleep(75);}}
const freshChar=state.charsMap.get(cid);if(freshChar)freshChar.momentsSyncedAt=Date.now();return true;}catch(err){release();const st=Number(err&&err.status||0);if(st===429||/rate|too many|频繁|限流/i.test(String(err&&err.message||''))){rateStreak++;successStreak=0;concurrency=Math.max(1,concurrency-1);minGap=Math.min(2000,Math.round(minGap*1.6));cooldownUntil=Math.max(cooldownUntil,Date.now()+Math.min(15000,1500*Math.pow(2,Math.min(4,rateStreak-1))));attempt--;if(rateStreak>10)return false;continue;}
await sleep(500*(attempt+1));}}
return false;};let cursor=0;let doneCount=0;let lastRender=0;const total=targets.length;const worker=async()=>{while(!state.scanStop&&cursor<total){const item=targets[cursor++];if(!item)continue;await inspectOne(item);doneCount++;scheduleSaveCache();const now=Date.now();if(now-lastRender>=450||doneCount===total){lastRender=now;const pct=Math.min(100,pctBase+Math.round((doneCount/Math.max(1,total))*pctSpan));setProgress(`${labelPrefix} (${doneCount}/${total})`,pct);setStatus(`正在校验角色公开与隐藏时刻：${doneCount}/${total}（${item.name}）`);if(state.view==='roles'||state.view==='sayhi')renderAll();}}};const workers=[];for(let i=0;i<maxConcurrency;i++)workers.push(worker());await Promise.all(workers);}
async function startRoleOverviewScan(mode='full'){if(state.scanning)return;const uid=await ensureCurrentUserId();if(!uid){showToast('未检测到 Rubii 登录状态，请先登录','err');setStatus('未检测到登录状态，请先登录 Rubii','err');return;}
state.scanning=true;state.scanStop=false;state.scanPaused=false;renderAll();try{if(mode!=='pending'){setProgress('1/5 拉取关注作者',8);setStatus('正在拉取关注的作者全量列表...');const authors=await apiFetchAllSubscribedAuthors(uid,(n)=>setStatus(`正在拉取关注作者：${n} 位...`));if(state.scanStop)return;const subAuthorSet=new Set(authors.map((a)=>a.id));for(const oldA of state.authorsMap.values())oldA.isSubscribed=subAuthorSet.has(oldA.id);authors.forEach((a)=>upsertAuthor(a));setProgress('2/5 拉取关注角色',24);setStatus('正在拉取关注的角色全量列表...');const chars=await apiFetchAllFollowedCharacters(uid,(n)=>setStatus(`正在拉取关注角色：${n} 个...`));if(state.scanStop)return;const folCharSet=new Set(chars.map((c)=>c.id));for(const oldC of state.charsMap.values())oldC.isFollowed=folCharSet.has(oldC.id);chars.forEach((c)=>upsertCharacter({...c,isFollowed:true}));setProgress('3/5 拉取喜欢时刻',42);setStatus('正在拉取喜欢的时刻全量列表...');const liked=await apiFetchAllLikedMoments((n)=>setStatus(`正在拉取喜欢时刻：${n} 个...`));if(state.scanStop)return;const likedSet=new Set(liked.map((m)=>m.id));for(const oldM of state.momentsMap.values()){if(likedSet.has(oldM.id))oldM.isLiked=true;else if(oldM.status!=='hidden')oldM.isLiked=false;}
liked.forEach((m)=>upsertMoment({...m,isLiked:true}));setProgress('4/5 拉取消息中心历史',60);setStatus('正在拉取消息中心历史会话（用于判定已聊/未聊与对话整理）...');const sessions=await apiFetchAllSessionHistory((n)=>setStatus(`正在拉取历史对话：${n} 条...`));if(state.scanStop)return;state.sessions=sessions;const sessByMoment=new Map();for(const s of sessions){if(!s.momentId)continue;const prev=sessByMoment.get(s.momentId);if(!prev){sessByMoment.set(s.momentId,{...s,totalRounds:s.roundCount,latestTs:s.lastResponseTs,latestSid:s.sessionId});}else{prev.totalRounds+=s.roundCount;if(s.lastResponseTs>prev.latestTs){prev.latestTs=s.lastResponseTs;prev.latestSid=s.sessionId;}}}
for(const[mid,info]of sessByMoment.entries()){upsertMoment({id:mid,characterId:info.characterId,charName:info.characterName,title:info.title||info.customTitle||info.characterName,authorId:info.authorId,avatarUrl:info.avatarUrl,hasChat:true,roundCount:info.totalRounds,lastSessionId:info.latestSid,lastChatAt:info.latestTs,isReadonly:info.isReadonly,});}
setStatus('正在同步官方收藏夹条目（用于点亮已入夹星标）...');await syncAllCollectionsMembership(uid);await saveCacheNow();renderAll();}
const allChars=[...state.charsMap.values()];const targets=mode==='full'?allChars:allChars.filter((c)=>!c.momentsSyncedAt||getMomentsForCharacter(c.id).some((m)=>m.status==='unknown'));if(targets.length&&!state.scanStop){await runDetailScanQueue(targets,{pctBase:mode==='pending'?0:62,pctSpan:mode==='pending'?92:34,labelPrefix:'校验角色时刻',});}
if(!state.scanStop){const retryChars=[...state.charsMap.values()].filter((c)=>!c.momentsSyncedAt||getMomentsForCharacter(c.id).some((m)=>m.status==='unknown')).slice(0,12);if(retryChars.length){setStatus(`等待 2 秒后自动复查 ${retryChars.length} 个待确认角色...`);await sleep(2000);if(!state.scanStop){await runDetailScanQueue(retryChars,{pctBase:92,pctSpan:4,labelPrefix:'尾声复查'});}}}
if(!state.scanStop){const verifyTargets=[...state.momentsMap.values()].filter((m)=>m.status!=='deleted'&&!m.isLiked&&(m.hasChat||m.status==='hidden')).slice(0,40);if(verifyTargets.length){for(let i=0;i<verifyTargets.length&&!state.scanStop;i++){const vm=verifyTargets[i];setProgress(`复核收藏状态 (${i+1}/${verifyTargets.length})`,96+Math.round(((i+1)/verifyTargets.length)*4));setStatus(`正在复核收藏状态 (${i+1}/${verifyTargets.length})：${vm.charName}...`);const hLiked=await probeHiddenMomentLikedState(vm);if(hLiked===true)vm.isLiked=true;await sleep(90);}}}
await saveCacheNow();setProgress(state.scanStop?'已停止':'扫描完成',100);const summary=`${state.scanStop?'扫描已停止':'扫描完成'}：${state.authorsMap.size} 位作者 · ${state.charsMap.size} 个角色 · ${state.momentsMap.size} 个时刻`;setStatus(summary,'ok');showToast(summary,'ok');}catch(err){setStatus(`扫描失败：${err&&err.message?err.message:err}`,'err');showToast(`扫描失败：${err&&err.message?err.message:err}`,'err');}finally{state.scanning=false;state.scanStop=false;state.scanPaused=false;renderAll();}}
function momentMatchesQuery(m,charObj,rawQuery){const q=String(rawQuery||'').trim().toLowerCase();if(!q)return true;const authorName=getAuthorDisplayName(m.authorId||(charObj&&charObj.authorId),m.authorName||(charObj&&charObj.authorName));const shortUid=getAuthorShortUid(m.authorId||(charObj&&charObj.authorId));const hay=`${authorName} ${m.authorId||''} ${shortUid} ${m.charName||''} ${charObj?charObj.name:''} ${getMomentDisplayTitle(m)} ${m.title||''} ${(m.tags||[]).join(' ')} ${m.id}`.toLowerCase();return q.split(/[\s,，、]+/).filter(Boolean).every((t)=>hay.includes(t.replace(/^#/,'')));}
function buildAuthorGroupsList(allEntries,rawQuery=''){const groupMap=new Map();const ensureGroup=(aid,fallbackName='')=>{const key=aid?`uid:${aid}`:`name:${fallbackName||'未知作者'}`;if(!groupMap.has(key)){const aObj=aid?state.authorsMap.get(aid):null;groupMap.set(key,{key,authorId:aid,authorObj:aObj,rawName:(aObj&&aObj.name)||fallbackName||'未知作者',authorName:getAuthorDisplayName(aid,fallbackName),shortUid:getAuthorShortUid(aid),avatarUrl:(aObj&&aObj.avatarUrl)||'',sign:(aObj&&aObj.sign)||'',level:Number((aObj&&aObj.level)||0)||0,subscriberCount:Number((aObj&&aObj.subscriberCount)||0)||0,characterCount:Number((aObj&&aObj.characterCount)||0)||0,momentCountMeta:Number((aObj&&aObj.momentCount)||0)||0,isSubscribed:Boolean(aObj&&aObj.isSubscribed),isPinned:Boolean(aid&&state.pinnedAuthorIds.has(aid)),hasNew:Boolean(aid&&state.newAuthorIds.has(aid)),entries:[],momentCount:0,});}
return groupMap.get(key);};for(const a of state.authorsMap.values()){if(a.isSubscribed)ensureGroup(a.id,a.name);}
for(const entry of allEntries){const g=ensureGroup(entry.char.authorId||'',entry.char.authorName||'');g.entries.push(entry);g.momentCount+=entry.moments.length;}
const getEntryLatestTs=(e)=>{let latest=Number(e.char&&e.char.createdAt||0)||extractRubiiEntityTime(e.char,e.char&&e.char.id);for(const m of(e.moments||[])){const mt=Number(m.createdAt||0)||extractRubiiEntityTime(m,m.id);if(mt>latest)latest=mt;}
return latest;};const entryHasNewMoment=(e)=>(e.moments||[]).some((m)=>state.newlyFoundMomentIds.has(m.id));for(const g of groupMap.values()){g.entries.sort((a,b)=>{const an=entryHasNewMoment(a)?1:0;const bn=entryHasNewMoment(b)?1:0;if(an!==bn)return bn-an;const ta=getEntryLatestTs(a);const tb=getEntryLatestTs(b);if(tb!==ta)return tb-ta;return(b.moments?b.moments.length:0)-(a.moments?a.moments.length:0);});}
const q=String(rawQuery||'').trim().toLowerCase();const terms=q?q.split(/[\s,，、]+/).filter(Boolean).map((t)=>t.replace(/^#/,'')):[];const list=[...groupMap.values()].filter((g)=>{if(!terms.length)return true;const auHay=`${g.authorName} ${g.rawName} ${g.authorId} ${g.shortUid} ${g.sign}`.toLowerCase();if(terms.every((t)=>auHay.includes(t)))return true;return g.entries.some((e)=>momentMatchesQuery({id:e.char.id,charName:e.char.name,title:'',authorId:g.authorId,authorName:g.rawName,tags:[]},e.char,rawQuery)||e.moments.some((m)=>momentMatchesQuery(m,e.char,rawQuery)));});list.sort((a,b)=>{if(a.isPinned!==b.isPinned)return a.isPinned?-1:1;if(a.hasNew!==b.hasNew)return a.hasNew?-1:1;if(a.isSubscribed!==b.isSubscribed)return a.isSubscribed?-1:1;if(b.entries.length!==a.entries.length)return b.entries.length-a.entries.length;return b.momentCount-a.momentCount||b.subscriberCount-a.subscriberCount;});return list;}
function computeRoleOverviewData(){const allChars=[...state.charsMap.values()];const allMoments=[...state.momentsMap.values()].filter((m)=>m.status!=='deleted');const counts={allMoments:0,hidden:0,'followed-unchatted':0,'unfollowed-chatted':0,hiddenUnchatted:0,hiddenUnfollowedChatted:0,authors:0,};const isMomentSaved=(m,c)=>Boolean(m.isLiked||(c&&c.isFollowed));for(const m of allMoments){const c=m.characterId?state.charsMap.get(m.characterId):null;const saved=isMomentSaved(m,c);if(m.status==='hidden'){counts.hidden++;if(saved&&!m.hasChat)counts.hiddenUnchatted++;if(!saved&&m.hasChat)counts.hiddenUnfollowedChatted++;}else{counts.allMoments++;if(saved&&!m.hasChat)counts['followed-unchatted']++;if(!saved&&m.hasChat)counts['unfollowed-chatted']++;}}
const allValidEntries=[];for(const c of allChars){const ms=getMomentsForCharacter(c.id).filter((m)=>m.status!=='deleted');allValidEntries.push({char:c,moments:ms});}
const authorGroupsAll=buildAuthorGroupsList(allValidEntries,'');counts.authors=authorGroupsAll.length;const cat=state.roleCategory;if(cat==='authors'){const authorGroups=buildAuthorGroupsList(allValidEntries,state.roleSearch);const flatEntries=[];authorGroups.forEach((g)=>g.entries.forEach((e)=>flatEntries.push(e)));return{counts,entries:flatEntries,flatMoments:[],authorGroups};}
const matchedRows=[];for(const m of allMoments){const c=m.characterId?state.charsMap.get(m.characterId):null;const saved=isMomentSaved(m,c);if(cat==='hidden'){if(m.status!=='hidden')continue;}else if(cat==='all'){if(m.status==='hidden')continue;}else if(cat==='followed-unchatted'){if(m.status==='hidden'||!saved||m.hasChat)continue;}else if(cat==='unfollowed-chatted'){if(m.status==='hidden'||saved||!m.hasChat)continue;}
if(state.roleSearch.trim()&&!momentMatchesQuery(m,c,state.roleSearch))continue;matchedRows.push({moment:m,char:c});}
matchedRows.sort((a,b)=>{const na=(a.char&&a.char.name)||a.moment.charName||'';const nb=(b.char&&b.char.name)||b.moment.charName||'';const cmp=na.localeCompare(nb,'zh-CN');if(cmp!==0)return cmp;const ca=String(a.moment.characterId||'');const cb=String(b.moment.characterId||'');if(ca!==cb)return ca.localeCompare(cb);return(a.moment.orderIndex??999)-(b.moment.orderIndex??999);});if(!state.allMomentsByChar){return{counts,entries:[],flatMoments:matchedRows,authorGroups:[]};}
const charGroupMap=new Map();for(const row of matchedRows){const m=row.moment;const cid=m.characterId||`cname:${m.charName||m.id}`;if(!charGroupMap.has(cid)){charGroupMap.set(cid,{char:row.char||{id:cid,name:m.charName||'未命名角色',authorId:m.authorId||'',authorName:m.authorName||'',avatarUrl:m.avatarUrl||'',coverUrl:m.coverUrl||'',isFollowed:false,},moments:[],});}
charGroupMap.get(cid).moments.push(m);}
const filteredEntries=[...charGroupMap.values()].sort((a,b)=>{if(Boolean(a.char.isFollowed)!==Boolean(b.char.isFollowed))return a.char.isFollowed?-1:1;const ra=a.moments.reduce((s,m)=>s+Number(m.roundCount||0),0);const rb=b.moments.reduce((s,m)=>s+Number(m.roundCount||0),0);if(rb!==ra)return rb-ra;return(a.char.name||'').localeCompare(b.char.name||'','zh-CN');});return{counts,entries:filteredEntries,flatMoments:[],authorGroups:[]};}
async function loadModelsList(force=false){if(state.modelsLoading)return;if(state.modelsLoaded&&!force)return;state.modelsLoading=true;renderAll();try{const live=await apiGetModels();if(live.length){const isPudding=(m)=>/布丁|pudding/i.test(`${m.name} ${m.model}`)||m.model==='rubii-plus';const rubiiList=live.filter((m)=>m.isRubii).sort((a,b)=>(isPudding(b)?1:0)-(isPudding(a)?1:0));const others=live.filter((m)=>!m.isRubii);state.models=[...rubiiList,...others];state.modelsLoaded=true;const pudding=state.models.find(isPudding);if(!state.selectedModel||!state.models.some((m)=>m.model===state.selectedModel)){state.selectedModel=pudding?pudding.model:state.models[0].model;}}}catch(_){}
finally{state.modelsLoading=false;renderAll();}}
function getSelectedModelObj(){return state.models.find((m)=>m.model===state.selectedModel)||DEFAULT_RUBII_MODELS[0];}
async function sendSayHiToMoments(momentList,skipConfirm=false){if(state.sayHiRunning)return;const targets=(momentList||[]).filter((m)=>m&&m.id&&m.status!=='deleted');if(!targets.length){showToast('请先勾选至少 1 个有效时刻','warn');return;}
const modelObj=getSelectedModelObj();const queryText=String(state.sayHiMessage||'hi').trim()||'hi';const minSec=Math.max(1.2,Number(state.sayHiDelayMin)||1.5);const maxSec=Math.max(minSec,Number(state.sayHiDelayMax)||2.5);if(!skipConfirm){const confirmMsg=targets.length===1?`确认用模型「${modelObj.name}」向「${targets[0].charName} · ${targets[0].title}」静默发送：\n\n「${queryText}」`:`即将用模型「${modelObj.name}」向已勾选的 ${targets.length} 个时刻逐条静默发送：\n\n「${queryText.slice(0,100)}」\n\n每条将等待完整回复结束，再随机间隔 ${minSec}~${maxSec} 秒发下一条，随时可停止，确认开始吗？`;if(!W.confirm(confirmMsg))return;}
state.sayHiRunning=true;state.sayHiStop=false;await saveCacheNow();renderAll();let ok=0;let fail=0;let firstErr='';let rateLimited=false;try{for(let i=0;i<targets.length;i++){if(state.sayHiStop)break;const m=targets[i];setProgress(`一键SayHi (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在发送并等待完整回复 (${i+1}/${targets.length})：${m.charName}`);try{const res=await apiSendMomentChat(m.id,modelObj.model,queryText);m.hasChat=true;m.roundCount=Math.max(1,Number(m.roundCount||0)+1);if(res.sessionId)m.lastSessionId=res.sessionId;m.lastChatAt=Date.now();state.selectedMomentIds.delete(m.id);state.sayHiSelectedIds.delete(m.id);state.newlyFoundMomentIds.delete(m.id);ok++;scheduleSaveCache();}catch(err){fail++;const reason=String(err&&err.message?err.message:err);if(!firstErr)firstErr=`${m.charName}：${reason}`;if(Number(err&&err.status)===429||/429|频繁|限流|too\s*many/i.test(reason)){rateLimited=true;setStatus('触发官方频率限制，已自动停止发送以保护账号，请稍后再试','err');showToast('触发频率限制，已自动停止保护账号','err');break;}
if(i===0&&targets.length>1){setStatus(`首条发送失败已自动停止：${reason}`,'err');showToast(`首条发送失败：${reason}`,'err');break;}}
renderMainList();if(i<targets.length-1&&!state.sayHiStop&&!rateLimited){const minMs=Math.max(1200,Math.round(minSec*1000));const maxMs=Math.max(minMs,Math.round(maxSec*1000));await jitterSleep(minMs,maxMs);}}
await saveCacheNow();if(!rateLimited){const tip=`${state.sayHiStop?'已停止发送':'一键SayHi完成'}：成功 ${ok} 个${fail?`，失败 ${fail} 个`:''}${firstErr?`（${firstErr}）`:''}`;setProgress('发送完成',100);setStatus(tip,fail?'warn':'ok');showToast(tip,fail?'warn':'ok');}}finally{state.sayHiRunning=false;state.sayHiStop=false;renderAll();}}
function computePageScopeKey(href=location.href){try{const u=new URL(String(href||''),location.href);const params=new URLSearchParams(u.search);['page','offset','cursor','limit','num'].forEach((k)=>params.delete(k));const qs=[...params.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>`${k}=${v}`).join('&');return`${u.pathname}${qs?'?'+qs:''}`;}catch(_){return String(location.pathname||'');}}
function parsePageFeedMeta(reqUrl){try{const u=new URL(String(reqUrl||''),location.href);const params=new URLSearchParams(u.search);const offsetVal=Number(params.get('offset')||0);const pageVal=Number(params.get('page')||1);const hasCursor=Boolean(params.get('cursor')||params.get('after'));const isPaged=offsetVal>0||pageVal>1||hasCursor;['page','offset','cursor','after','limit','num','t','_'].forEach((k)=>params.delete(k));const qs=[...params.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>`${k}=${v}`).join('&');return{feedKey:`${u.pathname}${qs?'?'+qs:''}`,isPaged};}catch(_){return{feedKey:'',isPaged:false};}}
function resetCurrentPageCaptureOnRouteChange(){const nextScope=computePageScopeKey(location.href);if(nextScope===state.pageScopeKey)return false;state.pageScopeKey=nextScope;state.pageFeedKey='';state.pageLastApiUrl='';state.pageMoments=[];state.pageClearedIds.clear();state.selectedPageIds.clear();state.pageExpandedAuthorKey='';state.pageExpandedAuthorCharId='';if(uiReady&&(state.view==='page'||state.view==='home'))renderAll();return true;}
function buildPageScriptMetaIndex(){const idx=new Map();try{let blob='';document.querySelectorAll('script').forEach((sc)=>{const txt=sc.textContent||'';if(txt.length>40&&(txt.includes('__next_f')||txt.includes('character_id')))blob+='\n'+txt;});if(blob){const parsed=extractRubiiDataStrict(blob,{mode:'explore'});parsed.moments.forEach((m)=>{if(m&&m.id)idx.set(m.id,m);});parsed.chars.forEach((c)=>{if(c&&c.id&&c.authorId&&c.authorName){state.sharedAuthorCache.set(c.authorId,c.authorName);}});}}catch(_){}
return idx;}
function onCapturedPageMoments(rows,replace=false){if(!Array.isArray(rows))return;if(!rows.length){if(replace){state.pageMoments=[];state.selectedPageIds.clear();if(uiReady&&(state.view==='page'||state.view==='home'))renderAll();}
return;}
if(!uiReady){pendingPageCaptures.push({rows,replace});return;}
const map=replace?new Map():new Map(state.pageMoments.map((m)=>[m.id,m]));if(replace){state.selectedPageIds.clear();state.pageClearedIds.clear();}
for(const r of rows){if(!r||!r.id)continue;if(!replace&&state.pageClearedIds.has(r.id))continue;const known=state.momentsMap.get(r.id);const knownChar=(r.characterId||(known&&known.characterId))?state.charsMap.get(r.characterId||known.characterId):null;const prev=map.get(r.id)||{};const charId=r.characterId||prev.characterId||(known&&known.characterId)||'';const aid=r.authorId||prev.authorId||(known&&known.authorId)||(knownChar&&knownChar.authorId)||'';const knownAu=aid?state.authorsMap.get(aid):null;const aUid=r.authorUid||prev.authorUid||(knownAu&&knownAu.uid)||(known&&known.authorUid)||'';const aName=(r.authorName&&r.authorName!=='未知作者'?r.authorName:'')||(prev.authorName&&prev.authorName!=='未知作者'?prev.authorName:'')||(knownAu&&knownAu.name&&knownAu.name!=='未知作者'?knownAu.name:'')||(aid?(state.sharedAuthorCache.get(aid)||''):'')||(known&&known.authorName)||(knownChar&&knownChar.authorName)||'';if(aid&&aName){state.sharedAuthorCache.set(aid,aName);if(!knownAu&&aUid)upsertAuthor({id:aid,uid:aUid,name:aName,isSubscribed:false});}
const mergedTags=[...new Set([...(Array.isArray(prev.tags)?prev.tags:[]),...(Array.isArray(r.tags)?r.tags:[]),...(known&&Array.isArray(known.tags)?known.tags:[]),].filter(Boolean))];const merged={...prev,...r,characterId:charId,charName:(r.charName&&r.charName!=='未命名角色')?r.charName:(prev.charName||(known&&known.charName)||r.charName||'未命名角色'),title:(r.title&&r.title!=='未命名时刻')?r.title:(prev.title||(known&&known.title)||r.title||'未命名时刻'),authorId:aid,authorUid:aUid,authorName:aName,avatarUrl:r.avatarUrl||prev.avatarUrl||(known&&known.avatarUrl)||(knownChar&&knownChar.avatarUrl)||'',coverUrl:r.coverUrl||prev.coverUrl||(known&&known.coverUrl)||(knownChar&&knownChar.coverUrl)||'',tags:mergedTags,isLiked:known?known.isLiked:(typeof r.isLiked==='boolean'?r.isLiked:Boolean(prev.isLiked)),isCharFollowed:knownChar?knownChar.isFollowed:(typeof r.isCharFollowed==='boolean'?r.isCharFollowed:Boolean(prev.isCharFollowed)),};map.set(r.id,merged);}
state.pageMoments=[...map.values()];if(state.view==='page'||state.view==='home')renderAll();}
function extractVisibleScreenMomentsFromDom(scriptMetaIndex=null){const root=document.querySelector('main')||document.body;if(!root)return[];const lookupPool=new Map();if(scriptMetaIndex){for(const[k,v]of scriptMetaIndex.entries())lookupPool.set(k,v);}
for(const m of state.momentsMap.values()){const prev=lookupPool.get(m.id);lookupPool.set(m.id,prev?{...prev,...m,tags:m.tags&&m.tags.length?m.tags:(prev.tags||[])}:m);}
for(const m of state.pageMoments){const prev=lookupPool.get(m.id);lookupPool.set(m.id,prev?{...prev,...m,tags:m.tags&&m.tags.length?m.tags:(prev.tags||[])}:m);}
const out=[];const seen=new Set();const links=root.querySelectorAll('a[href*="/chat/"], a[href*="/character/"]');for(const a of links){try{const rect=a.getBoundingClientRect();if(rect.width<12||rect.height<12)continue;}catch(_){}
const href=a.getAttribute('href')||'';const mChat=href.match(/\/chat\/([^/?#]*?)__([a-f0-9]{16,36})/i);if(mChat){const mid=mChat[2];if(seen.has(mid))continue;seen.add(mid);const cached=lookupPool.get(mid)||null;const cardEl=a.closest('article, [class*="card"], [class*="Card"], li, div')||a;const imgEl=a.querySelector('img')||cardEl.querySelector('img');const imgSrc=imgEl?(imgEl.currentSrc||imgEl.getAttribute('src')||''):'';const slugName=(()=>{try{return decodeURIComponent(mChat[1]||'');}catch(_){return mChat[1]||'';}})();const textLines=String(a.innerText||cardEl.innerText||'').split(/\n+/).map((s)=>s.trim()).filter((s)=>s.length>0&&!/^\d+(\.\d+)?[wk万]?$/i.test(s));const charName=(cached&&cached.charName&&cached.charName!=='未命名角色')?cached.charName:(slugName||textLines[0]||'未命名角色');const title=(cached&&cached.title&&cached.title!=='未命名时刻')?cached.title:(textLines.find((ln)=>ln!==charName&&ln.length>=2)||textLines[0]||charName);const charLink=cardEl.querySelector('a[href*="/character/"]');const mCharLink=charLink?(charLink.getAttribute('href')||'').match(/__?(chara_[a-f0-9]{16,36})/i):null;const auLink=cardEl.querySelector('a[href*="/profile/"]');const mAuLink=auLink?(auLink.getAttribute('href')||'').match(/\/profile\/([^/?#]*?)__([a-f0-9]{16,36})/i):null;const auNameFromLink=mAuLink?(()=>{try{return decodeURIComponent(mAuLink[1]||'');}catch(_){return'';}})():'';const domTags=[];const cardRawText=String(cardEl.innerText||'');const reTag=/#([^\s#@,，。；;]{1,16})/g;let tm;while((tm=reTag.exec(cardRawText))!==null)domTags.push(tm[1]);const mAtAu=cardRawText.match(/@([^\s\n@]{1,24})/);const atAuName=mAtAu?mAtAu[1].trim():'';out.push({...(cached||{}),id:mid,characterId:(cached&&cached.characterId)||(mCharLink?mCharLink[1]:''),charName,title,authorId:(cached&&cached.authorId)||(mAuLink?mAuLink[2]:''),authorUid:(cached&&cached.authorUid)||'',authorName:(cached&&cached.authorName)||auNameFromLink||atAuName||'',avatarUrl:(cached&&cached.avatarUrl)||imgSrc||'',coverUrl:(cached&&cached.coverUrl)||imgSrc||'',tags:[...new Set([...((cached&&cached.tags)||[]),...domTags])],status:(cached&&cached.status)||'public',});}}
return out;}
function clearCurrentPageBatch(){state.pageMoments.forEach((m)=>{if(m&&m.id)state.pageClearedIds.add(m.id);});const domNow=extractVisibleScreenMomentsFromDom(null);domNow.forEach((m)=>{if(m&&m.id)state.pageClearedIds.add(m.id);});state.pageMoments=[];state.selectedPageIds.clear();state.pageExpandedAuthorKey='';state.pageExpandedAuthorCharId='';renderAll();showToast('已清空当前批次，下滑网页将只加载下一批新内容','ok');}
function detectCurrentAuthorProfileFromUrl(){const m=location.pathname.match(/\/profile\/([^/?#]*?)__([a-f0-9]{16,36})/i);if(!m)return null;const rawName=(()=>{try{return decodeURIComponent(m[1]||'');}catch(_){return m[1]||'';}})();return{id:m[2],name:rawName||'作者'};}
async function scanCurrentPageMoments(){if(state.pageBusy)return;state.pageBusy=true;renderAll();let finalMsg='';let finalTone='ok';try{const authorCtx=detectCurrentAuthorProfileFromUrl();if(authorCtx&&authorCtx.id){setStatus(`正在读取作者「${authorCtx.name}」主页的全部公开作品...`);setProgress('读取作者主页',25);await syncSingleAuthorWorks(authorCtx);const authorMoments=[...state.momentsMap.values()].filter((m)=>m.authorId===authorCtx.id&&m.status!=='deleted');onCapturedPageMoments(authorMoments,true);finalMsg=authorMoments.length?`已读取「${authorCtx.name}」的 ${authorMoments.length} 个公开时刻`:`未在「${authorCtx.name}」主页读取到公开时刻`;finalTone=authorMoments.length?'ok':'warn';showToast(finalMsg,finalTone);return;}
setStatus('正在扫描当前页面新增卡片...');setProgress('扫描当前页',35);const scriptIdx=buildPageScriptMetaIndex();const beforeCount=state.pageMoments.length;const domRows=extractVisibleScreenMomentsFromDom(scriptIdx);const scriptRows=[...scriptIdx.values()];if(domRows.length)onCapturedPageMoments(domRows,false);else if(scriptRows.length)onCapturedPageMoments(scriptRows,false);const added=Math.max(0,state.pageMoments.length-beforeCount);if(state.pageMoments.length){finalMsg=added>0?`本次新增 ${added} 个时刻，当前页累计 ${state.pageMoments.length} 个`:`当前页累计 ${state.pageMoments.length} 个时刻（下滑页面自动累加下一批）`;finalTone='ok';}else{finalMsg='暂未扫描到新卡片，请轻滑网页加载下一批后再试';finalTone='warn';}
showToast(finalMsg,finalTone);}finally{state.pageBusy=false;renderAll();if(finalMsg)setStatus(finalMsg,finalTone);}}
async function verifyCurrentPageStates(){if(state.pageBusy)return;if(!state.pageMoments.length){showToast('当前页暂无卡片，请先点击扫描','warn');return;}
const uid=await ensureCurrentUserId();if(!uid){showToast('请先登录 Rubii 账号','warn');return;}
state.pageBusy=true;renderAll();let finalMsg='';let finalTone='ok';try{setProgress('核对收藏状态',35);setStatus('正在同步最新收藏时刻与关注角色状态...');const[liked,chars]=await Promise.all([apiFetchAllLikedMoments(),apiFetchAllFollowedCharacters(uid),syncAllCollectionsMembership(uid)]);const likedSet=new Set(liked.map((m)=>m.id));const charSet=new Set(chars.map((c)=>c.id));liked.forEach((m)=>upsertMoment({...m,isLiked:true}));chars.forEach((c)=>upsertCharacter({...c,isFollowed:true}));state.pageMoments.forEach((p)=>{p.isLiked=likedSet.has(p.id);if(p.characterId)p.isCharFollowed=charSet.has(p.characterId);});await saveCacheNow();finalMsg=`状态已核对：当前页 ${state.pageMoments.filter((x)=>x.isLiked).length}/${state.pageMoments.length} 已收藏`;showToast(finalMsg,'ok');}catch(err){finalMsg=`核对失败：${err&&err.message?err.message:err}`;finalTone='err';showToast(finalMsg,'err');}finally{state.pageBusy=false;renderAll();if(finalMsg)setStatus(finalMsg,finalTone);}}
function getVisiblePageMoments(){const q=String(state.pageSearch||'').trim().toLowerCase();const terms=q?q.split(/[\s,，、]+/).filter(Boolean).map((t)=>t.replace(/^#/,'')):[];return state.pageMoments.filter((m)=>{if(state.pageOnlyUnliked&&m.isLiked===true)return false;if(!terms.length)return true;const auDisp=getAuthorDisplayName(m.authorId,m.authorName);const shortUid=getAuthorShortUid(m.authorId,m.authorUid);const hay=`${m.charName} ${m.title} ${auDisp} ${m.authorId||''} ${shortUid} ${(m.tags||[]).join(' ')} ${m.id}`.toLowerCase();return terms.every((t)=>hay.includes(t));});}
function isRateLimitError(err){return Number(err&&err.status)===429||/429|rate|too\s*many|频繁|限流/i.test(String(err&&err.message||''));}
async function toggleLikeSingle(momentObj){if(!momentObj||!momentObj.id)return;const next=momentObj.isLiked!==true;if(!next){const label=`${momentObj.charName||'角色'} · ${getMomentDisplayTitle(momentObj)}`;if(!W.confirm(`确认取消收藏「${label}」吗？`))return;}
try{await apiToggleMomentLike(momentObj.id,next);momentObj.isLiked=next;const hit=state.momentsMap.get(momentObj.id);if(hit)hit.isLiked=next;else if(next)upsertMoment({...momentObj,isLiked:true});state.pageMoments.forEach((p)=>{if(p.id===momentObj.id)p.isLiked=next;});scheduleSaveCache();showToast(next?`已收藏「${momentObj.charName}」`:`已取消收藏`,'ok');renderAll();}catch(err){showToast(isRateLimitError(err)?'操作过于频繁，请稍后再试':`操作失败：${err&&err.message?err.message:err}`,'warn');}}
async function toggleFollowCharSingle(charId,charName=''){if(!charId)return;const cObj=state.charsMap.get(charId);const curFollowed=cObj?cObj.isFollowed:false;const next=!curFollowed;const dispName=charName||(cObj&&cObj.name)||'该角色';if(!next){if(!W.confirm(`确认取消关注角色「${dispName}」吗？`))return;}
try{await apiFollowCharacter(charId,next);if(cObj)cObj.isFollowed=next;else upsertCharacter({id:charId,name:dispName,isFollowed:next});state.pageMoments.forEach((p)=>{if(p.characterId===charId)p.isCharFollowed=next;});scheduleSaveCache();showToast(next?`已关注角色「${dispName}」`:'已取消关注角色','ok');renderAll();}catch(err){showToast(isRateLimitError(err)?'操作过于频繁，请稍后再试':`操作失败：${err&&err.message?err.message:err}`,'warn');}}
async function batchPageAction(type,customTargets=null,customColId=''){if(state.pageBusy||state.colBusy)return;const targets=Array.isArray(customTargets)?customTargets.filter((m)=>m&&m.id&&m.status!=='deleted'):getVisiblePageMoments().filter((m)=>state.selectedPageIds.has(m.id));if(!targets.length){showToast('请先勾选时刻','warn');return;}
if(type==='collection'){const colId=customColId||state.pageTargetCollectionId;if(!colId){showToast('请先选择目标收藏夹','warn');return;}
const col=state.collections.find((c)=>c._id===colId);if(!W.confirm(`确认将勾选的 ${targets.length} 个时刻加入「${col?col.title:'目标收藏夹'}」吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return;state.pageBusy=true;renderAll();let ok=0;let fail=0;let rateLimited=false;try{for(let i=0;i<targets.length;i++){setProgress(`加入收藏夹 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在逐条归入收藏夹 (${i+1}/${targets.length})...`);try{await apiAddToCollection(colId,targets[i].id,'moment');addCollectionMemberId(colId,targets[i].id);if(col&&typeof col.item_count==='number')col.item_count+=1;ok++;}catch(err){fail++;if(isRateLimitError(err)){rateLimited=true;break;}}
if(i<targets.length-1)await jitterSleep(1500,2500);}
await saveCacheNow();const tip=rateLimited?`触发官方频率限制，已自动停止（已完成 ${ok} 个），请稍后再试`:`入夹完成：成功 ${ok}${fail?`，失败 ${fail}`:''}`;setStatus(tip,rateLimited||fail?'warn':'ok');showToast(tip,rateLimited||fail?'warn':'ok');}finally{state.pageBusy=false;renderAll();}
return;}
if(type==='like'){const need=targets.filter((m)=>!m.isLiked);if(!need.length){showToast('勾选的均已收藏','ok');return;}
if(!W.confirm(`确认批量收藏选中的 ${need.length} 个时刻吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return;state.pageBusy=true;renderAll();let ok=0;let fail=0;let rateLimited=false;try{for(let i=0;i<need.length;i++){setProgress(`批量收藏 (${i+1}/${need.length})`,Math.round(((i+1)/need.length)*100));setStatus(`正在逐条收藏 (${i+1}/${need.length})：${need[i].charName}`);try{await apiToggleMomentLike(need[i].id,true);need[i].isLiked=true;upsertMoment({...need[i],isLiked:true});ok++;}catch(err){fail++;if(isRateLimitError(err)){rateLimited=true;break;}}
if(i<need.length-1)await jitterSleep(1500,2500);}
await saveCacheNow();const tip=rateLimited?`触发官方频率限制，已自动停止（已完成 ${ok} 个），请稍后再试`:`批量收藏完成：成功 ${ok}${fail?`，失败 ${fail}`:''}`;setStatus(tip,rateLimited||fail?'warn':'ok');showToast(tip,rateLimited||fail?'warn':'ok');}finally{state.pageBusy=false;renderAll();}
return;}
if(type==='followChar'){const cmap=new Map();targets.forEach((m)=>{if(m.characterId&&!cmap.has(m.characterId))cmap.set(m.characterId,m.charName);});const list=[...cmap.entries()];if(!list.length){showToast('缺少角色 ID','warn');return;}
if(!W.confirm(`确认批量关注对应的 ${list.length} 个角色吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return;state.pageBusy=true;renderAll();let ok=0;let fail=0;let rateLimited=false;try{for(let i=0;i<list.length;i++){const[cid,cname]=list[i];setProgress(`批量关注 (${i+1}/${list.length})`,Math.round(((i+1)/list.length)*100));setStatus(`正在逐条关注角色 (${i+1}/${list.length})：${cname}`);try{await apiFollowCharacter(cid,true);upsertCharacter({id:cid,name:cname,isFollowed:true});state.pageMoments.forEach((p)=>{if(p.characterId===cid)p.isCharFollowed=true;});ok++;}catch(err){fail++;if(isRateLimitError(err)){rateLimited=true;break;}}
if(i<list.length-1)await jitterSleep(1500,2500);}
await saveCacheNow();const tip=rateLimited?`触发官方频率限制，已自动停止（已关注 ${ok} 个），请稍后再试`:`批量关注完成：成功 ${ok}${fail?`，失败 ${fail}`:''}`;setStatus(tip,rateLimited||fail?'warn':'ok');showToast(tip,rateLimited||fail?'warn':'ok');}finally{state.pageBusy=false;renderAll();}}}
function rebuildCollectedMomentIds(){const next=new Set();for(const idSet of state.collectionItemMap.values()){if(idSet)for(const id of idSet)next.add(id);}
state.collectedMomentIds=next;}
function extractItemMemberIds(items){const ids=new Set();for(const it of(items||[])){if(!it)continue;if(it.targetId)ids.add(String(it.targetId));if(it.moment&&it.moment.id)ids.add(String(it.moment.id));}
return ids;}
function setCollectionMembership(colId,items){const cid=String(colId||'');if(!cid)return;state.collectionItemMap.set(cid,extractItemMemberIds(items));rebuildCollectedMomentIds();}
function addCollectionMemberId(colId,targetId){const cid=String(colId||'');const tid=String(targetId||'');if(!cid||!tid)return;if(!state.collectionItemMap.has(cid))state.collectionItemMap.set(cid,new Set());state.collectionItemMap.get(cid).add(tid);rebuildCollectedMomentIds();}
async function syncAllCollectionsMembership(uid){try{const cols=await apiGetCollections(uid);state.collections=cols;if(!cols.length){state.collectionDetailMap.clear();state.collectionItemMap.clear();state.collectedMomentIds.clear();return;}
const validColIds=new Set(cols.map((c)=>String(c._id)));state.collectionItemMap.delete('__legacy__');for(const oldCid of[...state.collectionItemMap.keys()]){if(!validColIds.has(oldCid))state.collectionItemMap.delete(oldCid);}
for(const col of cols){if(state.scanStop)break;try{const data=await apiGetCollectionDetail(col._id);const rawItems=Array.isArray(data&&data.items)?data.items:[];const items=rawItems.map((it)=>{const targetType=String(it.target_type||'moment');const targetId=String(it.target_id||(it.card&&it.card.moment_id)||it._id||'');const moment=targetType==='moment'?normalizeRawMoment(it,{ignoreRawLiked:true}):null;if(moment)upsertMoment(moment);return{targetType,targetId,moment,card:it.card||null};});state.collectionDetailMap.set(col._id,{info:data,items});setCollectionMembership(col._id,items);}catch(_){}
await sleep(70);}
rebuildCollectedMomentIds();scheduleSaveCache();}catch(_){}}
async function refreshCollectionsList(silent=false){const uid=await ensureCurrentUserId();if(!uid){if(!silent)showToast('请先登录 Rubii','warn');return[];}
try{state.collections=await apiGetCollections(uid);scheduleSaveCache();if(!silent)showToast(`已同步 ${state.collections.length} 个收藏夹`,'ok');return state.collections;}catch(err){if(!silent)showToast(`读取收藏夹失败：${err&&err.message?err.message:err}`,'err');return state.collections;}}
async function loadCollectionDetail(colId,force=false){const cid=String(colId||'');if(!cid||state.loadingColIds.has(cid))return null;if(!force&&state.collectionDetailMap.has(cid))return state.collectionDetailMap.get(cid);state.loadingColIds.add(cid);syncBackgroundUI();renderMainList();try{const data=await apiGetCollectionDetail(cid);const rawItems=Array.isArray(data&&data.items)?data.items:[];const items=rawItems.map((it)=>{const targetType=String(it.target_type||'moment');const targetId=String(it.target_id||(it.card&&it.card.moment_id)||it._id||'');const moment=targetType==='moment'?normalizeRawMoment(it,{ignoreRawLiked:true}):null;if(moment)upsertMoment(moment);return{targetType,targetId,moment,card:it.card||null};});const det={info:data,items};state.collectionDetailMap.set(cid,det);setCollectionMembership(cid,items);scheduleSaveCache();return det;}catch(err){showToast(`读取夹明细失败：${err&&err.message?err.message:err}`,'err');return null;}finally{state.loadingColIds.delete(cid);syncBackgroundUI();renderMainList();}}
let lastColCreateTs=0;async function createCollectionQuick(defaultName='',isPublic=false,skipConfirm=false){if(state.colBusy)return'';const title=String(defaultName||'').trim()||String(W.prompt('请输入新收藏夹名称：','')||'').trim();if(!title)return'';const dup=state.collections.find((c)=>String(c.title||'').trim()===title);if(dup){showToast(`已存在同名收藏夹「${title}」，已自动选中`,'ok');return dup._id;}
const waitMs=5000-(Date.now()-lastColCreateTs);if(waitMs>0){showToast(`新建过于频繁，请等待 ${Math.ceil(waitMs/1000)} 秒后再试以保护账号`,'warn');return'';}
if(!skipConfirm){if(!W.confirm(`确认新建${isPublic?'公开':'私密'}收藏夹「${title}」吗？`))return'';}
state.colBusy=true;lastColCreateTs=Date.now();renderAll();try{const created=await apiCreateCollection(title,isPublic);if(created&&created._id){state.collections.unshift(created);state.collectionDetailMap.set(created._id,{info:created,items:[]});state.collectionItemMap.set(created._id,new Set());await saveCacheNow();showToast(`已新建收藏夹「${title}」`,'ok');return created._id;}
return'';}catch(err){const msg=isRateLimitError(err)?'新建收藏夹过于频繁，触发官方限流，请稍后再试':`新建失败：${err&&err.message?err.message:err}`;showToast(msg,'err');return'';}finally{state.colBusy=false;renderAll();}}
async function deleteCollectionWithConfirm(col){if(!col||!col._id||state.colBusy)return;const det=state.collectionDetailMap.get(col._id);const cnt=det&&Array.isArray(det.items)?det.items.length:Number(col.item_count||0);if(!W.confirm(`确认删除收藏夹「${col.title}」（当前含 ${cnt} 项）吗？\n删除仅操作分组，不会取消原本的喜欢或角色关注。`))return;if(!W.confirm(`再次确认：永久删除收藏夹「${col.title}」？`))return;state.colBusy=true;syncBackgroundUI();try{await apiDeleteCollection(col._id);state.collections=state.collections.filter((c)=>c._id!==col._id);state.collectionDetailMap.delete(col._id);state.collectionItemMap.delete(col._id);state.expandedColIds.delete(col._id);if(state.orgAuthorTargetColId===col._id)state.orgAuthorTargetColId='';if(state.orgTagTargetColId===col._id)state.orgTagTargetColId='';if(state.orphanTargetColId===col._id)state.orphanTargetColId='';rebuildCollectedMomentIds();await saveCacheNow();setStatus(`已删除收藏夹「${col.title}」`,'ok');showToast(`已删除「${col.title}」`,'ok');}catch(err){showToast(isRateLimitError(err)?'操作过于频繁，请稍后再试':`删除失败：${err&&err.message?err.message:err}`,'err');}finally{state.colBusy=false;syncBackgroundUI();if(state.view==='collections'&&state.colSubTab==='manage')renderColManageListOnly();else renderAll();}}
async function removeItemFromCollectionAction(col,item){if(!col||!item||state.colBusy)return;const dispLabel=item.moment?`${item.moment.charName} · ${getMomentDisplayTitle(item.moment)}`:(item.card&&item.card.name?item.card.name:item.targetId);if(!W.confirm(`确认将「${dispLabel}」从收藏夹「${col.title}」移出吗？\n（仅移出分组，不会取消喜欢或角色关注）`))return;state.colBusy=true;syncBackgroundUI();try{await apiRemoveFromCollection(col._id,item.targetId,item.targetType||'moment');const det=state.collectionDetailMap.get(col._id);if(det&&Array.isArray(det.items)){det.items=det.items.filter((x)=>x.targetId!==item.targetId);setCollectionMembership(col._id,det.items);}else{const curSet=state.collectionItemMap.get(col._id);if(curSet){curSet.delete(String(item.targetId));if(item.moment&&item.moment.id)curSet.delete(String(item.moment.id));}
rebuildCollectedMomentIds();}
if(typeof col.item_count==='number'&&col.item_count>0)col.item_count-=1;scheduleSaveCache();showToast('已移出收藏夹','ok');}catch(err){showToast(isRateLimitError(err)?'操作过于频繁，请稍后再试':`移出失败：${err&&err.message?err.message:err}`,'err');}finally{state.colBusy=false;syncBackgroundUI();if(state.view==='collections'&&state.colSubTab==='manage')renderColManageListOnly();else renderAll();}}
async function loadAllCollectionsDetailsConcurrent(force=false){if(state.colManageLoadingAll)return;const uid=await ensureCurrentUserId();if(!uid){showToast('请先登录 Rubii','warn');return;}
state.colManageLoadingAll=true;state.colManageAutoLoaded=true;syncBackgroundUI();try{setProgress('拉取收藏夹列表',10);setStatus('正在拉取官方收藏夹列表...');const cols=await apiGetCollections(uid);state.collections=cols;const validIds=new Set(cols.map((c)=>String(c._id)));state.collectionItemMap.delete('__legacy__');for(const oldCid of[...state.collectionItemMap.keys()]){if(!validIds.has(oldCid))state.collectionItemMap.delete(oldCid);}
if(state.view==='collections'&&state.colSubTab==='manage')renderColManageListOnly();const targets=force?cols.slice():cols.filter((c)=>!state.collectionDetailMap.has(c._id));let cursor=0;let done=0;const total=targets.length;const worker=async()=>{while(cursor<total){const col=targets[cursor++];if(!col)break;state.loadingColIds.add(col._id);try{const data=await apiGetCollectionDetail(col._id);const rawItems=Array.isArray(data&&data.items)?data.items:[];const items=rawItems.map((it)=>{const targetType=String(it.target_type||'moment');const targetId=String(it.target_id||(it.card&&it.card.moment_id)||it._id||'');const moment=targetType==='moment'?normalizeRawMoment(it,{ignoreRawLiked:true}):null;if(moment)upsertMoment(moment);return{targetType,targetId,moment,card:it.card||null};});state.collectionDetailMap.set(col._id,{info:data,items});setCollectionMembership(col._id,items);col.item_count=items.length;}catch(_){}
finally{state.loadingColIds.delete(col._id);}
done++;setProgress(`读取收藏夹 (${done}/${total})`,15+Math.round((done/Math.max(1,total))*85));setStatus(`正在读取收藏夹明细 (${done}/${total})：${col.title}`);if(state.view==='collections'&&state.colSubTab==='manage')renderColManageListOnly();await sleep(80);}};if(total>0){const ws=[];for(let w=0;w<Math.min(3,total);w++)ws.push(worker());await Promise.all(ws);}
rebuildCollectedMomentIds();await saveCacheNow();setProgress('读取完成',100);setStatus(`收藏夹读取完成：共 ${state.collections.length} 个收藏夹`,'ok');}catch(err){setStatus(`读取收藏夹失败：${err&&err.message?err.message:err}`,'warn');}finally{state.colManageLoadingAll=false;syncBackgroundUI();if(state.view==='collections'&&state.colSubTab==='manage')renderColManageListOnly();else if(state.view==='collections')renderCollectionsView();}}
async function scanOrphanLikedMoments(){if(state.orphanScanning||state.colBusy)return;const uid=await ensureCurrentUserId();if(!uid){showToast('请先登录 Rubii','warn');return;}
state.orphanScanning=true;state.orphanScannedOnce=true;renderAll();try{setProgress('拉取喜欢与收藏夹',12);setStatus('正在拉取全部喜欢时刻与官方收藏夹...');const[liked,cols]=await Promise.all([apiFetchAllLikedMoments(),apiGetCollections(uid)]);liked.forEach((m)=>upsertMoment({...m,isLiked:true}));state.collections=cols;const inAny=new Set();let cursor=0;let done=0;const total=cols.length;const worker=async()=>{while(cursor<total){const col=cols[cursor++];if(!col)break;try{const data=await apiGetCollectionDetail(col._id);const rawItems=Array.isArray(data&&data.items)?data.items:[];const items=rawItems.map((it)=>{const targetType=String(it.target_type||'moment');const targetId=String(it.target_id||(it.card&&it.card.moment_id)||it._id||'');const moment=targetType==='moment'?normalizeRawMoment(it,{ignoreRawLiked:true}):null;if(moment)upsertMoment(moment);if(targetId)inAny.add(targetId);if(moment&&moment.id)inAny.add(moment.id);return{targetType,targetId,moment,card:it.card||null};});state.collectionDetailMap.set(col._id,{info:data,items});setCollectionMembership(col._id,items);col.item_count=items.length;}catch(_){}
done++;setProgress(`排查收藏夹 (${done}/${Math.max(1,total)})`,18+Math.round((done/Math.max(1,total))*78));setStatus(`正在并发核对收藏夹 (${done}/${total})：${col.title}`);await sleep(75);}};if(total>0){const ws=[];for(let w=0;w<Math.min(3,total);w++)ws.push(worker());await Promise.all(ws);}
rebuildCollectedMomentIds();let exDel=0;let exHid=0;const orphans=[];for(const lm of liked){const live=state.momentsMap.get(lm.id)||lm;if(inAny.has(live.id))continue;if(live.status==='deleted'){exDel++;continue;}
if(live.status==='hidden'){exHid++;continue;}
orphans.push(live);}
state.orphanMoments=orphans;state.orphanExcludedDeleted=exDel;state.orphanExcludedHidden=exHid;state.selectedOrgIds.clear();await saveCacheNow();setProgress('排查完成',100);const exParts=[];if(exDel>0)exParts.push(`${exDel} 条已删`);if(exHid>0)exParts.push(`${exHid} 条隐藏时刻`);const exNote=exParts.length?`（已自动排除 ${exParts.join('、')}）`:'';const msg=orphans.length?`发现 ${orphans.length} 个未归夹公开时刻${exNote}`:`所有可入夹的喜欢时刻均已归夹${exNote}`;setStatus(msg,'ok');showToast(msg,'ok');}catch(err){setStatus(`排查失败：${err&&err.message?err.message:err}`,'err');showToast(`排查失败：${err&&err.message?err.message:err}`,'err');}finally{state.orphanScanning=false;renderAll();}}
async function lookupMomentByInputForTagTab(rawInput){const mid=parseMomentIdFromInput(rawInput);if(!mid){showToast('请输入有效的 Rubii 时刻链接或 24 位时刻 ID','warn');return;}
const existing=state.momentsMap.get(mid);if(existing){if(existing.status==='deleted'){showToast('该时刻已删除，无法加入收藏夹','warn');return;}
if(existing.status==='hidden'){showToast('该时刻为隐藏时刻，官方不支持加入收藏夹','warn');return;}
if(!state.orgTagPinnedMomentIds.includes(mid))state.orgTagPinnedMomentIds.unshift(mid);state.orgTagSelectedIds.add(mid);showToast(`已定位并勾选「${existing.charName} · ${getMomentDisplayTitle(existing)}」`,'ok');renderColTagResultsOnly();return;}
if(state.orgTagQueryBusy)return;state.orgTagQueryBusy=true;syncBackgroundUI();try{setStatus(`正在查询时刻 ${mid.slice(0,10)}...`);const res=await rawFetch(buildMomentChatUrl(mid,'chat'),{method:'GET',credentials:'include'});if(res.status===404||res.status===410){showToast('未找到该时刻或已删除','warn');return;}
if(!res.ok)throw new Error(`HTTP ${res.status}`);const html=await res.text();const parsed=extractRubiiDataStrict(html,{mode:'explore'});const hit=parsed.moments.find((x)=>x.id===mid)||null;const saved=hit?upsertMoment({...hit,status:'public'}):upsertMoment({id:mid,charName:'直链时刻',title:mid.slice(0,12),status:'public'});if(saved){if(!state.orgTagPinnedMomentIds.includes(saved.id))state.orgTagPinnedMomentIds.unshift(saved.id);state.orgTagSelectedIds.add(saved.id);scheduleSaveCache();const msg=`已查到并自动勾选「${saved.charName} · ${getMomentDisplayTitle(saved)}」`;setStatus(msg,'ok');showToast(msg,'ok');}}catch(err){showToast(`查询失败：${err&&err.message?err.message:err}`,'err');}finally{state.orgTagQueryBusy=false;syncBackgroundUI();if(state.view==='collections'&&state.colSubTab==='tag')renderColTagResultsOnly();}}
async function batchAddMomentsToCollection(colId,momentList,createTitleIfNew=''){if(state.colBusy||!momentList||!momentList.length)return'';const validList=momentList.filter((m)=>m&&m.id&&m.status!=='deleted'&&m.status!=='hidden');const skippedUnsupported=momentList.length-validList.length;if(!validList.length){showToast('勾选的时刻均为隐藏或已删状态，官方不支持加入收藏夹','warn');return'';}
let targetColId=colId;let targetTitle='';if(createTitleIfNew){const cleanNewTitle=createTitleIfNew.trim();const ex=state.collections.find((c)=>String(c.title||'').trim()===cleanNewTitle);if(ex){if(!W.confirm(`已存在同名收藏夹「${ex.title}」，确认将 ${validList.length} 个时刻去重归入吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return'';targetColId=ex._id;targetTitle=ex.title;}else{if(!W.confirm(`确认新建收藏夹「${cleanNewTitle}」并将 ${validList.length} 个时刻逐条归入吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return'';targetColId=await createCollectionQuick(cleanNewTitle,false,true);if(!targetColId)return'';targetTitle=cleanNewTitle;await jitterSleep(1200,1800);}}else{if(!targetColId){showToast('请先选择目标收藏夹','warn');return'';}
const c=state.collections.find((x)=>x._id===targetColId);targetTitle=c?c.title:'目标收藏夹';if(!W.confirm(`确认将 ${validList.length} 个时刻加入「${targetTitle}」吗？\n（自动跳过已在夹内的条目，逐条间隔 1.5~2.5 秒防频繁）`))return'';}
state.colBusy=true;renderAll();let ok=0;let skip=0;let fail=0;let rateLimited=false;const succeededIds=new Set();try{let existSet=new Set(state.collectionItemMap.get(targetColId)||[]);if(!state.collectionDetailMap.has(targetColId)){try{const det=await loadCollectionDetail(targetColId,false);if(det&&Array.isArray(det.items))existSet=new Set(det.items.map((x)=>x.targetId));}catch(_){}}
const toAdd=validList.filter((m)=>!existSet.has(m.id));const alreadyInIds=validList.filter((m)=>existSet.has(m.id)).map((m)=>m.id);alreadyInIds.forEach((id)=>succeededIds.add(id));skip=validList.length-toAdd.length;const targetColObj=state.collections.find((x)=>x._id===targetColId);const cachedDet=state.collectionDetailMap.get(targetColId);for(let i=0;i<toAdd.length;i++){const curM=toAdd[i];setProgress(`归入「${targetTitle}」(${i+1}/${toAdd.length})`,Math.round(((i+1)/toAdd.length)*100));setStatus(`正在归入「${targetTitle}」(${i+1}/${toAdd.length})：${curM.charName}`);try{await apiAddToCollection(targetColId,curM.id,'moment');addCollectionMemberId(targetColId,curM.id);succeededIds.add(curM.id);if(targetColObj&&typeof targetColObj.item_count==='number')targetColObj.item_count+=1;if(cachedDet&&Array.isArray(cachedDet.items)&&!cachedDet.items.some((x)=>x.targetId===curM.id)){cachedDet.items.unshift({targetType:'moment',targetId:curM.id,moment:curM,card:null});}
ok++;}catch(err){fail++;if(isRateLimitError(err)){rateLimited=true;break;}}
if(i<toAdd.length-1)await jitterSleep(1500,2500);}
if(succeededIds.size){state.orphanMoments=state.orphanMoments.filter((m)=>!succeededIds.has(m.id));succeededIds.forEach((id)=>state.selectedOrgIds.delete(id));}
await saveCacheNow();const tip=rateLimited?`触发官方频率限制，已自动停止归入（新增 ${ok}${skip?`，跳过已有 ${skip}`:''}），请稍后再试`:`已归入「${targetTitle}」：新增 ${ok} 条${skip?`，夹内已有跳过 ${skip} 条`:''}${skippedUnsupported?`，排除不可入夹 ${skippedUnsupported} 条`:''}${fail?`，失败 ${fail} 条`:''}`;setStatus(tip,rateLimited||fail?'warn':'ok');showToast(tip,rateLimited||fail?'warn':'ok');return targetColId;}finally{state.colBusy=false;renderAll();}}
function upsertSessionIntoCache(item){if(!item||!item.sessionId)return null;const idx=state.sessions.findIndex((s)=>s.sessionId===item.sessionId);if(idx>=0){const prev=state.sessions[idx];state.sessions[idx]={...prev,...item,characterId:item.characterId||prev.characterId||'',characterName:(item.characterName&&item.characterName!=='未命名角色')?item.characterName:prev.characterName,title:item.title||prev.title||'',customTitle:item.customTitle!==undefined?item.customTitle:prev.customTitle,authorId:item.authorId||prev.authorId||'',avatarUrl:item.avatarUrl||prev.avatarUrl||'',lastQuery:item.lastQuery||prev.lastQuery||'',};return state.sessions[idx];}
state.sessions.unshift(item);return item;}
async function refreshOneSessionFromMessages(sess){if(!sess||!sess.sessionId)return null;const msgs=await apiGetSessionMessages(sess.sessionId);if(!Array.isArray(msgs))return null;const ordered=normalizeSessionMessagesOrder(msgs);const rounds=countConversationRounds(ordered);const lastMsg=ordered.length?ordered[ordered.length-1]:null;const lastUserMsg=[...ordered].reverse().find((x)=>x&&x.role==='user')||null;const latestTs=lastMsg?parseDateTimestamp(lastMsg.created_at):0;sess.roundCount=rounds;if(latestTs&&latestTs>=(sess.lastResponseTs||0)){sess.lastResponseTs=latestTs;sess.lastResponseAt=String(lastMsg.created_at||'');}
if(lastUserMsg&&lastUserMsg.text)sess.lastQuery=String(lastUserMsg.text).slice(0,120);const mObj=sess.momentId?state.momentsMap.get(sess.momentId):null;if(mObj){mObj.hasChat=rounds>0||mObj.hasChat;mObj.roundCount=Math.max(rounds,Number(mObj.roundCount||0));if(latestTs)mObj.lastChatAt=Math.max(latestTs,Number(mObj.lastChatAt||0));}
return sess;}
async function refreshArchiveSingleSession(sess){if(!sess||!sess.sessionId)return;const rKey=`s:${sess.sessionId}`;if(state.archiveRefreshingKeys.has(rKey))return;state.archiveRefreshingKeys.add(rKey);if(state.view==='archives')renderArchivesListOnly();try{await refreshOneSessionFromMessages(sess);scheduleSaveCache();showToast(`已刷新「${sess.characterName}」：${sess.roundCount} 轮`,'ok');}catch(err){showToast(`刷新失败：${err&&err.message?err.message:err}`,'warn');}finally{state.archiveRefreshingKeys.delete(rKey);if(state.view==='archives')renderArchivesListOnly();}}
async function refreshArchiveSessionsBatch(rKey,matcherFn,labelText){if(state.archiveRefreshingKeys.has(rKey))return;state.archiveRefreshingKeys.add(rKey);if(state.view==='archives')renderArchivesListOnly();try{const freshByHistory=new Set();for(const offset of[0,20]){try{const rows=await apiGetRecentSessionHistory(20,offset);rows.forEach((r)=>{if(matcherFn(r)){upsertSessionIntoCache(r);freshByHistory.add(r.sessionId);}});if(rows.length<20)break;}catch(_){break;}}
const targets=state.sessions.filter((s)=>matcherFn(s)&&!freshByHistory.has(s.sessionId)).slice(0,30);let cursor=0;const runW=async()=>{while(cursor<targets.length){const item=targets[cursor++];if(!item)break;try{await refreshOneSessionFromMessages(item);}catch(_){}
await sleep(60);}};if(targets.length){const ws=[];for(let i=0;i<Math.min(3,targets.length);i++)ws.push(runW());await Promise.all(ws);}
const totalMatched=state.sessions.filter(matcherFn).length;scheduleSaveCache();showToast(`已刷新${labelText}（共 ${totalMatched} 条对话）`,'ok');}catch(err){showToast(`刷新失败：${err&&err.message?err.message:err}`,'warn');}finally{state.archiveRefreshingKeys.delete(rKey);if(state.view==='archives')renderArchivesListOnly();}}
async function syncAllArchivesHistory(){if(state.archiveBusy)return;state.archiveBusy=true;renderAll();try{setProgress('拉取历史存档',20);setStatus('正在拉取消息中心全部历史会话存档...');const list=await apiFetchAllSessionHistory((n)=>setStatus(`已读取 ${n} 条历史对话...`));state.sessions=list;await saveCacheNow();setProgress('读取完成',100);const msg=`存档同步完成：共读取 ${list.length} 条历史对话`;setStatus(msg,'ok');showToast(msg,'ok');}catch(err){setStatus(`读取历史存档失败：${err&&err.message?err.message:err}`,'err');showToast(`读取失败：${err&&err.message?err.message:err}`,'err');}finally{state.archiveBusy=false;renderAll();}}
async function cloneAndOpenArchiveSession(sess){if(!sess||!sess.sessionId||state.archiveBusy)return;if(!W.confirm(`确认将「${sess.characterName}」的这条存档作为新对话打开吗？\n（原对话会继续保留在历史中）`))return;let popup=null;try{popup=W.open('about:blank','_blank');}catch(_){}
state.archiveBusy=true;renderAll();try{setStatus('正在调用官方接口载入存档...');const data=await apiCloneSaveChat(sess.sessionId);const newSid=String((data&&data.session_id)||'').trim();const targetUrl=buildMomentChatUrl(sess.momentId,sess.characterName,newSid||sess.sessionId);if(popup&&!popup.closed)popup.location.href=targetUrl;else W.open(targetUrl,'_blank','noopener');showToast('已载入存档并在新标签页打开','ok');}catch(err){if(popup&&!popup.closed){try{popup.close();}catch(_){}}
showToast(`载入失败：${err&&err.message?err.message:err}`,'err');}finally{state.archiveBusy=false;renderAll();}}
const STD_HTML_TAG_RE=/<\/?(?:p|div|span|b|strong|i|em|u|s|del|ins|table|thead|tbody|tfoot|tr|th|td|a|img|details|summary|ul|ol|li|h[1-6]|blockquote|pre|code|font|center|small|big|sup|sub|section|article|header|footer|nav|main|figure|figcaption|label|mark)\b[^>]*>/gi;function cleanLayer1Base(raw){let s=String(raw==null?'':raw);s=s.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi,'').replace(/<br\s*\/?>/gi,'\n').replace(/<hr\s*\/?>/gi,'\n---\n').replace(/<\/(?:p|div|li|tr|h[1-6]|blockquote|section|article|pre|details|summary)>/gi,'\n').replace(STD_HTML_TAG_RE,'').replace(/&nbsp;/gi,' ').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&amp;/gi,'&').replace(/\r\n/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();return s;}
function cleanLayer2Pure(raw){let s=cleanLayer1Base(raw);s=s.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi,'').replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi,'').replace(/<\/?(?:think|thinking)\b[^>]*>/gi,'').replace(/<!--[\s\S]*?-->/g,'').replace(/<(style|script|svg|noscript)\b[\s\S]*?<\/\1>/gi,'').replace(/<br\s*\/?>/gi,'\n').replace(/<hr\s*\/?>/gi,'\n').replace(/<input\b[^>]*>/gi,(m)=>{if(/type\s*=\s*["']?checkbox["']?/i.test(m)){return /\bchecked\b/i.test(m)?' ☑ ':' ☐ ';}
return'';}).replace(/<\/?[^\s<>\r\n][^<>\r\n]{0,119}>/g,'').replace(/^[ \t]*```[^\n]*$/gm,'').replace(/```/g,'').replace(/^([ \t]*)-\s+\*\*/gm,'$1').replace(/\*\*/g,'').replace(/(^|[^A-Za-z0-9_*])\*([^\s*](?:[^*\r\n]*?[^\s*])?)\*(?![A-Za-z0-9_*])/g,'$1$2').replace(/\r\n/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/[ \t]{2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim();return s;}
function applyManualHiddenSnippets(text,snippets){if(!text||!Array.isArray(snippets)||!snippets.length)return text;let out=String(text);for(const snip of snippets){if(!snip)continue;out=out.split(snip).join('');}
return out.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
function normalizeSessionMessagesOrder(msgs){if(!Array.isArray(msgs)||msgs.length<2)return Array.isArray(msgs)?msgs.slice():[];const arr=msgs.slice();const firstTs=parseDateTimestamp(arr[0]&&arr[0].created_at);const lastTs=parseDateTimestamp(arr[arr.length-1]&&arr[arr.length-1].created_at);if(firstTs>0&&lastTs>0&&firstTs>lastTs)arr.reverse();return arr;}
function countConversationRounds(rawMsgs){const ordered=normalizeSessionMessagesOrder(rawMsgs);let rounds=0;let awaitingReply=false;for(const m of ordered){if(!m||typeof m!=='object')continue;if(m.role==='user'){awaitingReply=true;}else if(awaitingReply){rounds++;awaitingReply=false;}}
return rounds;}
function buildSessionTxtBlob(sess,rawMsgs,opts={}){const pure=Boolean(opts.pure);const hiddenMsgIndices=opts.hiddenMsgIndices instanceof Set?opts.hiddenMsgIndices:new Set();const hiddenSnippetsMap=opts.hiddenSnippetsMap instanceof Map?opts.hiddenSnippetsMap:new Map();const ordered=normalizeSessionMessagesOrder(rawMsgs);const label=sess.customTitle||sess.title||'对话存档';const chunks=[];let buf=[];let userCount=0;let aiCount=0;let totalChars=0;let seq=0;let manualHiddenCount=hiddenMsgIndices.size;for(const arr of hiddenSnippetsMap.values())manualHiddenCount+=(arr?arr.length:0);for(let i=0;i<ordered.length;i++){if(pure&&hiddenMsgIndices.has(i))continue;const m=ordered[i]||{};let txt=pure?cleanLayer2Pure(m.text||''):cleanLayer1Base(m.text||'');if(pure&&hiddenSnippetsMap.has(i)){txt=applyManualHiddenSnippets(txt,hiddenSnippetsMap.get(i));}
if(pure&&!txt)continue;seq++;if(m.role==='user')userCount++;else aiCount++;totalChars+=txt.length;const who=m.role==='user'?'【我】':`【${sess.characterName||'角色'}】`;const tm=m.created_at?` [${formatDateTimeShort(m.created_at)}]`:'';buf.push(`#${seq}${tm} ${who}\n${txt}\n`);if(buf.length>=200){chunks.push(buf.join('\n')+'\n');buf=[];}}
if(buf.length)chunks.push(buf.join('\n')+'\n');const estRounds=countConversationRounds(ordered.filter((_,i)=>!(pure&&hiddenMsgIndices.has(i))));const verDesc=pure?`纯净阅读版（已隐藏标签/代码符号${manualHiddenCount?` · 已剔除 ${manualHiddenCount} 处隐藏内容`:''}）`:'原版（无删减）';const header=[`角色：${sess.characterName||'未知角色'}`,`来源：${label}`,`导出版本：${verDesc}`,`开场白：无`,`导出时间：${new Date().toLocaleString('zh-CN')}`,`消息条数：${seq} / ${ordered.length}（我 ${userCount} 条 · 角色 ${aiCount} 条 · 约 ${estRounds} 轮）`,`总字数：约 ${totalChars.toLocaleString('zh-CN')} 字`,`完整性：已完整读取至末尾`,'==================================================','',].join('\n');const safe=(s)=>String(s||'').replace(/[\\/:*?"<>|\r\n]+/g,'_').trim().slice(0,36)||'对话';const fname=pure?`${safe(sess.characterName)}_${safe(label)}_纯净版_${getTodayDateKey()}.txt`:`${safe(sess.characterName)}_${safe(label)}_${getTodayDateKey()}.txt`;return{filename:fname,count:seq,blob:new Blob(['\uFEFF',header,...chunks],{type:'text/plain;charset=utf-8'}),};}
async function renameArchiveSessionAction(sess){if(!sess||!sess.sessionId||state.archiveBusy)return false;const curTitle=sess.customTitle||'';const next=W.prompt(`修改「${sess.characterName}」的对话名称（留空点确定恢复默认；同步修改 Rubii 账号数据）：`,curTitle);if(next===null)return false;const trimmed=String(next).trim();state.archiveBusy=true;renderAll();try{await apiRenameSession(sess.sessionId,trimmed);sess.customTitle=trimmed;const hit=state.sessions.find((x)=>x.sessionId===sess.sessionId);if(hit)hit.customTitle=trimmed;await saveCacheNow();showToast(trimmed?`已改名为「${trimmed}」`:'已恢复默认对话名称','ok');return true;}catch(err){showToast(`改名失败：${err&&err.message?err.message:err}`,'err');return false;}finally{state.archiveBusy=false;renderAll();}}
async function exportArchiveSessionTxt(sess,pure=false){if(!sess||!sess.sessionId||state.archiveBusy)return;state.archiveBusy=true;renderAll();try{setProgress('拉取完整对话',40);setStatus(`正在读取「${sess.characterName}」的完整对话消息...`);const msgs=await apiGetSessionMessages(sess.sessionId);if(!msgs.length){showToast('该对话暂无消息内容','warn');return;}
const{filename,count,blob}=buildSessionTxtBlob(sess,msgs,{pure});downloadBlobFile(filename,blob);setProgress('导出完成',100);showToast(`已导出${pure?'纯净版':'原版'} ${count} 条消息 (.txt)`,'ok');}catch(err){showToast(`导出失败：${err&&err.message?err.message:err}`,'err');}finally{state.archiveBusy=false;renderAll();}}
async function deleteArchiveSessionWithConfirm(sess){if(!sess||!sess.sessionId||state.archiveBusy)return false;const label=sess.customTitle||formatDateTimeShort(sess.lastResponseTs||sess.lastResponseAt);if(!W.confirm(`确认删除「${sess.characterName}」的对话「${label}」（${sess.roundCount} 轮）吗？\n删除后无法恢复！`))return false;if(!W.confirm(`再次确认：永久删除该条对话记录？`))return false;state.archiveBusy=true;renderAll();try{await apiDeleteSessions([sess.sessionId]);state.sessions=state.sessions.filter((s)=>s.sessionId!==sess.sessionId);await saveCacheNow();showToast('已删除该条历史对话','ok');return true;}catch(err){showToast(`删除失败：${err&&err.message?err.message:err}`,'err');return false;}finally{state.archiveBusy=false;renderAll();}}
function csvCell(v){const s=String(v==null?'':v).replace(/"/g,'""');return /[",\r\n]/.test(s)?`"${s}"`:s;}
async function runGlobalExportTask(kind,onProgress){const validMoments=[...state.momentsMap.values()].filter((m)=>m.status!=='deleted');if(kind!=='doc-min-col'&&!validMoments.length&&!state.charsMap.size){showToast('当前暂无角色/时刻数据，请先在「角色总览」扫描一次','warn');return false;}
state.exportBusy=true;syncBackgroundUI();try{if(onProgress)onProgress(15,'正在整理角色与时刻数据...');await sleep(80);const today=getTodayDateKey();if(kind==='csv'){const rows=[['作者名','作者UID','角色名','时刻标题','状态','已喜欢','已聊轮数','直达链接']];const sorted=validMoments.slice().sort((a,b)=>(a.charName||'').localeCompare(b.charName||'','zh-CN')||(a.title||'').localeCompare(b.title||'','zh-CN'));for(let i=0;i<sorted.length;i++){const m=sorted[i];const stText=m.status==='public'?'公开':(m.status==='hidden'?'隐藏时刻':'待确认');rows.push([getAuthorDisplayName(m.authorId,m.authorName),getAuthorShortUid(m.authorId)||m.authorId||'',m.charName||'',getMomentDisplayTitle(m),stText,m.isLiked?'是':'否',String(m.roundCount||0),buildMomentChatUrl(m.id,m.charName,m.lastSessionId||''),]);if(i%150===0&&onProgress)onProgress(25+Math.round((i/sorted.length)*65),`正在生成明细表 (${i}/${sorted.length})...`);}
const csvText=rows.map((r)=>r.map(csvCell).join(',')).join('\r\n');if(onProgress)onProgress(95,'正在打包下载...');downloadBlobFile(`Rubii角色与时刻明细_${today}.csv`,new Blob(['\uFEFF',csvText],{type:'text/csv;charset=utf-8'}));if(onProgress)onProgress(100,'导出完成');showToast(`已导出 ${sorted.length} 条明细 (.csv)`,'ok');return true;}
if(kind==='xls'){const allEntries=[...state.charsMap.values()].map((c)=>({char:c,moments:getMomentsForCharacter(c.id).filter((m)=>m.status!=='deleted'),}));const groups=buildAuthorGroupsList(allEntries,'');const trs=[];for(let i=0;i<groups.length;i++){const g=groups[i];if(onProgress&&i%20===0)onProgress(20+Math.round((i/Math.max(1,groups.length))*70),`正在汇总作者 (${i}/${groups.length})...`);if(!g.entries.length){trs.push(`<tr><td>${escHtml(g.authorName)}</td><td>${escHtml(g.shortUid)}</td><td>-</td><td>-</td><td>已关注作者</td><td><a href="${escHtml(buildAuthorUrl(g.authorId,g.rawName))}">作者主页</a></td></tr>`);continue;}
for(const e of g.entries){if(!e.moments.length){trs.push(`<tr><td>${escHtml(g.authorName)}</td><td>${escHtml(g.shortUid)}</td><td>${escHtml(e.char.name)}</td><td>-</td><td>-</td><td><a href="${escHtml(buildCharacterUrl(e.char.id,e.char.name))}">角色主页</a></td></tr>`);}else{for(const m of e.moments){const stText=m.status==='public'?'公开':(m.status==='hidden'?'隐藏时刻':'待确认');trs.push(`<tr><td>${escHtml(g.authorName)}</td><td>${escHtml(g.shortUid)}</td><td>${escHtml(e.char.name)}</td><td>${escHtml(getMomentDisplayTitle(m))}</td><td>${stText}</td><td><a href="${escHtml(buildMomentChatUrl(m.id,e.char.name,m.lastSessionId||''))}">直达对话</a></td></tr>`);}}}}
const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>table{border-collapse:collapse;font-family:"Microsoft YaHei",sans-serif;font-size:11pt;}th{background:#EDF3FA;color:#3E3431;font-weight:bold;border:1px solid #C8D7E8;padding:6px 10px;}td{border:1px solid #DCE5F0;padding:5px 8px;}</style></head><body><table><thead><tr><th>作者</th><th>UID</th><th>角色</th><th>时刻标题</th><th>状态</th><th>直达链接</th></tr></thead><tbody>${trs.join('')}</tbody></table></body></html>`;if(onProgress)onProgress(95,'正在打包下载...');downloadBlobFile(`Rubii按作者汇总_${today}.xls`,new Blob(['\uFEFF',html],{type:'application/vnd.ms-excel;charset=utf-8'}));if(onProgress)onProgress(100,'导出完成');showToast(`已导出 ${groups.length} 位作者分类表 (.xls)`,'ok');return true;}
const formatMinTitle=(charName,momentTitle,isSingle)=>{const cn=String(charName||'').trim()||'未命名角色';const mt=String(momentTitle||'').trim();if(isSingle&&(!mt||mt==='未命名时刻'||mt.toLowerCase()===cn.toLowerCase()))return cn;if(!mt||mt==='未命名时刻')return cn;return`${cn} · ${mt}`;};const isUnknownAu=(name)=>{const s=String(name||'').trim();return!s||s==='未知作者'||s==='未命名作者';};if(kind==='doc'){const allEntries=[...state.charsMap.values()].map((c)=>({char:c,moments:getMomentsForCharacter(c.id).filter((m)=>m.status!=='deleted'),}));const groups=buildAuthorGroupsList(allEntries,'');const sections=[];for(let i=0;i<groups.length;i++){const g=groups[i];if(onProgress&&i%20===0)onProgress(20+Math.round((i/Math.max(1,groups.length))*70),`正在编排目录 (${i}/${groups.length})...`);const itemsHtml=g.entries.map((e)=>{const mHtml=e.moments.map((m)=>{const st=m.status==='hidden'?' [已隐藏]':'';return`<li style="margin:3px 0;"><a href="${escHtml(buildMomentChatUrl(m.id,e.char.name,m.lastSessionId||''))}" style="color:#4E76A8;text-decoration:none;">${escHtml(getMomentDisplayTitle(m))}</a><span style="color:#888;font-size:9.5pt;">${st}${m.roundCount?` (${m.roundCount}轮)`:''}</span></li>`;}).join('');return`<div style="margin:6px 0 8px 12px;"><div style="font-weight:bold;color:#3E3431;">${escHtml(e.char.name)} <a href="${escHtml(buildCharacterUrl(e.char.id,e.char.name))}" style="font-size:9pt;color:#6E94C4;">[角色主页]</a></div>${mHtml?`<ul style="margin:3px 0 0 18px;padding:0;">${mHtml}</ul>`:''}</div>`;}).join('');sections.push(`<h3 style="color:#3E3431;border-bottom:1px solid #D6E2F0;padding-bottom:4px;margin-top:16px;">${escHtml(g.authorName)} <span style="font-size:9.5pt;color:#766E6B;font-weight:normal;">UID: ${escHtml(g.shortUid||'-')} · ${g.entries.length} 角色 · ${g.momentCount} 时刻</span></h3>${itemsHtml||'<p style="color:#999;font-size:9.5pt;margin-left:12px;">暂无已同步角色</p>'}`);}
const docHtml=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Rubii 角色与时刻直链目录</title></head><body style="font-family:'Microsoft YaHei',sans-serif;color:#4C4340;line-height:1.6;"><h2 style="color:#3E3431;">Rubii 角色与时刻直链目录（${today}）</h2><p style="color:#766E6B;font-size:10pt;">共 ${groups.length} 位作者 · ${state.charsMap.size} 个角色 · ${validMoments.length} 个时刻</p>${sections.join('')}</body></html>`;if(onProgress)onProgress(95,'正在打包下载...');downloadBlobFile(`Rubii直链目录_${today}.doc`,new Blob(['\uFEFF',docHtml],{type:'application/msword;charset=utf-8'}));if(onProgress)onProgress(100,'导出完成');showToast(`已导出 Word 直链目录 (.doc)`,'ok');return true;}
if(kind==='doc-min-all'){if(onProgress)onProgress(25,'正在整理本账号角色与时刻...');const allM=[...state.momentsMap.values()];const isOwnedM=(m)=>{const c=m.characterId?state.charsMap.get(m.characterId):null;return Boolean(m.isLiked||m.hasChat||state.collectedMomentIds.has(m.id)||(c&&c.isFollowed));};const ownedM=allM.filter(isOwnedM);const sourceM=ownedM.length?ownedM:allM;const activeM=sourceM.filter((m)=>m.status!=='deleted');const deletedM=sourceM.filter((m)=>m.status==='deleted');const charActiveCnt=new Map();activeM.forEach((m)=>{const ck=m.characterId||`cname:${m.charName||m.id}`;charActiveCnt.set(ck,(charActiveCnt.get(ck)||0)+1);});const groupMap=new Map();const ensureAu=(aid,fallbackName)=>{const rawName=(aid&&state.authorsMap.get(aid)&&state.authorsMap.get(aid).name)||fallbackName||'';const dispName=aid?getAuthorDisplayName(aid,fallbackName):(rawName||'未知作者');const unknown=!aid&&isUnknownAu(dispName);const key=unknown?'__unknown__':(aid?`uid:${aid}`:`name:${dispName}`);if(!groupMap.has(key)){const aObj=aid?state.authorsMap.get(aid):null;groupMap.set(key,{key,unknown,authorName:unknown?'未知作者':dispName,isPinned:Boolean(aid&&state.pinnedAuthorIds.has(aid)),isSubscribed:Boolean(aObj&&aObj.isSubscribed),lines:[],seenKey:new Set(),});}
return groupMap.get(key);};const charsCovered=new Set();for(const m of activeM){const c=m.characterId?state.charsMap.get(m.characterId):null;if(m.characterId)charsCovered.add(m.characterId);const aid=m.authorId||(c&&c.authorId)||'';const aName=m.authorName||(c&&c.authorName)||'';const g=ensureAu(aid,aName);const ck=m.characterId||`cname:${m.charName||m.id}`;const isSingle=(charActiveCnt.get(ck)||0)<=1;const label=formatMinTitle((c&&c.name)||m.charName,getMomentDisplayTitle(m),isSingle);const dedupK=`${label}|${m.status==='hidden'?'h':'p'}`;if(!g.seenKey.has(dedupK)){g.seenKey.add(dedupK);g.lines.push({label,hidden:m.status==='hidden'});}}
for(const c of state.charsMap.values()){if(!c.isFollowed||charsCovered.has(c.id))continue;const g=ensureAu(c.authorId||'',c.authorName||'');const label=String(c.name||'未命名角色').trim();if(!g.seenKey.has(`${label}|p`)){g.seenKey.add(`${label}|p`);g.lines.push({label,hidden:false});}}
const groups=[...groupMap.values()].filter((g)=>g.lines.length>0);groups.forEach((g)=>{g.lines.sort((a,b)=>a.label.localeCompare(b.label,'zh-CN'));});groups.sort((a,b)=>{if(a.unknown!==b.unknown)return a.unknown?1:-1;if(a.isPinned!==b.isPinned)return a.isPinned?-1:1;if(a.isSubscribed!==b.isSubscribed)return a.isSubscribed?-1:1;if(b.lines.length!==a.lines.length)return b.lines.length-a.lines.length;return a.authorName.localeCompare(b.authorName,'zh-CN');});if(onProgress)onProgress(75,'正在排版极简清单...');const sections=groups.map((g)=>{const rowsHtml=g.lines.map((it)=>`<li style="margin:2px 0;">${escHtml(it.label)}${it.hidden?' <span style="color:#6B72A8;font-size:9.5pt;">[已隐藏]</span>':''}</li>`).join('');return`<h3 style="color:#3E3431;border-bottom:1px solid #E2EAF4;padding-bottom:3px;margin:14px 0 6px;font-size:11.5pt;">${escHtml(g.authorName)} <span style="font-size:9pt;color:#8E8784;font-weight:normal;">(${g.lines.length})</span></h3><ul style="margin:0 0 6px 18px;padding:0;font-size:10.5pt;">${rowsHtml}</ul>`;});if(deletedM.length){const delRows=deletedM.map((m)=>{const c=m.characterId?state.charsMap.get(m.characterId):null;const aid=m.authorId||(c&&c.authorId)||'';const auName=getAuthorDisplayName(aid,m.authorName||(c&&c.authorName)||'');const unk=!aid&&isUnknownAu(auName);const title=formatMinTitle((c&&c.name)||m.charName,getMomentDisplayTitle(m),true);return{unk,auName,text:unk?title:`${auName} — ${title}`};}).sort((a,b)=>(a.unk!==b.unk?(a.unk?1:-1):a.text.localeCompare(b.text,'zh-CN')));sections.push(`<h3 style="color:#B85265;border-bottom:1px solid #F0D2D8;padding-bottom:3px;margin:18px 0 6px;font-size:11.5pt;">已失效（已删除 · ${delRows.length}）</h3><ul style="margin:0 0 6px 18px;padding:0;font-size:10.5pt;color:#766E6B;">${delRows.map((r)=>`<li style="margin:2px 0;">${escHtml(r.text)}</li>`).join('')}</ul>`);}
const totalLines=groups.reduce((s,g)=>s+g.lines.length,0);const docHtml=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Rubii 极简角色清单（全部）</title></head><body style="font-family:'Microsoft YaHei',sans-serif;color:#3E3431;line-height:1.55;"><h2 style="margin:0 0 4px;">Rubii 极简角色清单 · 按全部（${today}）</h2><p style="color:#766E6B;font-size:9.5pt;margin:0 0 12px;">共 ${groups.length} 位作者分组 · ${totalLines} 条有效记录${deletedM.length?` · ${deletedM.length} 条已失效`:''}</p>${sections.join('')||'<p style="color:#999;">暂无记录</p>'}</body></html>`;if(onProgress)onProgress(95,'正在打包下载...');downloadBlobFile(`Rubii极简清单_全部_${today}.doc`,new Blob(['\uFEFF',docHtml],{type:'application/msword;charset=utf-8'}));if(onProgress)onProgress(100,'导出完成');showToast(`已导出极简清单（全部 · ${totalLines} 条）`,'ok');return true;}
if(kind==='doc-min-col'){const uid=await ensureCurrentUserId();if(!state.collections.length&&uid){if(onProgress)onProgress(15,'正在读取官方收藏夹列表...');await refreshCollectionsList(true);}
if(!state.collections.length){showToast('当前账号暂无官方收藏夹，可先去「收藏夹整理」同步','warn');return false;}
const needCols=state.collections.filter((c)=>!state.collectionDetailMap.has(c._id));for(let i=0;i<needCols.length;i++){const col=needCols[i];if(onProgress)onProgress(20+Math.round(((i+1)/Math.max(1,needCols.length))*50),`正在读取收藏夹 (${i+1}/${needCols.length})：${col.title}...`);try{const data=await apiGetCollectionDetail(col._id);const rawItems=Array.isArray(data&&data.items)?data.items:[];const items=rawItems.map((it)=>{const targetType=String(it.target_type||'moment');const targetId=String(it.target_id||(it.card&&it.card.moment_id)||it._id||'');const moment=targetType==='moment'?normalizeRawMoment(it,{ignoreRawLiked:true}):null;if(moment)upsertMoment(moment);return{targetType,targetId,moment,card:it.card||null};});state.collectionDetailMap.set(col._id,{info:data,items});setCollectionMembership(col._id,items);}catch(_){}
await sleep(70);}
if(onProgress)onProgress(78,'正在按收藏夹排版极简清单...');const sections=[];const deletedMap=new Map();let totalActive=0;for(const col of state.collections){const det=state.collectionDetailMap.get(col._id);const items=det&&Array.isArray(det.items)?det.items:[];const resolved=[];const charCntInCol=new Map();for(const it of items){const liveM=state.momentsMap.get(it.targetId)||it.moment||null;const c=liveM&&liveM.characterId?state.charsMap.get(liveM.characterId):null;const charName=(c&&c.name)||(liveM&&liveM.charName)||(it.card&&it.card.name)||'未命名角色';const momentTitle=liveM?getMomentDisplayTitle(liveM):((it.card&&it.card.title)||'');const aid=(liveM&&liveM.authorId)||(c&&c.authorId)||'';const auRaw=(liveM&&liveM.authorName)||(c&&c.authorName)||(it.card&&it.card.author_name)||'';const auDisp=aid?getAuthorDisplayName(aid,auRaw):(auRaw||'未知作者');const unk=!aid&&isUnknownAu(auDisp);const status=liveM?liveM.status:'public';const ck=(liveM&&liveM.characterId)||`cname:${charName}`;if(status==='deleted'){deletedMap.set(it.targetId,{unk,auName:unk?'未知作者':auDisp,charName,momentTitle});continue;}
charCntInCol.set(ck,(charCntInCol.get(ck)||0)+1);resolved.push({ck,unk,auName:unk?'未知作者':auDisp,charName,momentTitle,hidden:status==='hidden'});}
resolved.sort((a,b)=>{if(a.unk!==b.unk)return a.unk?1:-1;const ac=a.auName.localeCompare(b.auName,'zh-CN');if(ac!==0)return ac;return a.charName.localeCompare(b.charName,'zh-CN')||a.momentTitle.localeCompare(b.momentTitle,'zh-CN');});const rowsHtml=resolved.map((r)=>{const isSingle=(charCntInCol.get(r.ck)||0)<=1;const label=formatMinTitle(r.charName,r.momentTitle,isSingle);const prefix=r.unk?'':`<b>${escHtml(r.auName)}</b> — `;const unkTail=r.unk?' <span style="color:#9C9694;font-size:9pt;">(未知作者)</span>':'';const hidTail=r.hidden?' <span style="color:#6B72A8;font-size:9.5pt;">[已隐藏]</span>':'';return`<li style="margin:2px 0;">${prefix}${escHtml(label)}${unkTail}${hidTail}</li>`;}).join('');totalActive+=resolved.length;sections.push(`<h3 style="color:#3E3431;border-bottom:1px solid #E2EAF4;padding-bottom:3px;margin:14px 0 6px;font-size:11.5pt;">${escHtml(col.title)} <span style="font-size:9pt;color:#8E8784;font-weight:normal;">(${resolved.length})</span></h3>${rowsHtml?`<ul style="margin:0 0 6px 18px;padding:0;font-size:10.5pt;">${rowsHtml}</ul>`:'<p style="color:#9C9694;font-size:9.5pt;margin:2px 0 6px 14px;">（空收藏夹）</p>'}`);}
for(const m of state.momentsMap.values()){if(m.status!=='deleted'||deletedMap.has(m.id))continue;const c=m.characterId?state.charsMap.get(m.characterId):null;if(!(m.isLiked||m.hasChat||state.collectedMomentIds.has(m.id)||(c&&c.isFollowed)))continue;const aid=m.authorId||(c&&c.authorId)||'';const auDisp=aid?getAuthorDisplayName(aid,m.authorName||(c&&c.authorName)||''):(m.authorName||(c&&c.authorName)||'未知作者');const unk=!aid&&isUnknownAu(auDisp);deletedMap.set(m.id,{unk,auName:unk?'未知作者':auDisp,charName:(c&&c.name)||m.charName||'未命名角色',momentTitle:getMomentDisplayTitle(m)});}
if(deletedMap.size){const delRows=[...deletedMap.values()].map((r)=>{const title=formatMinTitle(r.charName,r.momentTitle,true);return{unk:r.unk,text:r.unk?title:`${r.auName} — ${title}`};}).sort((a,b)=>(a.unk!==b.unk?(a.unk?1:-1):a.text.localeCompare(b.text,'zh-CN')));sections.push(`<h3 style="color:#B85265;border-bottom:1px solid #F0D2D8;padding-bottom:3px;margin:18px 0 6px;font-size:11.5pt;">已失效（已删除 · ${delRows.length}）</h3><ul style="margin:0 0 6px 18px;padding:0;font-size:10.5pt;color:#766E6B;">${delRows.map((r)=>`<li style="margin:2px 0;">${escHtml(r.text)}</li>`).join('')}</ul>`);}
const docHtml=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Rubii 极简角色清单（按收藏夹）</title></head><body style="font-family:'Microsoft YaHei',sans-serif;color:#3E3431;line-height:1.55;"><h2 style="margin:0 0 4px;">Rubii 极简角色清单 · 按收藏夹（${today}）</h2><p style="color:#766E6B;font-size:9.5pt;margin:0 0 12px;">共 ${state.collections.length} 个收藏夹 · ${totalActive} 条有效记录${deletedMap.size?` · ${deletedMap.size} 条已失效`:''}</p>${sections.join('')}</body></html>`;if(onProgress)onProgress(95,'正在打包下载...');downloadBlobFile(`Rubii极简清单_按收藏夹_${today}.doc`,new Blob(['\uFEFF',docHtml],{type:'application/msword;charset=utf-8'}));if(onProgress)onProgress(100,'导出完成');showToast(`已导出极简清单（按收藏夹 · ${state.collections.length} 夹）`,'ok');return true;}
return false;}finally{state.exportBusy=false;syncBackgroundUI();}}
function compareSemver(a,b){const pa=String(a||'').replace(/^v\.?/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const pb=String(b||'').replace(/^v\.?/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const len=Math.max(pa.length,pb.length);for(let i=0;i<len;i++){const na=pa[i]||0;const nb=pb[i]||0;if(na!==nb)return na>nb?1:-1;}
return 0;}
function fetchRemoteText(url){return new Promise((resolve,reject)=>{const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')?GM.xmlHttpRequest:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(gmXhr){try{gmXhr({method:'GET',url,nocache:true,timeout:12000,headers:{Accept:'text/plain, */*','Cache-Control':'no-cache'},onload:(res)=>(res.status>=200&&res.status<300)?resolve(String(res.responseText||'')):reject(new Error(`HTTP ${res.status}`)),onerror:()=>reject(new Error('网络不可达')),ontimeout:()=>reject(new Error('连接超时')),});return;}catch(_){}}
rawFetch(url,{method:'GET',cache:'no-store',credentials:'omit'}).then((res)=>{if(!res.ok)throw new Error(`HTTP ${res.status}`);return res.text();}).then(resolve).catch(reject);});}
async function checkForScriptUpdate(manual=false){if(state.updateChecking)return false;if(!manual){try{const cached=JSON.parse(W.localStorage.getItem(UPDATE_CHECK_KEY)||'null');if(cached&&cached.checkedAt&&Date.now()-Number(cached.checkedAt)<UPDATE_CHECK_INTERVAL_MS){state.latestVersion=String(cached.latestVersion||'');state.updateInstallUrl=`${CLOUD_UPDATE_URL}?t=${cached.checkedAt}`;state.updateAvailable=compareSemver(state.latestVersion,RAW_VERSION)>0;if(uiReady)renderUpdateBanner();return state.updateAvailable;}}catch(_){}}
state.updateChecking=true;if(manual)showToast('正在检查云端更新...','ok');if(uiReady)renderAll();try{const now=Date.now();const url=`${CLOUD_UPDATE_URL}?t=${now}`;const txt=await fetchRemoteText(url);const m=txt.slice(0,3000).match(/^\/\/\s*@version\s+([^\s]+)\s*$/mi);const latest=m?m[1].trim():'';if(!latest)throw new Error('未检测到云端版本号');state.latestVersion=latest;state.updateInstallUrl=url;state.updateAvailable=compareSemver(latest,RAW_VERSION)>0;try{W.localStorage.setItem(UPDATE_CHECK_KEY,JSON.stringify({checkedAt:now,latestVersion:latest}));}catch(_){}
if(state.updateAvailable)showToast(`发现新版本 v${latest.replace(/^v\.?/i,'')}，可点顶部更新`,'ok');else if(manual)showToast(`当前已是最新版本 ${DISPLAY_VERSION}`,'ok');return state.updateAvailable;}catch(err){if(manual)showToast(`检查更新暂未连接：${err&&err.message?err.message:err}`,'warn');return false;}finally{state.updateChecking=false;if(uiReady)renderAll();}}
const STYLE_CSS=`:host{--bg-glass:linear-gradient(180deg,rgba(217,229,241,0.86) 0%,rgba(235,241,248,0.84) 36%,rgba(249,246,242,0.90) 100%);--bg-card:rgba(255,255,255,0.88);--bg-card-hover:rgba(255,255,255,0.98);--border:rgba(203,216,232,0.55);--border-strong:rgba(146,178,214,0.78);--salt-blue:#84A9D6;--salt-blue-deep:#6E94C4;--salt-grad:linear-gradient(135deg,#95B7DF 0%,#7EA5D5 100%);--salt-soft-grad:linear-gradient(135deg,#A4C2E5 0%,#8BB0DC 100%);--caramel-grad:linear-gradient(135deg,#E7BA82 0%,#D9A366 100%);--rose-grad:linear-gradient(135deg,#E5929F 0%,#D47888 100%);--oreo-title:#3E3431;--oreo-main:#4C4340;--oreo-sub:#766E6B;--oreo-muted:#9C9694;--shadow-panel:0 22px 54px rgba(88,110,138,0.20),0 4px 16px rgba(62,52,49,0.06);--shadow-card:0 4px 14px rgba(112,134,160,0.07),0 1px 2px rgba(62,52,49,0.03);--shadow-pill:0 3px 10px rgba(126,165,213,0.30);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:var(--oreo-main);color-scheme:light}*{box-sizing:border-box}button,input,select,textarea{font-family:inherit}.rbh-svg{width:13px;height:13px;flex:0 0 13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:inline-block;vertical-align:middle}@keyframes rbh-sc-spin-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes rbh-sc-spin-ccw{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}@keyframes rbh-sc-core-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}@keyframes rbh-sc-twinkle{0%,100%{opacity:0.42;transform:scale(0.84)}50%{opacity:1;transform:scale(1.16)}}@keyframes rbh-star-breathe{0%,100%{filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.92)) drop-shadow(0 0 4.5px rgba(126,174,234,0.44))}50%{filter:drop-shadow(0 0 4.5px rgba(255,255,255,1)) drop-shadow(0 0 8px rgba(126,174,234,0.74))}}@keyframes rbh-prog-star-bloom{0%{transform:translateY(-50%) scale(1) rotate(0deg)}45%{transform:translateY(-50%) scale(1.38) rotate(45deg)}100%{transform:translateY(-50%) scale(1) rotate(90deg)}}@keyframes rbh-toast-sheen{0%{transform:translateX(-140%) skewX(-20deg);opacity:0}35%{opacity:0.55}100%{transform:translateX(260%) skewX(-20deg);opacity:0}}@keyframes rbh-toast-ring-drain{from{stroke-dashoffset:0}to{stroke-dashoffset:31.42}}@keyframes rbh-diamond-side{0%,100%{transform:rotate(45deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}38%{transform:rotate(225deg) scale(1.22);background:#8CB6E3;border-color:#ffffff}72%{transform:rotate(225deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}}@keyframes rbh-diamond-mid{0%,100%{transform:rotate(45deg) scale(1);background:#7CA5D6;border-color:#ffffff}38%{transform:rotate(225deg) scale(1.24);background:#5389CB;border-color:#ffffff}72%{transform:rotate(225deg) scale(1);background:#7CA5D6;border-color:#ffffff}}@keyframes rbh-pop-right{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(12px,-8px) scale(1.16) rotate(45deg)}72%{opacity:0.92;transform:translate(20px,-22px) scale(0.95) rotate(110deg)}100%{opacity:0;transform:translate(25px,-32px) scale(0.45) rotate(150deg)}}@keyframes rbh-pop-left{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(-12px,-8px) scale(1.16) rotate(-45deg)}72%{opacity:0.92;transform:translate(-20px,-22px) scale(0.95) rotate(-110deg)}100%{opacity:0;transform:translate(-25px,-32px) scale(0.45) rotate(-150deg)}}@keyframes rbh-pop-up{0%{opacity:0;transform:translate(0,2px) scale(0.35) rotate(0deg)}24%{opacity:1;transform:translate(0,-14px) scale(1.18) rotate(45deg)}72%{opacity:0.92;transform:translate(2px,-28px) scale(0.95) rotate(110deg)}100%{opacity:0;transform:translate(4px,-38px) scale(0.45) rotate(150deg)}}.rbh-star-emblem{width:24px;height:24px;flex:0 0 24px;color:#6B97CC;overflow:visible;animation:rbh-star-breathe 3.6s ease-in-out infinite}.rbh-star-emblem .rbh-sc-outer{transform-origin:14px 14px;animation:rbh-sc-spin-cw 20s linear infinite}.rbh-star-emblem .rbh-sc-inner{transform-origin:14px 14px;animation:rbh-sc-spin-ccw 15s linear infinite}.rbh-star-emblem .rbh-sc-core{transform-origin:14px 14px;animation:rbh-sc-core-pulse 3.4s ease-in-out infinite}.rbh-star-emblem .rbh-sc-spark1{transform-origin:22.8px 6px;animation:rbh-sc-twinkle 3.0s ease-in-out infinite}.rbh-star-emblem .rbh-sc-spark2{transform-origin:5.2px 21.8px;animation:rbh-sc-twinkle 3.0s ease-in-out 1.5s infinite}#rbh-fab{position:fixed;z-index:2147483645;overflow:visible;display:flex;align-items:center;justify-content:center;background:linear-gradient(155deg,rgba(224,234,245,0.90),rgba(249,246,242,0.88));backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);border:1.5px solid rgba(255,255,255,0.92);color:var(--oreo-title);box-shadow:0 8px 24px rgba(96,122,152,0.22),inset 0 1px 0 rgba(255,255,255,0.95);cursor:pointer;user-select:none;touch-action:none;opacity:0.90;transition:width .2s ease,height .2s ease,border-radius .2s ease,opacity .2s ease,background .2s ease}#rbh-fab:hover{opacity:1;background:rgba(252,251,249,0.96);box-shadow:0 10px 28px rgba(96,122,152,0.30)}#rbh-fab.is-ball{width:46px;height:46px;border-radius:50%}#rbh-fab.is-bar{width:34px;height:92px}#rbh-fab .rbh-fab-icon{display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}#rbh-fab.is-left-bar .rbh-fab-icon{transform:translateX(7px)}#rbh-fab.is-right-bar .rbh-fab-icon{transform:translateX(-7px)}#rbh-fab.is-ball.is-bg-running .rbh-star-emblem .rbh-sc-outer{animation-duration:7.5s}#rbh-fab.is-ball.is-bg-running .rbh-star-emblem .rbh-sc-inner{animation-duration:5.5s}#rbh-fab.is-ball.is-bg-running .rbh-star-emblem .rbh-sc-core{animation:rbh-sc-spin-cw 2.8s linear infinite}.rbh-fab-thread{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6.5px;padding:5px 0}.rbh-fab-thread::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:1px;transform:translateX(-50%);background:linear-gradient(180deg,transparent 0%,rgba(126,165,213,0.56) 50%,transparent 100%)}.rbh-fab-diamond{position:relative;z-index:1;width:4.5px;height:4.5px;transform:rotate(45deg);border:1px solid #6E97C9;background:rgba(255,255,255,0.94)}.rbh-fab-diamond.is-mid{width:6px;height:6px;background:#7CA5D6;border-color:#ffffff}#rbh-fab.is-bg-running .rbh-fab-diamond.is-top{animation:rbh-diamond-side 1.95s ease-in-out 0s infinite}#rbh-fab.is-bg-running .rbh-fab-diamond.is-mid{animation:rbh-diamond-mid 1.95s ease-in-out 0.34s infinite}#rbh-fab.is-bg-running .rbh-fab-diamond.is-bot{animation:rbh-diamond-side 1.95s ease-in-out 0.68s infinite}.rbh-fab-burst{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:3}.rbh-fab-pop-star{position:absolute;top:50%;left:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;display:inline-flex;align-items:center;justify-content:center;color:#6B9AD2;opacity:0;filter:drop-shadow(0 0 3px rgba(255,255,255,1)) drop-shadow(0 0 6px rgba(132,184,246,0.72))}.rbh-fab-pop-star .rbh-svg{width:100%;height:100%;flex:0 0 100%}.rbh-fab-pop-star.is-sub1{width:9px;height:9px;margin:-13px 0 0 -3px;animation-delay:0.14s !important;animation-duration:1.45s !important}.rbh-fab-pop-star.is-sub2{width:8px;height:8px;margin:3px 0 0 -5px;animation-delay:0.28s !important;animation-duration:1.38s !important}#rbh-fab.is-left-bar .rbh-fab-pop-star{left:78%;animation:rbh-pop-right 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#rbh-fab.is-right-bar .rbh-fab-pop-star{left:22%;animation:rbh-pop-left 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#rbh-fab.is-ball .rbh-fab-pop-star{top:26%;animation:rbh-pop-up 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#rbh-panel{position:fixed;right:18px;top:7vh;z-index:2147483646;width:min(464px,calc(100vw - 20px));height:min(650px,84vh);min-width:280px;min-height:280px;container-type:inline-size;container-name:rbhpanel;display:flex;flex-direction:column;overflow:hidden;border-radius:24px;background:var(--bg-glass);backdrop-filter:blur(28px) saturate(165%);-webkit-backdrop-filter:blur(28px) saturate(165%);border:1.5px solid rgba(255,255,255,0.88);box-shadow:var(--shadow-panel),inset 0 1px 0 rgba(255,255,255,0.95);color:var(--oreo-main);opacity:1;transform:translateY(0) scale(1);transition:opacity 0.58s cubic-bezier(0.16,1,0.3,1),transform 0.58s cubic-bezier(0.16,1,0.3,1)}#rbh-panel.is-closing{opacity:0;transform:translateY(10px) scale(0.97);pointer-events:none;transition:opacity 0.42s cubic-bezier(0.4,0,0.2,1),transform 0.42s cubic-bezier(0.4,0,0.2,1)}#rbh-panel[hidden]{display:none !important}.rbh-header{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 13px 9px;background:linear-gradient(180deg,rgba(255,255,255,0.46) 0%,rgba(255,255,255,0.10) 100%);border-bottom:1px solid rgba(255,255,255,0.60);cursor:move;user-select:none;touch-action:none;flex-shrink:0}.rbh-title-box{display:flex;align-items:center;gap:7px;min-width:0;flex:1}.rbh-title-star{display:inline-flex;width:18px;height:18px;flex:0 0 18px}.rbh-title-star .rbh-star-emblem{width:18px;height:18px;flex:0 0 18px}.rbh-back-btn{flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:2px;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.86);color:var(--oreo-title);border-radius:999px;padding:4px 10px 4px 7px;font-size:11.5px;font-weight:700;line-height:1.2;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.08);transition:all .15s}.rbh-back-btn:hover{background:#ffffff;color:#5C83B3}.rbh-title{font-size:14px;font-weight:800;color:var(--oreo-title);letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.rbh-ver-btn{font-size:9.5px;font-weight:700;color:#5C83B3;background:rgba(255,255,255,0.88);border:1px solid rgba(204,220,238,0.8);padding:2px 7px;border-radius:999px;cursor:pointer;white-space:nowrap;flex:0 0 auto;line-height:1.2;transition:all .15s}.rbh-ver-btn:hover{background:var(--salt-blue);color:#ffffff;border-color:transparent}.rbh-ver-btn.has-new{background:var(--caramel-grad);color:#ffffff;border-color:transparent}.rbh-head-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}.rbh-icon-btn{white-space:nowrap;flex:0 0 auto;height:23px;display:inline-flex;align-items:center;justify-content:center;gap:3px;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.82);color:var(--oreo-main);border-radius:999px;padding:0 9px;font-size:11px;font-weight:650;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07);transition:all .15s ease}.rbh-icon-btn[hidden]{display:none !important}.rbh-icon-btn:hover{background:#ffffff;color:#5B82B2}.rbh-icon-btn.sq{width:23px;padding:0;border-radius:50%}.rbh-icon-btn.sq .rbh-svg,.rbh-close .rbh-svg{width:12px;height:12px;flex:0 0 12px}.rbh-close{width:23px;height:23px;padding:0;flex:0 0 23px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.84);color:#D24D61;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07);transition:all .15s}.rbh-close:hover{background:#FDECEF;color:#B83549;border-color:#F4C4CC}.rbh-status-wrap{padding:6px 14px;max-height:130px;opacity:1;filter:blur(0);overflow:hidden;background:rgba(255,255,255,0.34);border-bottom:1px solid rgba(255,255,255,0.55);flex-shrink:0;transition:opacity 0.72s cubic-bezier(0.4,0,0.2,1),max-height 0.58s cubic-bezier(0.4,0,0.2,1),padding 0.52s ease,filter 0.62s ease,border-color 0.5s ease}.rbh-status-wrap.is-hidden{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-bottom-color:transparent;filter:blur(2.5px);pointer-events:none}.rbh-status-line{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:650;line-height:1.42;color:var(--oreo-sub)}.rbh-status-line.ok{color:#3B679B}.rbh-status-line.warn{color:#A6732C}.rbh-status-line.err{color:#B85265}.rbh-status-text{flex:1 1 auto;min-width:0;word-break:break-word}.rbh-status-astro{position:relative;width:20px;height:20px;flex:0 0 20px;display:inline-flex;align-items:center;justify-content:center;color:#5E8EC7;filter:drop-shadow(0 0 2.5px rgba(132,174,226,0.34))}.rbh-status-astro[hidden]{display:none !important}.rbh-status-astro svg{width:20px;height:20px;display:block;overflow:visible}.rbh-status-astro-outer{transform-origin:14px 14px;animation:rbh-sc-spin-cw 14s linear infinite}.rbh-status-wrap.is-paused .rbh-status-astro-outer{animation-play-state:paused}.rbh-status-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:currentColor}.rbh-status-line.warn .rbh-status-astro{color:#C98836}.rbh-status-line.err .rbh-status-astro{color:#C95B6E}.rbh-progress-track{position:relative;margin:7px 6px 4px 2px;height:3px;border-radius:999px;background:rgba(154,182,214,0.26);overflow:visible}.rbh-progress-track[hidden]{display:none !important}.rbh-progress-fill{position:relative;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,rgba(168,200,236,0.72) 0%,#8CB5E2 58%,#6B9BD2 100%);box-shadow:0 0 5px rgba(132,176,230,0.36);transition:width .22s ease}.rbh-progress-star{position:absolute;right:-6px;top:50%;width:13px;height:13px;transform:translateY(-50%) scale(0.85);display:inline-flex;align-items:center;justify-content:center;color:#6796CE;opacity:0;pointer-events:none;filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.96)) drop-shadow(0 0 4.5px rgba(126,174,236,0.55));transition:opacity .22s ease,transform .22s ease}.rbh-progress-star .rbh-svg{width:13px;height:13px;flex:0 0 13px}.rbh-progress-track.has-pct .rbh-progress-star{opacity:1;transform:translateY(-50%) scale(1)}.rbh-progress-track.is-running .rbh-progress-star .rbh-svg{animation:rbh-sc-spin-cw 3.8s linear infinite}.rbh-progress-track.is-done .rbh-progress-star{animation:rbh-prog-star-bloom 0.9s ease-out 1}.rbh-bg-hint{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:5px;max-height:44px;opacity:1;filter:blur(0);transform:translateY(0);overflow:hidden;font-size:9.5px;font-weight:600;color:#6B85A3;line-height:1.38;transition:opacity 0.64s cubic-bezier(0.4,0,0.2,1),max-height 0.52s cubic-bezier(0.4,0,0.2,1),margin-top 0.48s ease,filter 0.54s ease,transform 0.54s ease}.rbh-bg-hint.is-hidden{opacity:0;max-height:0;margin-top:0;filter:blur(2.5px);transform:translateY(-3px);pointer-events:none}.rbh-bg-hint-astro{position:relative;width:22px;height:22px;flex:0 0 22px;display:inline-flex;align-items:center;justify-content:center;color:#5E8EC7}.rbh-bg-hint-astro svg{width:22px;height:22px;display:block;overflow:visible}.rbh-bg-hint.is-paused .rbh-status-astro-outer{animation-play-state:paused}.rbh-bg-hint-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:currentColor}.rbh-update-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:linear-gradient(135deg,rgba(253,244,226,0.92),rgba(232,241,251,0.94));border-bottom:1px solid rgba(255,255,255,0.75);font-size:11px;font-weight:700;color:var(--oreo-title);flex-shrink:0}.rbh-update-banner[hidden]{display:none !important}.rbh-controls{padding:8px 11px;display:flex;flex-direction:column;gap:6px;background:rgba(255,255,255,0.24);border-bottom:1px solid rgba(255,255,255,0.52);flex-shrink:0}.rbh-controls:empty{display:none}.rbh-list{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;padding:9px 11px 18px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}.rbh-list>*{flex-shrink:0}.rbh-list.is-home{padding:0}.rbh-list::-webkit-scrollbar{width:5px}.rbh-list::-webkit-scrollbar-thumb{background:rgba(132,169,214,0.42);border-radius:99px}.rbh-btn-row,.rbh-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.rbh-row.nowrap{flex-wrap:nowrap}.rbh-row.between{justify-content:space-between}.rbh-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:31px;padding:0 12px;border-radius:999px;border:1px solid rgba(203,216,232,0.72);background:rgba(255,255,255,0.90);color:var(--oreo-title);font-size:11.5px;font-weight:750;line-height:1;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(96,118,145,0.08);transition:all .16s ease}.rbh-btn.flex1{flex:1 1 auto}.rbh-btn:hover:not(:disabled){background:#ffffff;color:#557CAB;border-color:rgba(164,192,224,0.9);transform:translateY(-0.5px)}.rbh-btn:disabled{opacity:0.55;cursor:not-allowed}.rbh-btn.primary{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.rbh-btn.primary:hover:not(:disabled){background:var(--salt-grad);border-color:transparent;color:#ffffff;filter:brightness(1.05)}.rbh-btn.sky{background:var(--salt-soft-grad);border-color:transparent;color:#ffffff;box-shadow:0 3px 10px rgba(138,174,218,0.28)}.rbh-btn.sky:hover:not(:disabled){background:var(--salt-soft-grad);border-color:transparent;color:#ffffff;filter:brightness(1.05)}.rbh-btn.warm{background:var(--caramel-grad);border-color:transparent;color:#ffffff}.rbh-btn.warm:hover:not(:disabled){background:var(--caramel-grad);border-color:transparent;color:#ffffff;filter:brightness(1.05)}.rbh-btn.danger{background:var(--rose-grad);border-color:transparent;color:#ffffff}.rbh-btn.danger:hover:not(:disabled){background:var(--rose-grad);border-color:transparent;color:#ffffff;filter:brightness(1.05)}.rbh-btn.sm{height:27px;padding:0 10px;font-size:10.5px}.rbh-tip-text{font-size:10px;color:var(--oreo-sub);line-height:1.48;background:rgba(255,255,255,0.68);padding:6px 10px;border-radius:11px;border:1px solid rgba(255,255,255,0.92)}.rbh-input,.rbh-select{flex:1 1 auto;min-width:0;height:30px;padding:0 12px;border-radius:999px;border:1px solid rgba(196,214,236,0.85);background:rgba(255,255,255,0.92);color:var(--oreo-title);font-size:11.5px;outline:none;transition:border-color .15s,background .15s}.rbh-input:focus,.rbh-select:focus{border-color:var(--salt-blue);background:#ffffff}.rbh-textarea{width:100%;min-height:48px;max-height:96px;padding:7px 11px;resize:vertical;border-radius:14px;border:1px solid rgba(196,214,236,0.85);background:rgba(255,255,255,0.92);color:var(--oreo-title);font-size:11.5px;line-height:1.45;outline:none}.rbh-textarea:focus{border-color:var(--salt-blue);background:#ffffff}.rbh-tabs{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.rbh-tab{padding:4px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.78);color:var(--oreo-sub);font-size:11px;font-weight:700;cursor:pointer;transition:all .15s;box-shadow:0 2px 6px rgba(96,118,145,0.06)}.rbh-tab:hover{background:#ffffff;color:#557CAB}.rbh-tab.active{background:var(--salt-grad);color:#ffffff;border-color:transparent;box-shadow:var(--shadow-pill)}.rbh-cat-wrap{display:flex;flex-direction:column;gap:5px}.rbh-cat-row-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.rbh-cat-row-bot{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,0.82fr);gap:5px}.rbh-cat-chip.is-sayhi{background:linear-gradient(135deg,#FDF4E4 0%,#FBF0D9 100%);border-color:rgba(232,194,140,0.85)}.rbh-cat-chip.is-sayhi .rbh-cat-num,.rbh-cat-chip.is-sayhi .rbh-cat-lbl{color:#A6732C}.rbh-cat-chip.is-sayhi:hover{background:linear-gradient(135deg,#FFF8EC 0%,#FDF1D8 100%)}.rbh-cat-chip.is-sayhi.active{background:var(--caramel-grad);border-color:transparent;box-shadow:0 3px 10px rgba(217,163,102,0.34)}.rbh-cat-chip.is-sayhi.active .rbh-cat-num,.rbh-cat-chip.is-sayhi.active .rbh-cat-lbl{color:#ffffff}.rbh-cat-grid-6{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rbh-cat-chip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 4px;border-radius:13px;background:rgba(255,255,255,0.84);border:1px solid rgba(255,255,255,0.95);box-shadow:0 2px 8px rgba(102,124,152,0.06);cursor:pointer;transition:all .16s ease}.rbh-cat-chip:hover{background:#ffffff;transform:translateY(-1px)}.rbh-cat-chip.active{background:var(--salt-grad);border-color:transparent;box-shadow:var(--shadow-pill)}.rbh-cat-num{font-size:13px;font-weight:850;color:var(--oreo-title);line-height:1.15}.rbh-cat-lbl{font-size:9.5px;font-weight:650;color:var(--oreo-sub);line-height:1.2;white-space:nowrap}.rbh-cat-chip.active .rbh-cat-num,.rbh-cat-chip.active .rbh-cat-lbl{color:#ffffff}.rbh-pill{display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:999px;font-size:9px;font-weight:650;line-height:1.4;white-space:nowrap}.rbh-pill.public{background:#EAF5EE;color:#488261}.rbh-pill.hidden{background:#EFEFF9;color:#6B72A8}.rbh-pill.deleted{background:#FDECEF;color:#B85265}.rbh-pill.unknown{background:#F2F3F5;color:#7C7876}.rbh-pill.unchatted{background:#F6F1EA;color:#8C7B6A}.rbh-pill.main-m{background:#FDF3E1;color:#A6732C}.rbh-pill.new-pub{background:#FDECEF;color:#C9465D;font-weight:800}.rbh-pill.ice{background:#EDF3FA;color:#557CAB}.rbh-pill.active-chat{background:var(--salt-grad);color:#ffffff;font-weight:800;box-shadow:0 2px 6px rgba(126,165,213,0.32)}.rbh-card.is-active-chat{background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.96));border-color:#95B7DF;box-shadow:0 5px 16px rgba(126,165,213,0.18)}.rbh-pill.uid{background:#EDF3FA;color:#557CAB;border:0;cursor:pointer}.rbh-pill.uid:hover{background:var(--salt-blue);color:#ffffff}.rbh-card-footer{margin-top:2px;padding-top:6px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;align-items:center;gap:5px;flex-wrap:wrap}.rbh-jump-link{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;line-height:1.25;background:#EDF3FA;border:1px solid rgba(196,214,236,0.75);color:#557CAB;font-size:10px;font-weight:700;text-decoration:none;cursor:pointer;transition:all .14s;white-space:nowrap}.rbh-jump-link .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rbh-jump-link:hover:not(:disabled){background:var(--salt-blue);color:#ffffff;border-color:transparent}.rbh-jump-link:disabled{opacity:0.5;cursor:not-allowed}.rbh-jump-link.secondary{background:#FAF8F6;color:var(--oreo-sub);border-color:rgba(220,216,212,0.85)}.rbh-jump-link.secondary:hover:not(:disabled){background:#EDF3FA;color:#557CAB;border-color:rgba(182,204,230,0.8)}.rbh-jump-link.danger-soft{background:#FDF2F4;color:#B85265;border-color:rgba(235,190,198,0.85)}.rbh-jump-link.danger-soft:hover:not(:disabled){background:#D47888;color:#ffffff;border-color:transparent}.rbh-home-wrap{flex:1 0 auto;min-height:100%;padding:10px 11px 14px;display:flex;flex-direction:column;gap:8px}.rbh-home-main{display:flex;flex-direction:column;gap:8px}.rbh-home-top-row{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(106px,1fr);gap:7px;align-items:stretch}.rbh-home-summary{padding:6px 8px 8px;border-radius:16px;background:rgba(255,255,255,0.84);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:4px}.rbh-sum-badge{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;background:#EAF2FA;border:1px solid rgba(190,212,236,0.78);color:#547CAB;font-size:9px;font-weight:800}.rbh-sum-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;text-align:center}.rbh-sum-num{font-size:14.5px;font-weight:800;color:var(--oreo-title);line-height:1.15}.rbh-sum-lbl{font-size:9px;color:var(--oreo-muted);margin-top:2px;white-space:nowrap}.rbh-home-acc-card{border-radius:16px;padding:7px 10px;background:linear-gradient(145deg,rgba(232,241,251,0.95),rgba(255,255,255,0.92));border:1px solid rgba(176,202,232,0.85);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:3px;text-align:left;cursor:pointer;transition:all .18s ease;min-width:0}.rbh-home-acc-card:hover{background:linear-gradient(145deg,rgba(222,235,250,0.98),#ffffff);transform:translateY(-1.5px)}.rbh-home-acc-top{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12.5px;font-weight:800;color:#4A71A3}.rbh-home-acc-sub{font-size:10px;color:var(--oreo-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rbh-home-mid-row{display:grid;grid-template-columns:74px minmax(0,1fr);gap:7px;align-items:stretch}.rbh-home-sayhi-sq{border-radius:16px;padding:7px 5px;background:linear-gradient(155deg,rgba(232,241,251,0.96),rgba(255,255,255,0.94));border:1px solid rgba(176,202,232,0.88);box-shadow:var(--shadow-card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;transition:all .18s ease;text-align:center;min-width:0}.rbh-home-sayhi-sq:hover:not(:disabled){background:linear-gradient(155deg,rgba(220,234,250,0.98),#ffffff);transform:translateY(-1.5px);box-shadow:0 8px 20px rgba(105,130,160,0.16)}.rbh-home-sayhi-ico{width:26px;height:26px;flex:0 0 26px;border-radius:9px;background:rgba(255,255,255,0.92);border:1px solid rgba(192,214,238,0.85);color:#557CAB;display:flex;align-items:center;justify-content:center}.rbh-home-sayhi-title{font-size:11px;font-weight:800;color:#446B9C;line-height:1.2;white-space:nowrap}.rbh-home-sayhi-sub{font-size:8.5px;color:#788FA8;line-height:1.15;white-space:nowrap}.rbh-mini-switch{position:relative;width:32px;height:18px;border-radius:999px;flex:0 0 32px;background:rgba(196,208,222,0.72);border:1px solid rgba(255,255,255,0.88);cursor:pointer;transition:background .2s ease;padding:0}.rbh-mini-switch::after{content:'';position:absolute;top:1.5px;left:2px;width:13px;height:13px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(62,52,49,0.22);transition:transform .2s ease}.rbh-mini-switch.is-on{background:var(--salt-grad);border-color:transparent}.rbh-mini-switch.is-on::after{transform:translateX(14px)}.rbh-roles-hero-card{width:100%;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:10px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease;min-width:0}.rbh-roles-hero-card:hover{background:var(--bg-card-hover);transform:translateY(-1.5px)}.rbh-roles-hero-top{display:flex;align-items:center;gap:7px;min-width:0;width:100%}.rbh-roles-hero-ico,.rbh-tile-icon{width:28px;height:28px;border-radius:10px;flex:0 0 28px;background:linear-gradient(145deg,#E8F0F9,#F5F8FC);border:1px solid rgba(214,227,242,0.75);color:#6B93C4;display:flex;align-items:center;justify-content:center}.rbh-roles-hero-title{flex:1;min-width:0;font-size:13px;font-weight:800;color:var(--oreo-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rbh-roles-hero-desc{font-size:10px;color:var(--oreo-muted);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rbh-menu-right{display:flex;align-items:center;gap:5px;flex:0 0 auto}.rbh-menu-badge{font-size:10px;font-weight:700;color:#5F84B2;background:#EDF3FA;border-radius:999px;padding:2px 8px}.rbh-menu-grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}.rbh-menu-tile{width:100%;text-align:left;display:flex;flex-direction:column;gap:4px;padding:9px 10px;border-radius:15px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease;min-width:0}.rbh-menu-tile:hover{background:var(--bg-card-hover);transform:translateY(-1.5px)}.rbh-tile-top{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%}.rbh-tile-title{font-size:12.5px;font-weight:800;color:var(--oreo-title)}.rbh-tile-desc{font-size:10px;color:var(--oreo-muted);line-height:1.38}.rbh-home-tool-row{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:15px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);text-align:left;cursor:pointer;transition:all .18s ease}.rbh-home-tool-row:hover{background:var(--bg-card-hover);transform:translateY(-1.5px)}.rbh-home-footer{margin-top:auto;padding-top:4px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}.rbh-credit-mail{border:0;background:transparent;padding:0 2px;margin:0;color:#4E76A8;font-size:inherit;font-weight:700;cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px}.rbh-credit-mail:hover{color:#365C8E}.rbh-cat-grid-4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.rbh-cat-grid-5-wrap{display:flex;flex-direction:column;gap:5px}.rbh-cat-grid-5-top{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.rbh-cat-grid-5-bot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rbh-pill-bar-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rbh-pill-bar-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.rbh-pill-toggle{height:27px;padding:0 6px;border-radius:999px;border:1px solid rgba(255,255,255,0.94);background:rgba(255,255,255,0.84);color:var(--oreo-sub);font-size:10px;font-weight:750;display:inline-flex;align-items:center;justify-content:center;gap:3px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 6px rgba(96,118,145,0.06);transition:all .15s ease}.rbh-pill-toggle:hover{background:#ffffff;color:#557CAB}.rbh-pill-toggle.active{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.rbh-pill-toggle .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rbh-batch-strip{display:flex;align-items:center;gap:4px;flex-wrap:nowrap;padding:3.5px 4.5px;border-radius:999px;background:rgba(255,255,255,0.68);border:1px solid rgba(203,216,232,0.72)}.rbh-batch-strip .rbh-btn{height:25px;padding:0 7px;font-size:9.5px;box-shadow:none;min-width:0;gap:2.5px}.rbh-batch-strip .rbh-btn .rbh-svg,.rbh-batch-strip .rbh-pill-toggle .rbh-svg{width:10.5px;height:10.5px;flex:0 0 10.5px}.rbh-batch-strip .rbh-pill-toggle{height:25px;padding:0 7px;font-size:9.5px;min-width:0;gap:2.5px}.rbh-line1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rbh-lume-divider{display:flex;align-items:center;justify-content:center;gap:6px;padding:1px 6px;pointer-events:none}.rbh-lume-divider::before{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(132,169,214,0.46))}.rbh-lume-divider::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(132,169,214,0.46),transparent)}.rbh-lume-dot{width:3px;height:3px;border-radius:50%;background:rgba(132,169,214,0.65)}.rbh-lume-moon{width:11px;height:11px;color:#7EA5D5;display:inline-flex;align-items:center;justify-content:center}.rbh-home-update-float-row{display:flex;justify-content:flex-end;align-items:center;gap:6px}.rbh-home-update-pill{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.90);border:1px solid rgba(190,210,234,0.85);box-shadow:0 3px 10px rgba(96,120,148,0.14);color:#4A71A3;font-size:10.5px;font-weight:700;cursor:pointer;transition:all .16s ease}.rbh-home-update-pill:hover:not(:disabled){background:#ffffff;transform:translateY(-1px)}.rbh-home-update-pill.is-update-new{background:linear-gradient(135deg,#FBF0DC,#FFF8EC);border-color:rgba(230,184,118,0.92);color:#A66B22}.rbh-author-credit{text-align:center;font-size:9px;line-height:1.48;color:var(--oreo-muted);padding:6px 10px;border-radius:11px;background:rgba(255,255,255,0.66);border:1px solid rgba(255,255,255,0.88)}.rbh-author-credit b{color:var(--oreo-title)}.rbh-acc-card{padding:11px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:7px}.rbh-acc-card.is-current{background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.95));border-color:#96B7DF;box-shadow:0 4px 16px rgba(126,165,213,0.16)}.rbh-acc-head-row{display:flex;align-items:flex-start;gap:9px;min-width:0}.rbh-av-wrap{position:relative;width:38px;height:38px;flex:0 0 38px;display:inline-flex}.rbh-new-dot{position:absolute;top:-5px;left:-6px;z-index:2;padding:1px 4.5px;border-radius:999px;line-height:1.15;background:linear-gradient(135deg,#F06277 0%,#D94258 100%);color:#ffffff;font-size:8px;font-weight:850;letter-spacing:0.2px;border:1.5px solid #ffffff;box-shadow:0 2px 6px rgba(217,66,88,0.36);pointer-events:none}.rbh-acc-avatar{width:38px;height:38px;border-radius:11px;flex:0 0 38px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(196,214,236,0.78)}.rbh-acc-avatar-ph{width:38px;height:38px;border-radius:11px;flex:0 0 38px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);border:1px solid rgba(196,214,236,0.72);color:#6E94C4;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}.rbh-acc-gem-box{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(244,247,252,0.92);border:1px solid rgba(214,226,240,0.75);font-size:11px;color:var(--oreo-sub)}.rbh-acc-vip-col{flex:0 0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px;max-width:60%}.rbh-vip-pill{display:inline-flex;align-items:center;padding:2px 7.5px;border-radius:999px;font-size:9.5px;font-weight:700;white-space:nowrap}.rbh-vip-pill.bas{background:#EAF2FA;color:#4E76A8}.rbh-vip-pill.mid{background:#EFEFF9;color:#6B72A8}.rbh-vip-pill.adv{background:#FDF3E1;color:#A6732C}.rbh-vip-pill.none{background:#F0F1F4;color:#8F8B89;font-weight:600}.rbh-card{background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);border-radius:16px;padding:10px 11px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:6px;transition:background .15s,border-color .15s,transform .16s}.rbh-card:hover{background:var(--bg-card-hover);border-color:rgba(176,202,232,0.78)}.rbh-card-head{display:flex;align-items:flex-start;gap:9px;min-width:0}.rbh-chk{margin-top:2px;width:14px;height:14px;accent-color:#7EA5D5;cursor:pointer;flex:0 0 14px}.rbh-card-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.rbh-card-title{font-size:12.5px;font-weight:800;color:var(--oreo-title);line-height:1.3;word-break:break-word}.rbh-card-sub{font-size:10.5px;color:var(--oreo-sub);line-height:1.38;word-break:break-word}.rbh-card-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:9.5px;color:var(--oreo-muted)}.rbh-follow-btn{height:22px;flex:0 0 auto;padding:0 8px;border-radius:999px;border:1px solid rgba(190,210,234,0.85);background:rgba(255,255,255,0.92);color:#557CAB;font-size:9.5px;font-weight:750;line-height:1;display:inline-flex;align-items:center;justify-content:center;gap:2.5px;cursor:pointer;white-space:nowrap;transition:all .15s}.rbh-follow-btn .rbh-svg{width:10px;height:10px;flex:0 0 10px}.rbh-follow-btn:hover{background:#EDF3FA;border-color:#84A9D6;color:#3D6594}.rbh-follow-btn.is-on{width:22px;height:22px;padding:0;border:none;border-radius:0;background:transparent;color:#557CAB;box-shadow:none}.rbh-follow-btn.is-on .rbh-svg{width:14px;height:14px;flex:0 0 14px;stroke-width:2.5}.rbh-follow-btn.is-on:hover{background:transparent;color:#365F94;transform:scale(1.12)}.rbh-act-pill{height:22px;flex:0 0 auto;padding:0 7.5px;border-radius:999px;border:1px solid rgba(203,216,232,0.85);background:rgba(255,255,255,0.92);color:var(--oreo-sub);font-size:9.5px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;gap:3px;cursor:pointer;white-space:nowrap;transition:all .14s}.rbh-act-pill .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rbh-act-pill:hover{background:#EDF3FA;border-color:#84A9D6;color:#557CAB}.rbh-act-pill.is-lit-heart{width:22px;height:22px;padding:0;border:none;border-radius:0;background:transparent;color:#D9536F;box-shadow:none}.rbh-act-pill.is-lit-heart .rbh-svg{width:14px;height:14px;flex:0 0 14px}.rbh-act-pill.is-lit-heart:hover{background:transparent;color:#BD3653;transform:scale(1.14)}.rbh-act-pill.is-lit-star{width:22px;height:22px;padding:0;border:none;border-radius:0;background:transparent;color:#E2A230;box-shadow:none}.rbh-act-pill.is-lit-star .rbh-svg{width:14px;height:14px;flex:0 0 14px}.rbh-act-pill.is-lit-star:hover{background:transparent;color:#C28218;transform:scale(1.14)}.rbh-jump-link.is-solid{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:0 2px 8px rgba(126,165,213,0.30)}.rbh-jump-link.is-solid:hover:not(:disabled){filter:brightness(1.04);color:#ffffff}.rbh-au-works-box{margin-top:2px;padding:7px;border-radius:14px;background:rgba(244,248,253,0.62);border:1px dashed rgba(164,192,224,0.88);display:flex;flex-direction:column;gap:6px}.rbh-au-char-card{background:rgba(255,255,255,0.94);border:1px solid rgba(214,226,240,0.85);border-radius:12px;padding:7px 9px;display:flex;flex-direction:column;gap:5px;transition:border-color .15s}.rbh-au-char-card:hover{border-color:rgba(154,186,224,0.92)}.rbh-au-char-head{display:flex;align-items:center;gap:8px;cursor:pointer;min-width:0}.rbh-au-char-av{width:30px;height:30px;border-radius:9px;flex:0 0 30px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(196,214,236,0.78)}.rbh-au-char-av-ph{width:30px;height:30px;border-radius:9px;flex:0 0 30px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);border:1px solid rgba(196,214,236,0.72);color:#6E94C4;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center}.rbh-hidden-del-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;border-radius:13px;background:rgba(255,255,255,0.74);border:1px dashed rgba(186,204,226,0.85);font-size:10.5px;color:var(--oreo-sub)}.rbh-subbox{margin-top:2px;padding-top:6px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;flex-direction:column;gap:5px}.rbh-subitem{display:flex;flex-direction:column;gap:5px;padding:7px 9px;border-radius:12px;background:#F4F7FB;border:1px solid rgba(214,226,240,0.75);font-size:11px}.rbh-subitem.is-main{background:linear-gradient(135deg,rgba(235,243,252,0.92),rgba(252,250,246,0.95));border-color:rgba(154,186,224,0.82)}.rbh-tags{display:flex;flex-wrap:wrap;gap:3px;margin-top:2px}.rbh-tag{border:1px solid rgba(214,226,240,0.55);background:#F3F7FC;color:#6783A8;border-radius:999px;padding:1px 6px;font-size:8.5px;font-weight:550;cursor:pointer}.rbh-tag:hover{background:#E1ECF8;color:#476D9E}.rbh-sayhi-box{padding:8px 9px;border-radius:14px;background:rgba(255,255,255,0.82);border:1px solid rgba(190,212,236,0.82);display:flex;flex-direction:column;gap:6px}.rbh-sayhi-action-row{display:flex;align-items:center;gap:5px;flex-wrap:nowrap}.rbh-sayhi-msg-inp{flex:1 1 auto !important;min-width:70px !important;height:29px !important;padding:0 10px !important}.rbh-sayhi-delay-lbl{font-size:10px;color:var(--oreo-sub);white-space:nowrap;flex:0 0 auto;font-weight:650}.rbh-sayhi-delay-inp{width:44px;flex:0 0 44px;height:29px;padding:0 5px;text-align:center;border-radius:999px;border:1px solid rgba(196,214,236,0.85);background:rgba(255,255,255,0.94);color:var(--oreo-title);font-size:11px;font-weight:700;outline:none}.rbh-sayhi-delay-inp:focus{border-color:var(--salt-blue);background:#ffffff}.rbh-sayhi-send-full{width:100%;height:30px;font-size:11.5px;font-weight:800}.rbh-pin-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700;cursor:pointer;background:#FAF8F6;color:var(--oreo-sub);border:1px solid rgba(220,216,212,0.85);transition:all .14s}.rbh-pin-btn .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rbh-pin-btn:hover{background:#FDF3E1;color:#A6732C;border-color:rgba(232,194,140,0.88)}.rbh-pin-btn.is-on{background:#FDF3E1;color:#A6732C;border-color:rgba(232,194,140,0.92)}.rbh-ar-moment-grp{padding:6px 8px;border-radius:12px;background:rgba(244,248,253,0.72);border:1px dashed rgba(176,202,232,0.82);display:flex;flex-direction:column;gap:5px}.rbh-ar-moment-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;font-weight:800;color:#4A71A3}.rbh-col-nav-2x2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.rbh-col-nav-btn{height:31px;padding:0 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.94);background:rgba(255,255,255,0.86);color:var(--oreo-title);font-size:11px;font-weight:750;display:inline-flex;align-items:center;justify-content:center;gap:4px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 7px rgba(96,118,145,0.08);transition:all .16s ease}.rbh-col-nav-btn:hover{background:#ffffff;color:#4A71A3}.rbh-col-nav-btn.active{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.rbh-col-step-card{background:rgba(255,255,255,0.90);border:1px solid rgba(255,255,255,0.96);border-radius:17px;padding:11px 12px;box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:8px}.rbh-col-step-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:850;color:var(--oreo-title)}.rbh-btn-rose-outline{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:24px;padding:0 9px;border-radius:999px;background:rgba(255,245,247,0.94);border:1px solid rgba(224,134,152,0.85);color:#C24961;font-size:10px;font-weight:800;cursor:pointer;white-space:nowrap;transition:all .15s ease}.rbh-btn-rose-outline .rbh-svg{width:10.5px;height:10.5px;flex:0 0 10.5px}.rbh-btn-rose-outline:hover:not(:disabled){background:var(--rose-grad);border-color:transparent;color:#ffffff}.rbh-btn-rose-outline:disabled{opacity:0.5;cursor:not-allowed}.rbh-col-pick-box{max-height:228px;overflow-y:auto;padding:5px;border-radius:12px;background:rgba(244,248,253,0.72);border:1px solid rgba(210,224,240,0.82);display:flex;flex-direction:column;gap:4px}.rbh-col-pick-box::-webkit-scrollbar{width:4px}.rbh-col-pick-box::-webkit-scrollbar-thumb{background:rgba(132,169,214,0.42);border-radius:99px}.rbh-col-pick-row{display:flex;align-items:flex-start;gap:7px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,0.94);border:1px solid rgba(218,229,242,0.78);cursor:pointer;transition:border-color .14s,background .14s}.rbh-col-pick-row:hover{border-color:#95B7DF;background:#ffffff}.rbh-col-pick-row.is-checked{border-color:#7EA5D5;background:rgba(235,243,252,0.62)}.rbh-col-priv-pill{height:30px;padding:0 10px;border-radius:999px;flex:0 0 auto;border:1px solid rgba(196,214,236,0.9);background:rgba(255,255,255,0.94);color:var(--oreo-sub);font-size:11px;font-weight:750;display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap;transition:all .15s ease}.rbh-col-priv-pill .rbh-svg{width:11.5px;height:11.5px;flex:0 0 11.5px}.rbh-col-priv-pill.is-public{background:#EAF2FA;border-color:#84A9D6;color:#3D6594}.rbh-col-acc-row{border-radius:13px;background:rgba(246,249,253,0.88);border:1px solid rgba(214,226,240,0.85);overflow:hidden;transition:border-color .14s}.rbh-col-acc-row:hover{border-color:#96B7DF}.rbh-col-acc-head{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:8px 10px;cursor:pointer;user-select:none}.rbh-col-acc-left{display:flex;align-items:center;gap:6px;min-width:0;flex:1}.rbh-col-acc-items{border-top:1px dashed rgba(202,218,236,0.85);padding:6px 8px 8px;display:flex;flex-direction:column;gap:5px;background:rgba(255,255,255,0.72)}.rbh-col-acc-item{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:10px;background:#ffffff;border:1px solid rgba(218,229,242,0.8);font-size:11px}.rbh-col-mark{background:#D8E9FA;color:#2E5689;padding:0 2px;border-radius:3px;font-weight:800}.rbh-col-del-solid{height:24px;padding:0 10px;border-radius:999px;border:0;background:var(--rose-grad);color:#ffffff;font-size:10.5px;font-weight:750;display:inline-flex;align-items:center;gap:3px;cursor:pointer;flex:0 0 auto;transition:filter .14s}.rbh-col-del-solid .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rbh-col-del-solid:hover:not(:disabled){filter:brightness(1.06)}.rbh-inpanel-mask{position:absolute;inset:0;z-index:30;background:rgba(62,52,49,0.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px}.rbh-inpanel-mask[hidden]{display:none !important}.rbh-inpanel-card{width:100%;max-width:396px;max-height:86%;display:flex;flex-direction:column;gap:9px;padding:14px 15px;border-radius:20px;background:linear-gradient(175deg,rgba(232,240,249,0.96),rgba(250,248,245,0.98));border:1.5px solid rgba(255,255,255,0.95);box-shadow:0 18px 44px rgba(72,92,118,0.24);color:var(--oreo-main);overflow:hidden}.rbh-inpanel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:800;color:var(--oreo-title);flex-shrink:0}.rbh-inpanel-body{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding-right:2px}.rbh-inpanel-body::-webkit-scrollbar{width:4px}.rbh-inpanel-body::-webkit-scrollbar-thumb{background:rgba(132,169,214,0.42);border-radius:99px}.rbh-inpanel-subcard{padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.90);border:1px solid rgba(214,226,240,0.78);display:flex;flex-direction:column;gap:4px}.rbh-inpanel-foot{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-shrink:0;padding-top:2px}.rbh-sayhi-banner{padding:6px 12px;max-height:140px;opacity:1;filter:blur(0);overflow:hidden;background:rgba(255,255,255,0.44);border-bottom:1px solid rgba(255,255,255,0.62);flex-shrink:0;touch-action:manipulation;transition:opacity 0.62s cubic-bezier(0.4,0,0.2,1),max-height 0.52s cubic-bezier(0.4,0,0.2,1),padding 0.48s ease,filter 0.54s ease,border-color 0.45s ease}.rbh-sayhi-banner.is-hidden{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-bottom-color:transparent;filter:blur(2.5px);pointer-events:none}.rbh-sayhi-banner-row{display:flex;align-items:flex-start;gap:7px}.rbh-sayhi-banner-body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:10px;line-height:1.42;color:var(--oreo-sub);font-weight:600}.rbh-sayhi-notice-hi{color:#C9465D;font-weight:800}.rbh-sayhi-banner.is-paused .rbh-status-astro-outer{animation-play-state:paused}.rbh-shb-close{width:18px;height:18px;flex:0 0 18px;padding:0;border-radius:50%;border:0;background:transparent;color:#9C9694;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:color .14s}.rbh-shb-close:hover{color:#D24D61}.rbh-shb-close .rbh-svg{width:11px;height:11px;flex:0 0 11px}@keyframes rbh-astro-spin-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.rb-guide-float{position:absolute;left:10px;right:10px;top:48px;z-index:28;max-height:calc(100% - 62px);overflow-y:auto;padding:10px 11px 8px;border-radius:17px;background:linear-gradient(165deg,rgba(252,253,255,0.97),rgba(246,250,255,0.96));backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);border:1.5px solid rgba(178,204,234,0.92);box-shadow:0 16px 38px rgba(72,94,122,0.24),inset 0 1px 0 rgba(255,255,255,0.95);display:flex;flex-direction:column;gap:6px;opacity:0;transform:translateY(-10px) scale(0.985);filter:blur(2.5px);will-change:opacity,transform,filter;transition:opacity 0.62s cubic-bezier(0.16,1,0.3,1),transform 0.62s cubic-bezier(0.16,1,0.3,1),filter 0.62s cubic-bezier(0.16,1,0.3,1)}.rb-guide-float::-webkit-scrollbar{width:4px}.rb-guide-float::-webkit-scrollbar-thumb{background:rgba(132,169,214,0.42);border-radius:99px}.rb-guide-float.show{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}.rb-guide-float.hiding{opacity:0;transform:translateY(-8px) scale(0.985);filter:blur(3px);pointer-events:none;transition:opacity 0.72s cubic-bezier(0.4,0,0.2,1),transform 0.72s cubic-bezier(0.4,0,0.2,1),filter 0.72s cubic-bezier(0.4,0,0.2,1)}.rb-gf-head{display:flex;align-items:center;justify-content:space-between;gap:6px}.rb-gf-title{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:#3E3431;min-width:0}.rb-gf-title .rbh-svg{color:#5E8EC7;width:13px;height:13px;flex:0 0 13px}.rb-gf-close{width:22px;height:22px;flex:0 0 22px;padding:0;border-radius:50%;border:1px solid rgba(244,196,204,0.8);background:rgba(253,236,239,0.85);color:#D24D61;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all .15s}.rb-gf-close:hover{background:#FDECEF;color:#B83549;border-color:#E8A6B2}.rb-gf-close .rbh-svg{width:11px;height:11px;flex:0 0 11px}.rb-gf-status{padding:5px 8px;border-radius:8px;font-size:10.5px;font-weight:700;line-height:1.45;background:#EDF3FA;border:1px solid rgba(196,214,236,0.8);color:#3D6594}.rb-gf-status.warn{background:#FDF3E1;border-color:rgba(232,194,140,0.8);color:#9A6520}.rb-gf-desc{font-size:10px;color:#5D6E82;line-height:1.52}.rb-gf-desc b.hi{color:#C25567;font-weight:800}.rb-gf-subcard{background:rgba(244,247,252,0.84);border:1px solid rgba(214,226,240,0.72);border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:4px}.rb-gf-subhead{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;font-weight:800;color:#3E3431}.rb-gf-amt{color:#C25567;font-weight:850;font-variant-numeric:tabular-nums}.rb-gf-rows{display:flex;flex-direction:column;gap:2.5px;font-size:9.8px;color:#5D6E82}.rb-gf-row{display:flex;align-items:center;justify-content:space-between;gap:6px}.rb-gf-row-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.rb-gf-row-val{flex:0 0 auto;font-weight:750;color:#4A71A3;font-variant-numeric:tabular-nums}.rb-gf-acts{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:2px}.rb-gf-foot{display:flex;align-items:center;justify-content:flex-end;gap:5px;user-select:none}.rb-gf-paused-tip{font-size:9.5px;font-weight:650;letter-spacing:0.03em;color:#6B89AE;opacity:0;max-width:0;overflow:hidden;white-space:nowrap;transform:translateX(4px);transition:opacity 0.32s ease,transform 0.32s ease,max-width 0.32s ease}.rb-guide-float.is-paused .rb-gf-paused-tip{opacity:0.92;max-width:64px;transform:translateX(0)}.rb-gf-astrolabe{position:relative;width:32px;height:32px;flex:0 0 32px;display:inline-flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 3px rgba(132,174,226,0.36))}.rb-gf-astrolabe svg{width:32px;height:32px;display:block;overflow:visible}.rb-gf-astro-outer{transform-origin:18px 18px;animation:rbh-astro-spin-cw 18s linear infinite}.rb-guide-float.is-paused .rb-gf-astro-outer{animation-play-state:paused}.rb-gf-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:#4A71A3;transition:color 0.25s ease,transform 0.25s ease}.rb-guide-float.is-paused .rb-gf-astro-num{color:#6B89AE;transform:scale(0.95)}.rbh-acc-watch-wrap{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;margin-left:auto}.rbh-acc-watch-lbl{font-size:9.5px;font-weight:700;color:#6B85A3;white-space:nowrap}.rbh-ar-ref-btn{width:16px;height:16px;flex:0 0 16px;padding:0;border-radius:50%;border:1px solid rgba(196,214,236,0.72);background:rgba(237,243,250,0.85);color:#5D82B0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s ease}.rbh-ar-ref-btn .rbh-svg{width:9.5px;height:9.5px;flex:0 0 9.5px;stroke-width:2.15}.rbh-ar-ref-btn:hover:not(:disabled){background:var(--salt-blue);border-color:transparent;color:#ffffff}.rbh-ar-ref-btn:disabled{opacity:0.65;cursor:wait}.rbh-ar-ref-btn.is-spinning .rbh-svg{animation:rbh-sc-spin-cw 0.85s linear infinite}.rbh-ar-right-col{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:0 0 auto}.rbh-model-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.rbh-model-chip{padding:5px 4px;border-radius:11px;border:1px solid rgba(203,216,232,0.75);background:rgba(255,255,255,0.88);cursor:pointer;text-align:center;transition:all .15s}.rbh-model-chip:hover{border-color:var(--border-strong);background:#ffffff}.rbh-model-chip.active{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.rbh-model-chip .m-name{font-size:11px;font-weight:800}.rbh-model-chip .m-sub{font-size:8.5px;opacity:0.80;margin-top:1px}.rbh-empty{text-align:center;padding:26px 14px;font-size:11px;color:var(--oreo-muted);background:rgba(255,255,255,0.56);border-radius:16px;border:1px dashed rgba(186,206,228,0.75);line-height:1.65}#rbh-toast{position:absolute;left:50%;bottom:14px;z-index:25;max-width:90%;padding:6px 13px 6px 10px;border-radius:999px;display:inline-flex;align-items:center;gap:7px;overflow:hidden;background:linear-gradient(135deg,rgba(226,237,250,0.72),rgba(250,248,245,0.76));border:1px solid rgba(255,255,255,0.80);backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);box-shadow:0 6px 20px rgba(72,94,122,0.16),inset 0 1px 0 rgba(255,255,255,0.78);color:var(--oreo-title);font-size:11px;font-weight:700;pointer-events:none;opacity:0;transform:translateX(-50%) translateY(10px) scale(0.97);transition:opacity 0.74s cubic-bezier(0.4,0,0.2,1),transform 0.74s cubic-bezier(0.4,0,0.2,1)}#rbh-toast .rbh-toast-msg{filter:blur(2.5px);opacity:0.35;transition:filter 0.62s cubic-bezier(0.16,1,0.3,1),opacity 0.62s cubic-bezier(0.16,1,0.3,1)}#rbh-toast.show{opacity:1;transform:translateX(-50%) translateY(0) scale(1);transition:opacity 0.62s cubic-bezier(0.16,1,0.3,1),transform 0.62s cubic-bezier(0.16,1,0.3,1)}#rbh-toast.show .rbh-toast-msg{filter:blur(0);opacity:1}#rbh-toast::after{content:'';position:absolute;inset:0;width:42%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.68),transparent);transform:translateX(-140%) skewX(-20deg);opacity:0}#rbh-toast.show.sheen::after{animation:rbh-toast-sheen 1.15s ease-out 1}#rbh-toast.ok{color:#3D6594}#rbh-toast.warn{background:linear-gradient(135deg,rgba(254,242,222,0.78),rgba(252,249,244,0.80));color:#9A6520}#rbh-toast.err{background:linear-gradient(135deg,rgba(253,228,232,0.78),rgba(252,247,248,0.80));color:#A84457}.rbh-toast-ring{width:13px;height:13px;flex:0 0 13px;display:block;color:#6E94C4}#rbh-toast.warn .rbh-toast-ring{color:#C98836}#rbh-toast.err .rbh-toast-ring{color:#C95B6E}.rbh-toast-ring-fg{stroke-dasharray:31.42;stroke-dashoffset:0;animation:rbh-toast-ring-drain 3000ms linear forwards}.rbh-resize{position:absolute;right:2px;bottom:2px;width:24px;height:24px;cursor:nwse-resize;z-index:15;opacity:0.55;touch-action:none;background:linear-gradient(135deg,transparent 58%,rgba(126,165,213,0.78) 58%,transparent 66%,rgba(126,165,213,0.78) 76%,transparent 82%)}@container rbhpanel (max-width:410px){.rbh-header{padding:9px 10px 7px;gap:4px}.rbh-title-box{gap:4px}.rbh-title-star,.rbh-title-star .rbh-star-emblem{width:16px;height:16px;flex:0 0 16px}.rbh-title{font-size:12px;letter-spacing:0}.rbh-ver-btn{padding:1.5px 5px;font-size:8.5px}.rbh-head-actions{gap:3px}.rbh-icon-btn{height:21px;padding:0 6px;font-size:9.5px}.rbh-icon-btn.sq,.rbh-close{width:21px;height:21px;flex:0 0 21px}.rbh-home-wrap{padding:8px 9px 10px}.rbh-home-mid-row{grid-template-columns:70px minmax(0,1fr)}.rbh-btn{height:28px;padding:0 9px;font-size:10.5px}.rbh-cat-num{font-size:12px}.rbh-cat-lbl{font-size:9px}}@media (max-width:640px){#rbh-panel{width:calc(100vw - 14px);height:82vh;right:7px;top:5vh}.rbh-header{padding:9px 10px 7px;gap:4px}.rbh-title-box{gap:5px}.rbh-title-star,.rbh-title-star .rbh-star-emblem{width:16px;height:16px;flex:0 0 16px}.rbh-title{font-size:12px;letter-spacing:0}.rbh-ver-btn{padding:1.5px 5px;font-size:9px}.rbh-head-actions{gap:3px}.rbh-icon-btn{height:21px;padding:0 6.5px;font-size:10px}.rbh-icon-btn.sq,.rbh-close{width:21px;height:21px;flex:0 0 21px}.rbh-home-wrap{padding:8px 9px 10px}.rbh-home-mid-row{grid-template-columns:70px minmax(0,1fr)}.rbh-btn{height:28px;padding:0 9px;font-size:10.5px}.rbh-jump-link{padding:2.5px 7px;font-size:9.5px}#rbh-toast{font-size:10px;padding:5px 11px 5px 9px}}@media (prefers-reduced-motion:reduce){.rbh-star-emblem,.rbh-star-emblem *,.rbh-status-astro-outer,.rbh-fab-diamond,.rbh-progress-star *{animation:none !important;transition-duration:0.01ms !important}}`;function ensurePortal(){let portal=document.getElementById('rbh-pv-portal');if(portal)return portal;portal=document.createElement('div');portal.id='rbh-pv-portal';portal.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;';const st=document.createElement('style');st.textContent=`
      #rbh-pv-portal * { box-sizing: border-box; font-family: inherit; }
      #rbh-pv-portal .rbh-svg {
        width: 13px; height: 13px; flex: 0 0 13px;
        fill: none; stroke: currentColor; stroke-width: 2;
        stroke-linecap: round; stroke-linejoin: round;
        display: inline-block; vertical-align: middle;
      }
      #rbh-pv-portal input[type="password"]::-ms-reveal,
      #rbh-pv-portal input[type="password"]::-ms-clear { display: none !important; }
      @keyframes rbh-p-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes rbh-p-spin-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      @keyframes rbh-p-ring-drain { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 31.42; } }
      @keyframes rbh-p-sheen {
        0% { transform: translateX(-140%) skewX(-20deg); opacity: 0; }
        35% { opacity: 0.55; }
        100% { transform: translateX(260%) skewX(-20deg); opacity: 0; }
      }
      #rbh-pv-portal .rbh-mask {
        position: fixed; inset: 0; background: rgba(44, 58, 76, 0.34);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center; padding: 14px; pointer-events: auto;
      }
      #rbh-pv-portal .rbh-dialog {
        width: min(460px, 94vw); max-height: 86vh; display: flex; flex-direction: column; gap: 10px;
        background: linear-gradient(175deg, rgba(232, 240, 249, 0.96), rgba(250, 248, 245, 0.98));
        border: 1.5px solid rgba(255, 255, 255, 0.95); border-radius: 20px; padding: 15px 16px;
        box-shadow: 0 18px 44px rgba(72, 92, 118, 0.24); color: #4C4340; overflow: hidden;
      }
      #rbh-pv-portal .rbh-dialog.preview-wide { width: min(680px, 95vw); height: min(84vh, 760px); }
      #rbh-pv-portal .rbh-d-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        font-size: 13.5px; font-weight: 800; color: #3E3431; flex-shrink: 0;
      }
      #rbh-pv-portal .rbh-d-close {
        width: 24px; height: 24px; flex: 0 0 24px; border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.92); background: rgba(255, 255, 255, 0.86);
        color: #D24D61; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0;
        box-shadow: 0 2px 6px rgba(96, 118, 145, 0.08); transition: all .15s;
      }
      #rbh-pv-portal .rbh-d-close:hover { background: #FDECEF; color: #B83549; border-color: #F4C4CC; }
      #rbh-pv-portal .rbh-d-body { flex: 1; min-height: 0; overflow-y: auto; padding-right: 3px; }
      #rbh-pv-portal .rbh-d-body::-webkit-scrollbar { width: 5px; }
      #rbh-pv-portal .rbh-d-body::-webkit-scrollbar-thumb { background: rgba(132, 169, 214, 0.42); border-radius: 99px; }
      #rbh-pv-portal .rbh-d-input {
        width: 100%; height: 34px; padding: 0 12px; border-radius: 999px;
        border: 1px solid #C5D5E8; background: #fff; color: #3E3431; font-size: 12px; outline: none;
      }
      #rbh-pv-portal .rbh-d-input:focus { border-color: #84A9D6; }
      #rbh-pv-portal .rbh-d-btn {
        padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(200, 215, 232, 0.9);
        background: rgba(255, 255, 255, 0.92); color: #4C4340; font-size: 11px; font-weight: 700;
        cursor: pointer; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; transition: all .14s;
      }
      #rbh-pv-portal .rbh-d-btn:hover:not(:disabled) { background: #fff; color: #557CAB; border-color: #95B7DF; }
      #rbh-pv-portal .rbh-d-btn:disabled { opacity: 0.52; cursor: not-allowed; }
      #rbh-pv-portal .rbh-d-btn.primary { background: linear-gradient(135deg, #95B7DF, #7EA5D5); border-color: transparent; color: #fff; }
      #rbh-pv-portal .rbh-d-btn.danger { background: #FDF2F4; border-color: #EBBEC6; color: #B85265; }
      #rbh-pv-portal .rbh-d-btn.danger:hover:not(:disabled) { background: #D47888; color: #fff; border-color: transparent; }

      /* 阅读预览窗样式（对齐图 8） */
      #rbh-pv-portal .rbh-pv-toolbar {
        padding: 8px 10px; border-radius: 13px; background: rgba(255, 255, 255, 0.84);
        border: 1px solid rgba(214, 226, 240, 0.8); display: flex; flex-direction: column; gap: 6px; flex-shrink: 0;
      }
      #rbh-pv-portal .rbh-pv-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
      #rbh-pv-portal .rbh-pv-tag-lbl {
        padding: 2px 7px; border-radius: 999px; background: #EDF3FA; color: #557CAB; font-size: 10px; font-weight: 750;
      }
      #rbh-pv-portal .rbh-pv-msg {
        padding: 10px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.92);
        border: 1px solid rgba(214, 226, 240, 0.78); margin-bottom: 8px;
        display: flex; flex-direction: column; gap: 6px; transition: border-color .15s;
      }
      #rbh-pv-portal .rbh-pv-msg.is-user {
        background: linear-gradient(135deg, rgba(235, 243, 252, 0.88), rgba(255, 255, 255, 0.94));
        border-color: rgba(176, 202, 232, 0.82);
      }
      #rbh-pv-portal .rbh-pv-msg.is-pick-mode { cursor: pointer; }
      #rbh-pv-portal .rbh-pv-msg.is-pick-mode:hover { border-color: #7EA5D5; }
      #rbh-pv-portal .rbh-pv-msg-text {
        white-space: pre-wrap; word-break: break-word; font-size: 12px; line-height: 1.7; color: #4C4340; user-select: text;
      }
      #rbh-pv-portal .rbh-pv-msg-text mark {
        background: #FDF0C8; color: #3E3431; padding: 0 2px; border-radius: 3px;
      }
      #rbh-pv-portal .rbh-pv-folded {
        font-size: 11px; color: #766E6B; padding: 4px 8px; border-radius: 9px;
        background: #F4F7FB; border: 1px dashed rgba(186, 206, 228, 0.85);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer;
      }
      #rbh-pv-portal .rbh-pv-eye {
        width: 24px; height: 24px; flex: 0 0 24px; border-radius: 50%;
        border: 1px solid rgba(203, 216, 232, 0.85); background: rgba(255, 255, 255, 0.9);
        color: #6E94C4; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0;
        transition: all .14s;
      }
      #rbh-pv-portal .rbh-pv-eye:hover { background: #EDF3FA; color: #4A71A3; border-color: #84A9D6; }
      #rbh-pv-portal .rbh-pv-line {
        padding: 4px 7px; margin: 3px 0; border-radius: 8px;
        border: 1px dashed rgba(164, 194, 226, 0.82); background: rgba(244, 248, 253, 0.56);
        cursor: pointer; user-select: none; -webkit-user-select: none; transition: all .12s;
      }
      #rbh-pv-portal .rbh-pv-line:hover { border-color: #84A9D6; background: rgba(235, 243, 252, 0.82); }
      #rbh-pv-portal .rbh-pv-line.is-picked {
        border-style: solid; border-color: #5C8BC4; background: rgba(149, 183, 223, 0.24);
        box-shadow: 0 0 0 1px rgba(126, 165, 213, 0.35);
      }
      #rbh-pv-portal .rbh-pv-inline-fold {
        margin: 5px 0; padding: 5px 8px; border-radius: 9px;
        background: #F4F7FB; border: 1px dashed rgba(182, 204, 230, 0.9);
      }
      #rbh-pv-portal .rbh-pv-inline-fold summary {
        cursor: pointer; font-size: 11px; font-weight: 700; color: #557CAB; outline: none;
      }
      #rbh-pv-portal .rbh-pv-selbar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 11px; border-radius: 14px; flex-shrink: 0;
        background: linear-gradient(135deg, rgba(226, 237, 250, 0.96), rgba(250, 248, 245, 0.98));
        border: 1px solid rgba(176, 202, 232, 0.9); box-shadow: 0 6px 18px rgba(72, 94, 122, 0.14);
        font-size: 11px; font-weight: 750; color: #3E3431;
      }
      #rbh-pv-portal .rbh-pv-selbar[hidden] { display: none !important; }

      /* 全屏 Portal 底部 3 秒清透 Toast（与面板内 Toast 同 0.72~0.76 通透度 + 单枚 13px 纯收缩细光环） */
      #rbh-pv-portal .rbh-p-toast {
        position: fixed; left: 50%; bottom: 22px; z-index: 2147483647;
        max-width: min(92vw, 480px); padding: 6px 13px 6px 10px; border-radius: 999px;
        display: inline-flex; align-items: center; gap: 7px; overflow: hidden;
        background: linear-gradient(135deg, rgba(226, 237, 250, 0.72), rgba(250, 248, 245, 0.76));
        border: 1px solid rgba(255, 255, 255, 0.80);
        backdrop-filter: blur(20px) saturate(155%); -webkit-backdrop-filter: blur(20px) saturate(155%);
        box-shadow: 0 6px 20px rgba(72, 94, 122, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.78);
        color: #3E3431; font-size: 11px; font-weight: 700; pointer-events: none;
        opacity: 0; transform: translateX(-50%) translateY(10px) scale(0.97);
        transition: opacity 0.74s cubic-bezier(0.4, 0, 0.2, 1), transform 0.74s cubic-bezier(0.4, 0, 0.2, 1);
      }
      #rbh-pv-portal .rbh-p-toast .rbh-pt-msg {
        filter: blur(2.5px); opacity: 0.35;
        transition: filter 0.62s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.62s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #rbh-pv-portal .rbh-p-toast.show {
        opacity: 1; transform: translateX(-50%) translateY(0) scale(1);
        transition: opacity 0.62s cubic-bezier(0.16, 1, 0.3, 1), transform 0.62s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #rbh-pv-portal .rbh-p-toast.show .rbh-pt-msg { filter: blur(0); opacity: 1; }
      #rbh-pv-portal .rbh-p-toast::after {
        content: ''; position: absolute; inset: 0; width: 42%; pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.68), transparent);
        transform: translateX(-140%) skewX(-20deg); opacity: 0;
      }
      #rbh-pv-portal .rbh-p-toast.show::after { animation: rbh-p-sheen 1.15s ease-out 1; }
      #rbh-pv-portal .rbh-p-toast.warn { background: linear-gradient(135deg, rgba(254, 242, 222, 0.76), rgba(252, 249, 244, 0.76)); color: #9A6520; }
      #rbh-pv-portal .rbh-p-toast.err { background: linear-gradient(135deg, rgba(253, 228, 232, 0.76), rgba(252, 247, 248, 0.76)); color: #A84457; }
      #rbh-pv-portal .rbh-pt-ring { width: 13px; height: 13px; flex: 0 0 13px; display: block; color: #6E94C4; }
      #rbh-pv-portal .rbh-p-toast.warn .rbh-pt-ring { color: #C98836; }
      #rbh-pv-portal .rbh-p-toast.err .rbh-pt-ring { color: #C95B6E; }
      #rbh-pv-portal .rbh-pt-ring-fg { stroke-dasharray: 31.42; stroke-dashoffset: 0; animation: rbh-p-ring-drain 3000ms linear forwards; }

      /* 屏幕顶部 14px 对话轮数提醒气泡（0.72~0.76 通透度 + 19px 旋转星徽 + 悬停暂停） */
      #rbh-pv-portal .rbh-round-bubble {
        position: fixed; top: 14px; left: 50%; z-index: 2147483646;
        max-width: min(90vw, 440px); padding: 6px 14px 6px 10px; border-radius: 999px;
        display: inline-flex; align-items: center; gap: 7px; overflow: hidden;
        background: linear-gradient(135deg, rgba(226, 237, 250, 0.72), rgba(250, 248, 245, 0.76));
        border: 1px solid rgba(255, 255, 255, 0.80);
        backdrop-filter: blur(20px) saturate(155%); -webkit-backdrop-filter: blur(20px) saturate(155%);
        box-shadow: 0 6px 20px rgba(72, 94, 122, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.78);
        color: #3E3431; font-size: 11.5px; font-weight: 700; pointer-events: auto;
        opacity: 0; transform: translateX(-50%) translateY(-10px) scale(0.97);
        transition: opacity 0.76s cubic-bezier(0.4, 0, 0.2, 1), transform 0.76s cubic-bezier(0.4, 0, 0.2, 1);
      }
      #rbh-pv-portal .rbh-round-bubble .rbh-rb-txt {
        filter: blur(3px); opacity: 0.35;
        transition: filter 0.64s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.64s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #rbh-pv-portal .rbh-round-bubble.show {
        opacity: 1; transform: translateX(-50%) translateY(0) scale(1);
        transition: opacity 0.64s cubic-bezier(0.16, 1, 0.3, 1), transform 0.64s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #rbh-pv-portal .rbh-round-bubble.show .rbh-rb-txt { filter: blur(0); opacity: 1; }
      #rbh-pv-portal .rbh-rb-star { width: 19px; height: 19px; flex: 0 0 19px; color: #6B97CC; display: inline-flex; }
      #rbh-pv-portal .rbh-rb-star svg { width: 19px; height: 19px; flex: 0 0 19px; overflow: visible; }
      #rbh-pv-portal .rbh-rb-star .rbh-sc-outer { transform-origin: 14px 14px; animation: rbh-p-spin-cw 16s linear infinite; }
      #rbh-pv-portal .rbh-rb-star .rbh-sc-inner { transform-origin: 14px 14px; animation: rbh-p-spin-ccw 12s linear infinite; }
      @keyframes rbh-rf-rise {
        0%   { transform: translate3d(0, 10px, 0); }
        100% { transform: translate3d(0, var(--rise, -92px), 0); }
      }
      @keyframes rbh-rf-fade {
        0%   { opacity: 0;    filter: blur(2.4px); }
        14%  { opacity: 1;    filter: blur(0px); }
        74%  { opacity: 0.94; filter: blur(0px); }
        100% { opacity: 0;    filter: blur(3.2px); }
      }
      @keyframes rbh-rf-sway {
        0%   { transform: translate3d(0, 0, 0) rotate(0deg); animation-timing-function: cubic-bezier(0.39, 0.575, 0.565, 1); }
        25%  { transform: translate3d(var(--amp, 11px), 0, 0) rotate(var(--tilt, 2.2deg)); animation-timing-function: cubic-bezier(0.445, 0.05, 0.55, 0.95); }
        75%  { transform: translate3d(var(--amp-neg, -11px), 0, 0) rotate(var(--tilt-neg, -2.2deg)); animation-timing-function: cubic-bezier(0.47, 0, 0.745, 0.715); }
        100% { transform: translate3d(0, 0, 0) rotate(0deg); }
      }
      @keyframes rbh-rf-arc {
        0%   { transform: translate3d(0, 0, 0) rotate(0deg); }
        100% { transform: translate3d(var(--arc-x, 22px), 0, 0) rotate(var(--arc-r, 3deg)); }
      }
      @keyframes rbh-rf-feather {
        0%   { transform: translate3d(0, 0, 0) rotate(0deg); animation-timing-function: cubic-bezier(0.39, 0.575, 0.565, 1); }
        58%  { transform: translate3d(var(--f-x1, 19px), 0, 0) rotate(var(--f-r1, 2.8deg)); animation-timing-function: cubic-bezier(0.445, 0.05, 0.55, 0.95); }
        100% { transform: translate3d(var(--f-x2, 7.5px), 0, 0) rotate(var(--f-r2, -1.0deg)); }
      }
      @keyframes rbh-rf-mist {
        0%   { transform: translate3d(0, 0, 0) rotate(0deg); animation-timing-function: cubic-bezier(0.445, 0.05, 0.55, 0.95); }
        52%  { transform: translate3d(var(--m-x1, 6.8px), 0, 0) rotate(var(--m-r1, 1.4deg)); animation-timing-function: cubic-bezier(0.445, 0.05, 0.55, 0.95); }
        100% { transform: translate3d(var(--m-x2, -2.4px), 0, 0) rotate(var(--m-r2, -0.7deg)); }
      }
      @keyframes rbh-rf-scale {
        0%   { transform: scale(0.80); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
        20%  { transform: scale(1.03); animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
        100% { transform: scale(0.91); }
      }
      @keyframes rbh-rf-breathe {
        0%   { opacity: 0; transform: translate3d(0, 2px, 0) scale(0.42) rotate(-10deg); }
        100% { opacity: var(--smax, 0.95); transform: translate3d(var(--sdx, 0px), var(--sdy, -5px), 0) scale(1.12) rotate(12deg); }
      }
      #rbh-pv-portal .rbh-ruby-fly {
        position: fixed; z-index: 2147483647; pointer-events: none; user-select: none;
        display: inline-flex; align-items: center; justify-content: center;
        background: transparent; border: 0; box-shadow: none;
        white-space: nowrap; will-change: opacity, transform, filter;
        animation:
          rbh-rf-rise var(--dur, 4.5s) cubic-bezier(0.20, 0.56, 0.34, 1) forwards,
          rbh-rf-fade var(--dur, 4.5s) linear forwards;
      }
      #rbh-pv-portal .rbh-rf-sway {
        display: inline-flex; align-items: center; justify-content: center;
        will-change: transform;
      }
      #rbh-pv-portal .rbh-ruby-fly[data-curve="sway"] .rbh-rf-sway {
        animation: rbh-rf-sway var(--sway-dur, 3.5s) linear infinite;
      }
      #rbh-pv-portal .rbh-ruby-fly[data-curve="arc"] .rbh-rf-sway {
        animation: rbh-rf-arc var(--dur, 4.5s) cubic-bezier(0.40, 0.02, 0.72, 0.96) forwards;
      }
      #rbh-pv-portal .rbh-ruby-fly[data-curve="feather"] .rbh-rf-sway {
        animation: rbh-rf-feather var(--dur, 4.5s) linear forwards;
      }
      #rbh-pv-portal .rbh-ruby-fly[data-curve="mist"] .rbh-rf-sway {
        animation: rbh-rf-mist var(--dur, 4.5s) linear forwards;
      }
      #rbh-pv-portal .rbh-rf-core {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        padding: 15px 21px; will-change: transform;
        animation: rbh-rf-scale var(--dur, 4.5s) linear forwards;
      }
      #rbh-pv-portal .rbh-rf-num {
        display: inline-block;
        font-family: "SF Pro Rounded", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
        font-size: 13px; font-weight: 800; line-height: 1; letter-spacing: 0.02em;
        font-variant-numeric: tabular-nums;
        color: #FFFFFF !important;
        -webkit-text-fill-color: #FFFFFF !important;
        -webkit-text-stroke: 0 !important;
        text-shadow:
          0 0 1.8px rgba(242, 108, 148, 0.95),
          0 0 4.2px rgba(252, 130, 168, 0.90),
          0 0 8.5px rgba(255, 156, 188, 0.78),
          0 0 14px rgba(255, 182, 208, 0.48);
      }
      #rbh-pv-portal .rbh-rf-star {
        position: absolute; display: inline-flex; align-items: center; justify-content: center;
        pointer-events: none; opacity: 0; will-change: opacity, transform;
        animation: rbh-rf-breathe var(--sdur, 1.15s) cubic-bezier(0.37, 0, 0.63, 1) var(--sdel, 0.15s) infinite alternate both;
      }
      #rbh-pv-portal .rbh-rf-star svg { width: 100%; height: 100%; display: block; overflow: visible; }
      #rbh-pv-portal .rbh-rf-star.gold {
        filter: drop-shadow(0 0 1.8px rgba(255, 252, 232, 0.98)) drop-shadow(0 0 5.4px rgba(248, 204, 108, 0.92));
      }
      #rbh-pv-portal .rbh-rf-star.gold path { fill: #FFF9DF; stroke: #F5C766; stroke-width: 0.42; }
      #rbh-pv-portal .rbh-rf-star.pink {
        filter: drop-shadow(0 0 1.8px rgba(255, 255, 255, 0.96)) drop-shadow(0 0 4.8px rgba(252, 130, 168, 0.88));
      }
      #rbh-pv-portal .rbh-rf-star.pink path { fill: #FFF6FA; stroke: #F794B2; stroke-width: 0.40; }
      #rbh-pv-portal .rbh-rf-star.soft {
        filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.96)) drop-shadow(0 0 5px rgba(226, 236, 250, 0.78));
      }
      #rbh-pv-portal .rbh-rf-star.soft path { fill: #FFFFFF; stroke: #E6EEF8; stroke-width: 0.36; }
      @media (max-width: 640px) {
        #rbh-pv-portal .rbh-p-toast { font-size: 10px; padding: 5px 11px 5px 9px; }
        #rbh-pv-portal .rbh-round-bubble { font-size: 10.5px; padding: 5px 11px 5px 8px; }
        #rbh-pv-portal .rbh-rf-num { font-size: 12px; }
      }
    `;portal.appendChild(st);document.documentElement.appendChild(portal);return portal;}
let portalToastTimer=0;let portalToastRemoveTimer=0;function showPortalToast(text,tone='info'){const portal=ensurePortal();clearTimeout(portalToastTimer);clearTimeout(portalToastRemoveTimer);portal.querySelectorAll('.rbh-p-toast').forEach((n)=>n.remove());const t=document.createElement('div');t.className=`rbh-p-toast ${tone}`;t.innerHTML=`<svg class="rbh-pt-ring" viewBox="0 0 14 14" aria-hidden="true">`+`<circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4"/>`+`<circle class="rbh-pt-ring-fg" cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" transform="rotate(-90 7 7)"/>`+`</svg><span class="rbh-pt-msg">${escHtml(text)}</span>`;portal.appendChild(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('show')));portalToastTimer=setTimeout(()=>{t.classList.remove('show');portalToastRemoveTimer=setTimeout(()=>t.remove(),760);},3000);}
let roundBubbleTimer=0;let roundBubbleRemoveTimer=0;let roundBubbleReqSeq=0;let lastCheckedChatKey='';let lastShownBubbleVisitKey='';let lastShownBubbleRounds=-1;let chatRouteDebounceTimer=0;const bridgeSessionMetaMap=new Map();function hideRoundReminderBubble(){clearTimeout(roundBubbleTimer);clearTimeout(roundBubbleRemoveTimer);const portal=document.getElementById('rbh-pv-portal');if(!portal)return;portal.querySelectorAll('.rbh-round-bubble').forEach((b)=>{b.classList.remove('show');setTimeout(()=>{try{b.remove();}catch(_){}},520);});}
function showRoundReminderBubble(charName,rounds,visitKey=''){const rNum=Number(rounds)||0;if(visitKey&&visitKey===lastShownBubbleVisitKey&&rNum===lastShownBubbleRounds)return;if(visitKey){lastShownBubbleVisitKey=visitKey;lastShownBubbleRounds=rNum;}
const portal=ensurePortal();clearTimeout(roundBubbleTimer);clearTimeout(roundBubbleRemoveTimer);portal.querySelectorAll('.rbh-round-bubble').forEach((n)=>n.remove());const b=document.createElement('div');b.className='rbh-round-bubble';b.innerHTML=`
      <span class="rbh-rb-star" aria-hidden="true">${ico('starBadge')}</span>
      <span class="rbh-rb-txt">当前对话 <b style="color:#4E76A8;">${rNum}</b> 轮</span>
    `;portal.appendChild(b);const scheduleHide=(ms)=>{clearTimeout(roundBubbleTimer);clearTimeout(roundBubbleRemoveTimer);roundBubbleTimer=setTimeout(()=>{b.classList.remove('show');roundBubbleRemoveTimer=setTimeout(()=>b.remove(),800);},ms);};b.addEventListener('mouseenter',()=>{clearTimeout(roundBubbleTimer);clearTimeout(roundBubbleRemoveTimer);});b.addEventListener('mouseleave',()=>scheduleHide(2800));requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('show')));scheduleHide(5200);}
function getActiveChatContext(){const mChat=location.pathname.match(/\/chat\/([^/?#]*?)__([a-f0-9]{16,36})/i);if(!mChat)return null;const slugName=(()=>{try{return decodeURIComponent(mChat[1]||'');}catch(_){return mChat[1]||'';}})();const momentId=mChat[2];const sessionId=new URLSearchParams(location.search).get('sessionId')||'';const hitSess=(sessionId?state.sessions.find((s)=>s.sessionId===sessionId):null)||state.sessions.find((s)=>s.momentId===momentId)||null;const mObj=state.momentsMap.get(momentId)||null;const characterId=(hitSess&&hitSess.characterId)||(mObj&&mObj.characterId)||'';const characterName=(hitSess&&hitSess.characterName)||(mObj&&mObj.charName)||slugName||'当前角色';return{momentId,sessionId,slugName,characterId,characterName,visitKey:`${momentId}|${sessionId}`};}
function applyActiveSessionMetaToCache(ctx,meta){if(!ctx||!meta)return null;const rounds=Number(meta.rounds!=null?meta.rounds:(meta.roundCount||0))||0;const resolvedSid=String(meta.sessionId||ctx.sessionId||'').trim();const latestTs=Number(meta.lastResponseTs||0)||parseDateTimestamp(meta.lastAt||meta.lastResponseAt||'');let targetSess=resolvedSid?state.sessions.find((s)=>s.sessionId===resolvedSid):null;if(!targetSess&&ctx.momentId&&!ctx.sessionId){const sameMoment=state.sessions.filter((s)=>s.momentId===ctx.momentId).sort((a,b)=>(b.lastResponseTs||0)-(a.lastResponseTs||0));if(sameMoment.length)targetSess=sameMoment[0];}
const mObj=state.momentsMap.get(ctx.momentId)||null;const cObj=(mObj&&mObj.characterId)?state.charsMap.get(mObj.characterId):null;const displayName=(targetSess&&targetSess.characterName)||(mObj&&mObj.charName)||ctx.slugName||'当前角色';if(targetSess){targetSess.roundCount=rounds;if(latestTs&&latestTs>=(targetSess.lastResponseTs||0)){targetSess.lastResponseTs=latestTs;targetSess.lastResponseAt=String(meta.lastAt||meta.lastResponseAt||targetSess.lastResponseAt||'');}
if(meta.lastQuery)targetSess.lastQuery=String(meta.lastQuery).slice(0,120);}else if(resolvedSid||rounds>0){state.sessions.unshift({sessionId:resolvedSid||`active_${ctx.momentId}`,momentId:ctx.momentId,characterId:(mObj&&mObj.characterId)||'',characterName:displayName,title:(mObj&&mObj.title)||displayName,customTitle:'',authorId:(mObj&&mObj.authorId)||(cObj&&cObj.authorId)||'',avatarUrl:(mObj&&mObj.avatarUrl)||(cObj&&cObj.avatarUrl)||'',isTop:false,isReadonly:false,roundCount:rounds,lastResponseAt:String(meta.lastAt||meta.lastResponseAt||''),lastResponseTs:latestTs||Date.now(),lastQuery:meta.lastQuery?String(meta.lastQuery).slice(0,120):'',});}
if(mObj){mObj.hasChat=rounds>0||mObj.hasChat;mObj.roundCount=Math.max(rounds,Number(mObj.roundCount||0));if(resolvedSid)mObj.lastSessionId=resolvedSid;if(latestTs)mObj.lastChatAt=Math.max(latestTs,Number(mObj.lastChatAt||0));}
scheduleSaveCache();if(uiReady&&state.view==='archives')renderArchivesListOnly();return{rounds,displayName,sessionId:resolvedSid};}
function onBridgeSessionMeta(d){if(!d)return;const entry={sessionId:String(d.sessionId||'').trim(),momentId:String(d.momentId||'').trim(),rounds:Number(d.rounds||0)||0,lastAt:String(d.lastAt||''),lastQuery:String(d.lastQuery||''),ts:Date.now(),};if(entry.sessionId)bridgeSessionMetaMap.set(`sid:${entry.sessionId}`,entry);if(entry.momentId)bridgeSessionMetaMap.set(`mid:${entry.momentId}`,entry);const ctx=getActiveChatContext();if(!ctx)return;const matchSid=ctx.sessionId&&entry.sessionId&&ctx.sessionId===entry.sessionId;const matchMid=!ctx.sessionId&&entry.momentId&&ctx.momentId===entry.momentId;if(!matchSid&&!matchMid)return;const applied=applyActiveSessionMetaToCache(ctx,entry);if(applied&&state.roundRemindEnabled&&lastCheckedChatKey===ctx.visitKey){showRoundReminderBubble(applied.displayName,applied.rounds,ctx.visitKey);}}
function onBridgeHistoryMeta(rawList){if(!Array.isArray(rawList)||!rawList.length)return;const items=rawList.map(normalizeRawHistorySession).filter(Boolean);if(!items.length)return;items.forEach((it)=>upsertSessionIntoCache(it));scheduleSaveCache();if(uiReady&&state.view==='archives')renderArchivesListOnly();}
let activeChatRefreshInFlight=null;async function refreshCurrentActiveChatSession(opts={}){const{showBubble=false,preferLight=true,seq=null}=opts;const ctx=getActiveChatContext();if(!ctx)return null;const mySeq=seq!=null?seq:++roundBubbleReqSeq;const canPopNow=()=>{if(!showBubble||!state.roundRemindEnabled||mySeq!==roundBubbleReqSeq)return false;const nowCtx=getActiveChatContext();return Boolean(nowCtx&&nowCtx.visitKey===ctx.visitKey);};const bHit=(ctx.sessionId?bridgeSessionMetaMap.get(`sid:${ctx.sessionId}`):null)||(!ctx.sessionId?bridgeSessionMetaMap.get(`mid:${ctx.momentId}`):null);if(bHit&&(Date.now()-bHit.ts)<8000){const res0=applyActiveSessionMetaToCache(ctx,bHit);if(res0&&canPopNow())showRoundReminderBubble(res0.displayName,res0.rounds,ctx.visitKey);return res0;}
if(activeChatRefreshInFlight&&!showBubble)return activeChatRefreshInFlight;const task=(async()=>{try{if(preferLight){try{const recent=await apiGetRecentSessionHistory(20,0);if(recent.length){recent.forEach((r)=>upsertSessionIntoCache(r));let hit=ctx.sessionId?recent.find((r)=>r.sessionId===ctx.sessionId):recent.find((r)=>r.momentId===ctx.momentId);if(hit){const res1=applyActiveSessionMetaToCache(ctx,hit);if(res1&&canPopNow())showRoundReminderBubble(res1.displayName,res1.rounds,ctx.visitKey);return res1;}}}catch(_){}}
const cachedHit=ctx.sessionId?state.sessions.find((s)=>s.sessionId===ctx.sessionId):state.sessions.filter((s)=>s.momentId===ctx.momentId).sort((a,b)=>(b.lastResponseTs||0)-(a.lastResponseTs||0))[0];if(cachedHit&&cachedHit.roundCount>0&&canPopNow()){showRoundReminderBubble(cachedHit.characterName||ctx.characterName,cachedHit.roundCount,ctx.visitKey);}
const bHit2=(ctx.sessionId?bridgeSessionMetaMap.get(`sid:${ctx.sessionId}`):null)||(!ctx.sessionId?bridgeSessionMetaMap.get(`mid:${ctx.momentId}`):null);if(bHit2&&(Date.now()-bHit2.ts)<10000){const res2=applyActiveSessionMetaToCache(ctx,bHit2);if(res2&&canPopNow())showRoundReminderBubble(res2.displayName,res2.rounds,ctx.visitKey);return res2;}
const msgs=ctx.sessionId?await apiGetSessionMessages(ctx.sessionId):await apiGetLatestMomentMessages(ctx.momentId);if(!Array.isArray(msgs))return null;const ordered=normalizeSessionMessagesOrder(msgs);const rounds=countConversationRounds(ordered);const lastMsg=ordered.length?ordered[ordered.length-1]:null;const lastUserMsg=[...ordered].reverse().find((x)=>x&&x.role==='user')||null;const resolvedSid=ctx.sessionId||String((lastMsg&&lastMsg.session_id)||(ordered[0]&&ordered[0].session_id)||'').trim();const resFull=applyActiveSessionMetaToCache(ctx,{sessionId:resolvedSid,rounds,lastAt:lastMsg?String(lastMsg.created_at||''):'',lastQuery:lastUserMsg&&lastUserMsg.text?String(lastUserMsg.text).slice(0,120):'',});if(resFull&&canPopNow())showRoundReminderBubble(resFull.displayName,resFull.rounds,ctx.visitKey);return resFull;}catch(_){return null;}finally{activeChatRefreshInFlight=null;}})();activeChatRefreshInFlight=task;return task;}
async function checkAndNotifyCurrentChatRound(force=false){const ctx=getActiveChatContext();if(!ctx){lastCheckedChatKey='';lastShownBubbleVisitKey='';lastShownBubbleRounds=-1;roundBubbleReqSeq++;hideRoundReminderBubble();return;}
if(!force&&ctx.visitKey===lastCheckedChatKey)return;lastCheckedChatKey=ctx.visitKey;lastShownBubbleVisitKey='';lastShownBubbleRounds=-1;const mySeq=++roundBubbleReqSeq;await refreshCurrentActiveChatSession({showBubble:state.roundRemindEnabled,preferLight:true,seq:mySeq});}
function consumePendingAccountFormEmail(){try{const raw=W.sessionStorage.getItem(ACCOUNT_FORM_PENDING_KEY);if(!raw)return;W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY);const obj=JSON.parse(raw);if(!obj||!obj.email||(Date.now()-Number(obj.ts||0))>150000)return;setTimeout(()=>{const inp=document.querySelector('input[type="email"], input[name="email"]');if(inp){const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;if(setter)setter.call(inp,obj.email);else inp.value=obj.email;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));showPortalToast(`已自动填入账号邮箱（${obj.note||obj.email}）`,'ok');}},900);}catch(_){}}
function installChatRouteWatcher(){state.pageScopeKey=computePageScopeKey(location.href);let lastHref=location.href;const scheduleCheck=(delayMs=250)=>{clearTimeout(chatRouteDebounceTimer);if(!getActiveChatContext()){void checkAndNotifyCurrentChatRound(false);return;}
chatRouteDebounceTimer=setTimeout(()=>void checkAndNotifyCurrentChatRound(false),delayMs);};const onUrlChange=()=>{if(location.href===lastHref)return;lastHref=location.href;resetCurrentPageCaptureOnRouteChange();if(uiReady&&state.view==='archives')renderArchivesListOnly();scheduleCheck(250);};try{const origPush=history.pushState;const origReplace=history.replaceState;history.pushState=function(){const r=origPush.apply(this,arguments);onUrlChange();return r;};history.replaceState=function(){const r=origReplace.apply(this,arguments);onUrlChange();return r;};W.addEventListener('popstate',onUrlChange);}catch(_){}
setInterval(onUrlChange,800);scheduleCheck(250);consumePendingAccountFormEmail();}
async function openAccountEditorModal(existingAcc=null,prefillCurrent=false){const portal=ensurePortal();portal.querySelectorAll('.rbh-mask.acc-mask').forEach((m)=>m.remove());const isEdit=Boolean(existingAcc);const hasPwd=isEdit?Boolean(await getAccountCred(existingAcc.id)):false;const cur=prefillCurrent?(state.currentUser||await syncCurrentUserSnapshot(true)):null;const initNote=isEdit?existingAcc.note:(cur&&cur.name?cur.name:'');const initEmail=isEdit?existingAcc.email:(cur&&cur.email?cur.email:'');const canSavePwd=hasGmVaultSupport();const mask=document.createElement('div');mask.className='rbh-mask acc-mask';mask.innerHTML=`
      <div class="rbh-dialog">
        <div class="rbh-d-head">
          <span>${isEdit?`编辑账号 · ${escHtml(existingAcc.note)}`:(prefillCurrent?'保存当前登录账号':'添加 Rubii 账号')}</span>
          <button type="button" class="rbh-d-close" data-close aria-label="关闭">${ico('close')}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <div>
            <div style="font-size:11.5px;font-weight:750;margin-bottom:4px;color:#3E3431;">账号备注</div>
            <input type="text" class="rbh-d-input" id="acc-note" placeholder="如：大号 / 小号1" value="${escHtml(initNote)}">
          </div>
          <div>
            <div style="font-size:11.5px;font-weight:750;margin-bottom:4px;color:#3E3431;">登录邮箱（必填）</div>
            <input type="email" class="rbh-d-input" id="acc-email" placeholder="example@qq.com" value="${escHtml(initEmail)}">
          </div>
          <div>
            <div style="font-size:11.5px;font-weight:750;margin-bottom:4px;color:#3E3431;">登录密码（选填；保存后支持一键切换与静默签到）</div>
            <div style="position:relative;display:flex;align-items:center;">
              <input type="password" class="rbh-d-input" id="acc-pwd" autocomplete="new-password" style="padding-right:36px;" placeholder="${hasPwd?'已保存密码，留空保持不变':(canSavePwd?'留空则切换时仅复制邮箱':'当前环境不支持安全存密')}" ${canSavePwd?'':'disabled'}>
              ${canSavePwd?`<button type="button" id="acc-eye" aria-label="显示密码" style="position:absolute;right:6px;width:24px;height:24px;border:0;background:transparent;color:#7A8CA2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;">${ico('eye')}</button>`:''}
            </div>
            <div style="font-size:10px;color:#766E6B;margin-top:4px;line-height:1.45;">密码仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Rubii 官方接口。</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
          <div>${hasPwd?'<button type="button" class="rbh-d-btn danger" id="acc-clr-pwd">清除密码</button>':''}</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="rbh-d-btn" data-close>取消</button>
            <button type="button" class="rbh-d-btn primary" id="acc-save">${isEdit?'保存修改':'保存账号'}</button>
          </div>
        </div>
      </div>
    `;portal.appendChild(mask);const noteInp=mask.querySelector('#acc-note');const emailInp=mask.querySelector('#acc-email');const pwdInp=mask.querySelector('#acc-pwd');const eyeBtn=mask.querySelector('#acc-eye');const saveBtn=mask.querySelector('#acc-save');const closeModal=()=>{if(pwdInp){pwdInp.type='password';pwdInp.value='';}mask.remove();};mask.addEventListener('click',(e)=>{if(e.target===mask)closeModal();});mask.querySelectorAll('[data-close]').forEach((b)=>{b.onclick=closeModal;});if(eyeBtn&&pwdInp){eyeBtn.onclick=()=>{const show=pwdInp.type==='password';pwdInp.type=show?'text':'password';eyeBtn.innerHTML=show?ico('eyeOff'):ico('eye');};}
mask.querySelector('#acc-clr-pwd')?.addEventListener('click',async()=>{if(!W.confirm(`确认清除「${existingAcc.note}」已保存的密码吗？`))return;await clearAccountCred(existingAcc.id);existingAcc.hasPwd=false;await saveAccountVault();closeModal();showPortalToast('已清除保存的密码','ok');renderAll();});saveBtn.onclick=async()=>{const email=String(emailInp.value||'').trim();const note=String(noteInp.value||'').trim()||email.split('@')[0]||'未命名账号';const pwd=String(pwdInp.value||'');if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showPortalToast('请输入有效邮箱','warn');return;}
const dup=state.savedAccounts.find((a)=>a.email.toLowerCase()===email.toLowerCase()&&(!isEdit||a.id!==existingAcc.id));if(dup){showPortalToast(`邮箱已存在（备注：${dup.note}）`,'warn');return;}
saveBtn.disabled=true;if(isEdit){existingAcc.note=note;existingAcc.email=email;if(pwd){await setAccountCred(existingAcc.id,pwd);existingAcc.hasPwd=true;existingAcc.lastErr='';}}else{const newAcc={id:`acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,note,email,userId:cur?cur.id:'',uid:cur?cur.uid:'',scope:cur?computeScopeFromUid(cur.id):'',username:cur?cur.name:'',avatarUrl:cur?cur.avatarUrl:'',hasPwd:false,token:cur?cur.token:null,plusExpiresAt:cur?cur.plusExpiresAt:'',proExpiresAt:cur?cur.proExpiresAt:'',premiumExpiresAt:cur?cur.premiumExpiresAt:'',isRubiiPlus:cur?cur.isRubiiPlus:false,vipBadges:cur?cur.vipBadges:[],lastCheckInDate:cur&&cur.checkedInToday?getTodayUtcDateKey():'',lastCheckInReward:cur?cur.todayReward:0,lastCheckInAt:cur?cur.todayCheckInAt:'',infoUpdatedAt:cur?Date.now():0,lastErr:'',};if(pwd){await setAccountCred(newAcc.id,pwd);newAcc.hasPwd=true;}
state.savedAccounts.push(newAcc);}
await saveAccountVault();closeModal();showPortalToast(`已保存账号「${note}」`,'ok');renderAll();};}
function openQuickAddToCollectionModal(targetOrMoments,targetType='moment',displayName=''){const isBatch=Array.isArray(targetOrMoments);const batchList=isBatch?targetOrMoments.filter((m)=>m&&m.id):[];if(isBatch&&!batchList.length){showToast('请先勾选时刻','warn');return;}
const portal=ensurePortal();portal.querySelectorAll('.rbh-mask.pickcol-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='rbh-mask pickcol-mask';let filterKw='';const renderList=()=>{const q=filterKw.trim().toLowerCase();const filtered=state.collections.filter((c)=>!q||String(c.title||'').toLowerCase().includes(q));const listBox=mask.querySelector('#pc-list');if(!listBox)return;listBox.innerHTML=filtered.length?filtered.map((c)=>`
        <button type="button" class="rbh-d-btn" data-cid="${escHtml(c._id)}" title="加入收藏夹：${escHtml(c.title)}" style="justify-content:space-between;width:100%;border-radius:12px;padding:8px 11px;">
          <span style="display:inline-flex;align-items:center;gap:5px;">${c.is_public?ico('globe'):ico('lock')}<span>${escHtml(c.title)}</span></span>
          <span style="font-size:10.5px;color:#766E6B;">${c.item_count||0} 项</span>
        </button>
      `).join(''):'<div style="text-align:center;font-size:11.5px;color:#9C9694;padding:16px;">暂无匹配收藏夹，点击下方新建即可</div>';listBox.querySelectorAll('[data-cid]').forEach((btn)=>{btn.onclick=async()=>{const cid=btn.dataset.cid;const colObj=state.collections.find((x)=>x._id===cid);const colTitle=colObj?colObj.title:'目标收藏夹';if(isBatch){mask.remove();await batchAddMomentsToCollection(cid,batchList,'');return;}
if(!W.confirm(`确认将「${displayName||'该时刻'}」加入收藏夹「${colTitle}」吗？`))return;btn.disabled=true;try{await apiAddToCollection(cid,targetOrMoments,targetType);addCollectionMemberId(cid,targetOrMoments);if(colObj&&typeof colObj.item_count==='number')colObj.item_count+=1;const cachedDet=state.collectionDetailMap.get(cid);if(cachedDet&&Array.isArray(cachedDet.items)&&!cachedDet.items.some((x)=>x.targetId===String(targetOrMoments))){const liveM=state.momentsMap.get(String(targetOrMoments))||null;cachedDet.items.unshift({targetType,targetId:String(targetOrMoments),moment:liveM,card:null});}
scheduleSaveCache();mask.remove();showToast(`已加入「${colTitle}」`,'ok');renderAll();}catch(err){btn.disabled=false;showPortalToast(isRateLimitError(err)?'操作过于频繁，请稍后再试':`加入失败：${err&&err.message?err.message:err}`,'err');}};});};const headText=isBatch?`批量加入收藏夹（已选 ${batchList.length} 个时刻）`:`加入指定收藏夹 · ${escHtml(String(displayName||'').slice(0,18))}`;mask.innerHTML=`
      <div class="rbh-dialog">
        <div class="rbh-d-head">
          <span>${headText}</span>
          <button type="button" class="rbh-d-close" data-close title="关闭弹窗" aria-label="关闭">${ico('close')}</button>
        </div>
        <input type="text" class="rbh-d-input" id="pc-search" placeholder="搜索收藏夹名称..." style="height:30px;">
        <div class="rbh-d-body" id="pc-list" style="display:flex;flex-direction:column;gap:6px;"></div>
        <div style="display:flex;gap:6px;justify-content:space-between;">
          <button type="button" class="rbh-d-btn" id="pc-new" title="新建收藏夹">${ico('plus')}<span>新建收藏夹</span></button>
          <button type="button" class="rbh-d-btn" data-close>取消</button>
        </div>
      </div>
    `;portal.appendChild(mask);renderList();mask.addEventListener('click',(e)=>{if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=>{b.onclick=()=>mask.remove();});mask.querySelector('#pc-search').oninput=(e)=>{filterKw=e.target.value;renderList();};mask.querySelector('#pc-new').onclick=async()=>{const nid=await createCollectionQuick();if(nid){mask.remove();openQuickAddToCollectionModal(targetOrMoments,targetType,displayName);}};}
function openQuickSendModal(momentObj){if(!momentObj||!momentObj.id)return;if(!state.modelsLoaded)void loadModelsList(false);const portal=ensurePortal();portal.querySelectorAll('.rbh-mask.qs-mask').forEach((m)=>m.remove());const bySeries=new Map();state.models.forEach((m)=>{if(!bySeries.has(m.series))bySeries.set(m.series,[]);bySeries.get(m.series).push(m);});const optsHtml=[...bySeries.entries()].map(([sName,list])=>`<optgroup label="${escHtml(sName)}">${list.map((m)=>`<option value="${escHtml(m.model)}" ${state.selectedModel===m.model?'selected':''}>${escHtml(m.name)} (${escHtml(m.model)})${m.fixPrice?` · ${m.fixPrice} Ruby`:''}</option>`).join('')}</optgroup>`).join('');const mask=document.createElement('div');mask.className='rbh-mask qs-mask';mask.innerHTML=`
      <div class="rbh-dialog">
        <div class="rbh-d-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">快发打招呼 · ${escHtml(momentObj.charName||'角色')}</span>
          <button type="button" class="rbh-d-close" data-close title="关闭" aria-label="关闭">${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#557CAB;background:rgba(255,255,255,0.82);padding:7px 10px;border-radius:11px;border:1px solid rgba(203,216,232,0.72);">
          目标时刻：<b>${escHtml(getMomentDisplayTitle(momentObj))}</b>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div>
            <div style="font-size:11px;font-weight:750;margin-bottom:4px;color:#3E3431;">选择模型</div>
            <select class="rbh-d-input" id="qs-model" style="height:33px;">${optsHtml}</select>
          </div>
          <div>
            <div style="font-size:11px;font-weight:750;margin-bottom:4px;color:#3E3431;">发送内容</div>
            <input type="text" class="rbh-d-input" id="qs-msg" placeholder="输入打招呼内容（默认 hi）" value="${escHtml(state.sayHiMessage||'hi')}">
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:4px;">
          <button type="button" class="rbh-d-btn" data-close>取消</button>
          <button type="button" class="rbh-d-btn primary" id="qs-send">${ico('send')}<span>确认静默发送</span></button>
        </div>
      </div>
    `;portal.appendChild(mask);const closeModal=()=>mask.remove();mask.addEventListener('click',(e)=>{if(e.target===mask)closeModal();});mask.querySelectorAll('[data-close]').forEach((b)=>{b.onclick=closeModal;});const msgInp=mask.querySelector('#qs-msg');const modelSel=mask.querySelector('#qs-model');mask.querySelector('#qs-send').onclick=async()=>{state.selectedModel=modelSel.value||state.selectedModel;state.sayHiMessage=String(msgInp.value||'hi').trim()||'hi';scheduleSaveCache();closeModal();await sendSayHiToMoments([momentObj],true);};}
async function openArchivePreviewModal(sess){if(!sess||!sess.sessionId)return;const portal=ensurePortal();portal.querySelectorAll('.rbh-mask.pv-mask').forEach((m)=>m.remove());const mask=document.createElement('div');mask.className='rbh-mask pv-mask';mask.innerHTML=`
      <div class="rbh-dialog preview-wide">
        <div class="rbh-d-head">
          <div style="display:flex;align-items:center;gap:7px;min-width:0;flex:1;">
            <span id="pv-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(sess.characterName)} · ${escHtml(sess.customTitle||sess.title||'对话预览')}</span>
            <button type="button" class="rbh-d-btn" id="pv-rename" title="修改此对话名称" style="padding:3px 9px;font-size:10.5px;">${ico('edit')}<span>改名</span></button>
          </div>
          <button type="button" class="rbh-d-close" data-close title="关闭预览" aria-label="关闭">${ico('close')}</button>
        </div>
        <div style="font-size:10.5px;color:#557CAB;margin-top:-5px;flex-shrink:0;">
          当前为阅读模式 · 支持划选或开启「点选模式」多段折叠/隐藏，导出可选原版或纯净版
        </div>
        <div class="rbh-pv-toolbar">
          <div style="font-size:10.5px;color:#766E6B;" id="pv-meta">正在读取完整对话内容...</div>
          <div class="rbh-pv-row">
            <span class="rbh-pv-tag-lbl">选择工具</span>
            <button type="button" class="rbh-d-btn primary" id="pv-hide-tags" title="过滤状态栏与思维链标签"><span>隐藏标签</span>${ico('check')}</button>
            <button type="button" class="rbh-d-btn" id="pv-pick-mode" title="按行点选多段后折叠或隐藏（手机端推荐）"><span>点选模式</span></button>
            <button type="button" class="rbh-d-btn" id="pv-manage-hf" title="管理已隐藏与已折叠内容">隐藏/折叠 (0)</button>
          </div>
          <div class="rbh-pv-row">
            <span class="rbh-pv-tag-lbl">对话操作</span>
            <button type="button" class="rbh-d-btn" id="pv-popout" title="在新标签页全屏放大阅读">${ico('resize')}<span>新页放大</span></button>
            <button type="button" class="rbh-d-btn" id="pv-exp-raw" title="导出无删减原版TXT">${ico('download')}<span>导出原版</span></button>
            <button type="button" class="rbh-d-btn primary" id="pv-exp-pure" title="导出清理标签与隐藏段后的纯净版TXT">${ico('download')}<span>导出纯净版</span></button>
            <button type="button" class="rbh-d-btn danger" id="pv-del" title="删除此历史对话" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
        <input type="text" class="rbh-d-input" id="pv-search" placeholder="在本页内容中搜索关键词高亮..." style="height:31px;flex-shrink:0;">
        <div class="rbh-d-body" id="pv-body">
          <div style="text-align:center;padding:32px 12px;font-size:11.5px;color:#766E6B;">正在加载全部对话记录...</div>
        </div>
        <div class="rbh-pv-selbar" id="pv-selbar" hidden>
          <span id="pv-sel-info" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">已选中</span>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button type="button" class="rbh-d-btn" id="pv-sel-fold" title="折叠收纳（导出保留）">${ico('fold')}<span>折叠</span></button>
            <button type="button" class="rbh-d-btn danger" id="pv-sel-hide" title="隐藏（纯净版导出剔除）">${ico('eyeOff')}<span>隐藏</span></button>
            <button type="button" class="rbh-d-btn" id="pv-sel-cancel" title="取消选择">取消</button>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;padding-top:4px;border-top:1px dashed rgba(203,216,232,0.78);">
          <button type="button" class="rbh-d-btn" id="pv-prev" title="上一页">上一页</button>
          <span style="font-size:11px;font-weight:750;color:#4C4340;" id="pv-page-lbl">第 1 / 1 页</span>
          <div style="display:flex;gap:5px;">
            <button type="button" class="rbh-d-btn" id="pv-next" title="下一页">下一页</button>
            <button type="button" class="rbh-d-btn" id="pv-last" title="跳到最后一页最新对话">最新</button>
          </div>
        </div>
        <div style="font-size:9.5px;color:#9C9694;text-align:center;margin-top:-4px;flex-shrink:0;">
          提示：隐藏内容会在导出纯净版时剔除；折叠仅作阅读收纳，原版与纯净版导出均完整保留。
        </div>
      </div>
    `;portal.appendChild(mask);const savedRule=getSessionPvRule(sess.sessionId);const pvState={msgs:[],page:1,pageSize:10,hideTags:true,pickMode:false,search:'',hiddenIdxSet:new Set((savedRule.hiddenIdx||[]).map(Number)),foldedIdxSet:new Set((savedRule.foldedIdx||[]).map(Number)),hiddenSnippetsMap:new Map(Object.entries(savedRule.snippets||{}).map(([k,v])=>[Number(k),Array.isArray(v)?v.slice():[]])),foldedRangesMap:new Map(Object.entries(savedRule.folds||{}).map(([k,v])=>[Number(k),Array.isArray(v)?v.slice():[]])),pendingSwipe:null,pickedBubbleIdx:-1,pickedLineIndices:new Set(),};const persistPvRules=()=>{const rule={hiddenIdx:[...pvState.hiddenIdxSet],foldedIdx:[...pvState.foldedIdxSet],snippets:Object.fromEntries([...pvState.hiddenSnippetsMap.entries()].filter(([,arr])=>arr.length)),folds:Object.fromEntries([...pvState.foldedRangesMap.entries()].filter(([,arr])=>arr.length)),};state.pvHiddenBySession.set(sess.sessionId,rule);void savePvHiddenCacheNow();};const bodyEl=mask.querySelector('#pv-body');const metaEl=mask.querySelector('#pv-meta');const pageLblEl=mask.querySelector('#pv-page-lbl');const hideTagsBtn=mask.querySelector('#pv-hide-tags');const pickModeBtn=mask.querySelector('#pv-pick-mode');const manageHfBtn=mask.querySelector('#pv-manage-hf');const selBarEl=mask.querySelector('#pv-selbar');const selInfoEl=mask.querySelector('#pv-sel-info');const prevBtn=mask.querySelector('#pv-prev');const nextBtn=mask.querySelector('#pv-next');const lastBtn=mask.querySelector('#pv-last');const clearSelectionState=()=>{pvState.pendingSwipe=null;pvState.pickedBubbleIdx=-1;pvState.pickedLineIndices.clear();selBarEl.hidden=true;bodyEl.querySelectorAll('.rbh-pv-line.is-picked').forEach((n)=>n.classList.remove('is-picked'));try{W.getSelection()?.removeAllRanges();}catch(_){}};const onDocSelectionChange=()=>{if(pvState.pickMode||!document.body.contains(mask))return;const sel=W.getSelection?W.getSelection():null;if(!sel||sel.isCollapsed){if(pvState.pendingSwipe){pvState.pendingSwipe=null;selBarEl.hidden=true;}
return;}
const txt=String(sel.toString()||'').trim();if(txt.length<2)return;const aNode=sel.anchorNode&&sel.anchorNode.nodeType===3?sel.anchorNode.parentElement:sel.anchorNode;const fNode=sel.focusNode&&sel.focusNode.nodeType===3?sel.focusNode.parentElement:sel.focusNode;const aBox=aNode&&aNode.closest?aNode.closest('[data-pv-text]'):null;const fBox=fNode&&fNode.closest?fNode.closest('[data-pv-text]'):null;if(!aBox||!fBox||aBox!==fBox||!bodyEl.contains(aBox))return;const idx=Number(aBox.dataset.pvText);pvState.pendingSwipe={idx,text:txt};selInfoEl.textContent=`已选中 #${idx+1} · ${txt.length} 字`;selBarEl.hidden=false;};document.addEventListener('selectionchange',onDocSelectionChange);const closeModal=()=>{document.removeEventListener('selectionchange',onDocSelectionChange);mask.remove();};mask.addEventListener('click',(e)=>{if(e.target===mask)closeModal();});mask.querySelectorAll('[data-close]').forEach((b)=>{b.onclick=closeModal;});const highlightHtml=(plainText,kw)=>{const escaped=escHtml(plainText);const q=String(kw||'').trim();if(!q)return escaped;const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');return escaped.replace(re,(m)=>`<mark>${m}</mark>`);};const getProcessedTextForMsg=(idx,rawText,applyHidden=true)=>{let txt=pvState.hideTags?cleanLayer2Pure(rawText||''):cleanLayer1Base(rawText||'');if(applyHidden&&pvState.hiddenSnippetsMap.has(idx)){const entries=pvState.hiddenSnippetsMap.get(idx)||[];for(const ent of entries){const r=findAnchorRangeInText(txt,ent);if(r)txt=(txt.slice(0,r.start)+txt.slice(r.end)).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}}
return txt;};const renderTextWithInlineFolds=(idx,txt)=>{const folds=pvState.foldedRangesMap.get(idx)||[];if(!folds.length)return highlightHtml(txt,pvState.search);const ranges=[];for(const f of folds){const r=findAnchorRangeInText(txt,f);if(r&&r.end>r.start)ranges.push({...r,title:f.title||f.preview||'已折叠片段'});}
if(!ranges.length)return highlightHtml(txt,pvState.search);ranges.sort((a,b)=>a.start-b.start);let cursor=0;let html='';for(const r of ranges){if(r.start<cursor)continue;if(r.start>cursor)html+=highlightHtml(txt.slice(cursor,r.start),pvState.search);const inner=txt.slice(r.start,r.end);const sumTitle=(inner.split('\n').find((l)=>l.trim())||r.title).slice(0,56);html+=`<details class="rbh-pv-inline-fold"><summary>已折叠：${escHtml(sumTitle)}</summary><div style="margin-top:4px;">${highlightHtml(inner,pvState.search)}</div></details>`;cursor=r.end;}
if(cursor<txt.length)html+=highlightHtml(txt.slice(cursor),pvState.search);return html;};const updateHfCount=()=>{let hCount=pvState.hiddenIdxSet.size;for(const arr of pvState.hiddenSnippetsMap.values())hCount+=arr.length;let fCount=pvState.foldedIdxSet.size;for(const arr of pvState.foldedRangesMap.values())fCount+=arr.length;manageHfBtn.textContent=`隐藏/折叠 (${hCount+fCount})`;};const renderPage=(preserveAnchorIdx=-1)=>{let savedOffset=null;if(preserveAnchorIdx>=0){const oldEl=bodyEl.querySelector(`.rbh-pv-msg[data-pv-idx="${preserveAnchorIdx}"]`);if(oldEl)savedOffset=oldEl.getBoundingClientRect().top-bodyEl.getBoundingClientRect().top;}
const total=pvState.msgs.length;const totalPages=Math.max(1,Math.ceil(total/pvState.pageSize));pvState.page=Math.max(1,Math.min(totalPages,pvState.page));const estRounds=countConversationRounds(pvState.msgs)||Number(sess.roundCount||0);metaEl.textContent=`共 ${total} 条（约 ${estRounds} 轮）· 每页 ${pvState.pageSize} 条`;pageLblEl.textContent=`第 ${pvState.page} / ${totalPages} 页`;prevBtn.disabled=pvState.page<=1;nextBtn.disabled=pvState.page>=totalPages;lastBtn.disabled=pvState.page>=totalPages;hideTagsBtn.className=`rbh-d-btn ${pvState.hideTags?'primary':''}`;hideTagsBtn.innerHTML=pvState.hideTags?`<span>隐藏标签</span>${ico('check')}`:'<span>隐藏标签</span>';pickModeBtn.className=`rbh-d-btn ${pvState.pickMode?'primary':''}`;pickModeBtn.innerHTML=pvState.pickMode?`<span>点选模式</span>${ico('check')}`:'<span>点选模式</span>';updateHfCount();if(!total){bodyEl.innerHTML='<div style="text-align:center;padding:28px;font-size:11.5px;color:#9C9694;">该会话暂无消息记录</div>';return;}
const start=(pvState.page-1)*pvState.pageSize;const slice=pvState.msgs.slice(start,start+pvState.pageSize);bodyEl.innerHTML=slice.map((m,localI)=>{const idx=start+localI;const isUser=m.role==='user';const who=isUser?'我':(sess.characterName||'角色');const tm=m.created_at?formatDateTimeShort(m.created_at):'';const isHidden=pvState.hiddenIdxSet.has(idx);const isFolded=pvState.foldedIdxSet.has(idx);if(isHidden){return`
            <div class="rbh-pv-msg ${isUser?'is-user':''}" data-pv-idx="${idx}" style="opacity:0.65;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;color:#766E6B;">
                <span>#${idx+1} · ${escHtml(who)}（已隐藏，导出纯净版时剔除）</span>
                <button type="button" class="rbh-pv-eye" data-pv-eye="${idx}" title="恢复显示整条消息" aria-label="恢复显示">${ico('eye')}</button>
              </div>
            </div>
          `;}
const txt=getProcessedTextForMsg(idx,m.text||'',true);const emptyHint=!txt;const shownTxt=emptyHint?'（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）':txt;const firstLine=shownTxt.split('\n').find((ln)=>ln.trim())||shownTxt.slice(0,48);let contentHtml='';if(isFolded){contentHtml=`<div class="rbh-pv-folded" data-pv-fold="${idx}" title="点击展开完整内容">已折叠：${escHtml(firstLine.slice(0,64))}</div>`;}else if(pvState.pickMode&&!emptyHint){const lines=shownTxt.split('\n');contentHtml=`<div class="rbh-pv-msg-text" data-pv-lines="${idx}">${lines.map((ln,li)=>{if(!ln.trim())return'<div style="height:6px;"></div>';const picked=pvState.pickedBubbleIdx===idx&&pvState.pickedLineIndices.has(li);return`<div class="rbh-pv-line ${picked?'is-picked':''}" data-pick-msg="${idx}" data-pick-line="${li}">${highlightHtml(ln,pvState.search)}</div>`;}).join('')}</div>`;}else{contentHtml=`<div class="rbh-pv-msg-text" data-pv-text="${idx}" style="${emptyHint?'color:#9C9694;font-style:italic;':''}">${emptyHint?escHtml(shownTxt):renderTextWithInlineFolds(idx,shownTxt)}</div>`;}
return`
          <div class="rbh-pv-msg ${isUser?'is-user':''}" data-pv-idx="${idx}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;color:${isUser?'#4E76A8':'#3E3431'};">
                <span>${escHtml(who)}</span>
                <span style="padding:1px 6px;border-radius:999px;background:#EDF3FA;color:#557CAB;font-size:9.5px;font-weight:700;">#${idx+1}</span>
                ${tm?`<span style="font-size:9.5px;color:#9C9694;font-weight:600;">${escHtml(tm)}</span>`:''}
              </div>
              <div style="display:flex;align-items:center;gap:5px;">
                <button type="button" class="rbh-d-btn" data-pv-fold="${idx}" title="${isFolded?'展开此条消息':'折叠收纳此条消息'}" style="padding:2px 7px;font-size:9.5px;">${isFolded?'展开':'折叠'}</button>
                <button type="button" class="rbh-pv-eye" data-pv-eye="${idx}" title="一键隐藏整条气泡（纯净版导出剔除）" aria-label="隐藏整条气泡">${ico('eyeOff')}</button>
              </div>
            </div>
            ${contentHtml}
          </div>
        `;}).join('');if(savedOffset!==null){const newEl=bodyEl.querySelector(`.rbh-pv-msg[data-pv-idx="${preserveAnchorIdx}"]`);if(newEl){const curOff=newEl.getBoundingClientRect().top-bodyEl.getBoundingClientRect().top;bodyEl.scrollTop+=(curOff-savedOffset);}}else{bodyEl.scrollTop=0;}
bodyEl.querySelectorAll('[data-pv-fold]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const idx=Number(b.dataset.pvFold);if(pvState.foldedIdxSet.has(idx))pvState.foldedIdxSet.delete(idx);else pvState.foldedIdxSet.add(idx);persistPvRules();renderPage(idx);};});bodyEl.querySelectorAll('[data-pv-eye]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const idx=Number(b.dataset.pvEye);if(pvState.hiddenIdxSet.has(idx))pvState.hiddenIdxSet.delete(idx);else pvState.hiddenIdxSet.add(idx);persistPvRules();renderPage(idx);};});if(pvState.pickMode){bodyEl.querySelectorAll('[data-pick-line]').forEach((el)=>{el.onclick=()=>{const mIdx=Number(el.dataset.pickMsg);const lIdx=Number(el.dataset.pickLine);if(pvState.pickedBubbleIdx!==mIdx){pvState.pickedBubbleIdx=mIdx;pvState.pickedLineIndices.clear();bodyEl.querySelectorAll('.rbh-pv-line.is-picked').forEach((n)=>n.classList.remove('is-picked'));}
if(pvState.pickedLineIndices.has(lIdx)){pvState.pickedLineIndices.delete(lIdx);el.classList.remove('is-picked');}else{pvState.pickedLineIndices.add(lIdx);el.classList.add('is-picked');}
if(!pvState.pickedLineIndices.size){selBarEl.hidden=true;}else{const txt=getProcessedTextForMsg(mIdx,(pvState.msgs[mIdx]&&pvState.msgs[mIdx].text)||'',true);const lines=txt.split('\n');const charLen=[...pvState.pickedLineIndices].reduce((sum,i)=>sum+(lines[i]?lines[i].length:0),0);selInfoEl.textContent=`已选 #${mIdx+1} · ${pvState.pickedLineIndices.size} 段（${charLen} 字）`;selBarEl.hidden=false;}};});}};mask.querySelector('#pv-sel-cancel').onclick=()=>clearSelectionState();mask.querySelector('#pv-sel-fold').onclick=()=>{if(pvState.pickMode&&pvState.pickedBubbleIdx>=0&&pvState.pickedLineIndices.size){const idx=pvState.pickedBubbleIdx;const txt=getProcessedTextForMsg(idx,(pvState.msgs[idx]&&pvState.msgs[idx].text)||'',true);const lines=txt.split('\n');const sorted=[...pvState.pickedLineIndices].sort((a,b)=>a-b);const sliceText=lines.slice(sorted[0],sorted[sorted.length-1]+1).join('\n').trim();if(!sliceText.includes('\n')&&sorted.length<2){showPortalToast('折叠需至少选中 2 段内容','warn');return;}
const arr=pvState.foldedRangesMap.get(idx)||[];arr.push({...makeTextAnchorEntry(sliceText),title:(lines[sorted[0]]||'').slice(0,48)});pvState.foldedRangesMap.set(idx,arr);clearSelectionState();persistPvRules();renderPage(idx);showPortalToast('已折叠所选段落（导出时仍完整保留）','ok');return;}
if(pvState.pendingSwipe){const{idx,text}=pvState.pendingSwipe;if(!text.includes('\n')){showPortalToast('划选折叠需至少包含 2 行内容','warn');return;}
const arr=pvState.foldedRangesMap.get(idx)||[];arr.push({...makeTextAnchorEntry(text),title:(text.split('\n')[0]||'').slice(0,48)});pvState.foldedRangesMap.set(idx,arr);clearSelectionState();persistPvRules();renderPage(idx);showPortalToast('已折叠所选内容（导出保留）','ok');}};mask.querySelector('#pv-sel-hide').onclick=()=>{if(pvState.pickMode&&pvState.pickedBubbleIdx>=0&&pvState.pickedLineIndices.size){const idx=pvState.pickedBubbleIdx;const txt=getProcessedTextForMsg(idx,(pvState.msgs[idx]&&pvState.msgs[idx].text)||'',true);const lines=txt.split('\n');const sorted=[...pvState.pickedLineIndices].sort((a,b)=>a-b);const arr=pvState.hiddenSnippetsMap.get(idx)||[];for(const li of sorted){const lineStr=String(lines[li]||'').trim();if(lineStr)arr.push(makeTextAnchorEntry(lineStr));}
pvState.hiddenSnippetsMap.set(idx,arr);clearSelectionState();persistPvRules();renderPage(idx);showPortalToast(`已隐藏 ${sorted.length} 段（纯净版导出将剔除）`,'ok');return;}
if(pvState.pendingSwipe){const{idx,text}=pvState.pendingSwipe;const arr=pvState.hiddenSnippetsMap.get(idx)||[];arr.push(makeTextAnchorEntry(text));pvState.hiddenSnippetsMap.set(idx,arr);clearSelectionState();persistPvRules();renderPage(idx);showPortalToast('已隐藏所选片段（纯净版导出将剔除）','ok');}};const openManageHfModal=()=>{let tab='hidden';const subMask=document.createElement('div');subMask.className='rbh-mask';subMask.style.zIndex='2147483647';const renderSub=()=>{const hiddenItems=[];for(const idx of[...pvState.hiddenIdxSet].sort((a,b)=>a-b)){hiddenItems.push({kind:'whole-hide',idx,label:`#${idx+1} 整条消息已隐藏`});}
for(const[idx,arr]of pvState.hiddenSnippetsMap.entries()){arr.forEach((ent,ei)=>hiddenItems.push({kind:'snip-hide',idx,ei,label:`#${idx+1} 片段：${ent.preview||ent.full||''}`}));}
const foldedItems=[];for(const idx of[...pvState.foldedIdxSet].sort((a,b)=>a-b)){foldedItems.push({kind:'whole-fold',idx,label:`#${idx+1} 整条消息已折叠`});}
for(const[idx,arr]of pvState.foldedRangesMap.entries()){arr.forEach((ent,ei)=>foldedItems.push({kind:'range-fold',idx,ei,label:`#${idx+1} 折叠：${ent.title||ent.preview||''}`}));}
const list=tab==='hidden'?hiddenItems:foldedItems;subMask.innerHTML=`
          <div class="rbh-dialog">
            <div class="rbh-d-head">
              <span>隐藏与折叠管理</span>
              <button type="button" class="rbh-d-close" data-sub-close title="关闭">${ico('close')}</button>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="rbh-d-btn ${tab==='hidden'?'primary':''}" data-htab="hidden">已隐藏 (${hiddenItems.length})</button>
              <button type="button" class="rbh-d-btn ${tab==='folded'?'primary':''}" data-htab="folded">已折叠 (${foldedItems.length})</button>
            </div>
            <div class="rbh-d-body" style="display:flex;flex-direction:column;gap:6px;">
              ${list.length?list.map((it,i)=>`
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:11px;background:rgba(255,255,255,0.9);border:1px solid rgba(214,226,240,0.8);font-size:11px;">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${escHtml(it.label)}</span>
                  <button type="button" class="rbh-d-btn" data-restore-i="${i}" style="padding:2px 8px;font-size:10px;">恢复</button>
                </div>
              `).join(''):`<div style="text-align:center;padding:20px;font-size:11px;color:#9C9694;">暂无${tab==='hidden'?'已隐藏':'已折叠'}记录</div>`}
            </div>
            <div style="display:flex;justify-content:space-between;gap:6px;">
              <button type="button" class="rbh-d-btn danger" id="hf-clear-all" ${hiddenItems.length+foldedItems.length?'':'disabled'}>全部恢复</button>
              <button type="button" class="rbh-d-btn primary" data-sub-close>完成</button>
            </div>
          </div>
        `;subMask.querySelectorAll('[data-sub-close]').forEach((b)=>{b.onclick=()=>subMask.remove();});subMask.querySelectorAll('[data-htab]').forEach((b)=>{b.onclick=()=>{tab=b.dataset.htab;renderSub();};});subMask.querySelectorAll('[data-restore-i]').forEach((b)=>{b.onclick=()=>{const it=list[Number(b.dataset.restoreI)];if(!it)return;if(it.kind==='whole-hide')pvState.hiddenIdxSet.delete(it.idx);else if(it.kind==='whole-fold')pvState.foldedIdxSet.delete(it.idx);else if(it.kind==='snip-hide'){const arr=pvState.hiddenSnippetsMap.get(it.idx)||[];arr.splice(it.ei,1);if(!arr.length)pvState.hiddenSnippetsMap.delete(it.idx);}else if(it.kind==='range-fold'){const arr=pvState.foldedRangesMap.get(it.idx)||[];arr.splice(it.ei,1);if(!arr.length)pvState.foldedRangesMap.delete(it.idx);}
persistPvRules();renderPage(it.idx);renderSub();};});subMask.querySelector('#hf-clear-all')?.addEventListener('click',()=>{pvState.hiddenIdxSet.clear();pvState.foldedIdxSet.clear();pvState.hiddenSnippetsMap.clear();pvState.foldedRangesMap.clear();persistPvRules();renderPage(-1);subMask.remove();showPortalToast('已全部恢复显示','ok');});};subMask.addEventListener('click',(e)=>{if(e.target===subMask)subMask.remove();});portal.appendChild(subMask);renderSub();};hideTagsBtn.onclick=()=>{pvState.hideTags=!pvState.hideTags;clearSelectionState();renderPage(-1);};pickModeBtn.onclick=()=>{pvState.pickMode=!pvState.pickMode;clearSelectionState();showPortalToast(pvState.pickMode?'点选模式已开启：轻点段落多选后折叠或隐藏':'已切换为划选模式','ok');renderPage(-1);};manageHfBtn.onclick=()=>openManageHfModal();mask.querySelector('#pv-search').oninput=(e)=>{pvState.search=e.target.value;renderPage(-1);};prevBtn.onclick=()=>{if(pvState.page>1){pvState.page--;clearSelectionState();renderPage(-1);}};nextBtn.onclick=()=>{pvState.page++;clearSelectionState();renderPage(-1);};lastBtn.onclick=()=>{pvState.page=Math.max(1,Math.ceil(pvState.msgs.length/pvState.pageSize));clearSelectionState();renderPage(-1);};mask.querySelector('#pv-rename').onclick=async()=>{const ok=await renameArchiveSessionAction(sess);if(ok){const titleEl=mask.querySelector('#pv-title');if(titleEl)titleEl.textContent=`${sess.characterName} · ${sess.customTitle||sess.title||'对话预览'}`;}};mask.querySelector('#pv-popout').onclick=()=>{if(!pvState.msgs.length)return;const bodyHtml=pvState.msgs.map((m,idx)=>{if(pvState.hiddenIdxSet.has(idx))return'';const txt=getProcessedTextForMsg(idx,m.text||'',true);if(!txt)return'';const isUser=m.role==='user';const who=isUser?'我':(sess.characterName||'角色');return`<div class="msg ${isUser?'u':''}"><div class="meta"><b>${escHtml(who)}</b> · #${idx+1}${m.created_at?` · ${escHtml(formatDateTimeShort(m.created_at))}`:''}</div><div class="txt">${escHtml(txt)}</div></div>`;}).join('');const fullHtml=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(sess.characterName)} · ${escHtml(sess.customTitle||sess.title||'对话阅读')}</title><style>body{margin:0;padding:24px 16px;background:linear-gradient(180deg,#dce8f6,#f8f5f0);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:#4C4340;}.wrap{max-width:780px;margin:0 auto;}h2{color:#3E3431;margin:0 0 14px;}.msg{background:#fff;border:1px solid #d6e2f0;border-radius:16px;padding:14px 16px;margin-bottom:12px;box-shadow:0 4px 14px rgba(96,118,145,0.08);}.msg.u{background:#edf4fc;}.meta{font-size:12px;color:#557CAB;margin-bottom:6px;}.txt{white-space:pre-wrap;line-height:1.78;font-size:14px;}</style></head><body><div class="wrap"><h2>${escHtml(sess.characterName)} · ${escHtml(sess.customTitle||sess.title||'对话阅读')}</h2>${bodyHtml}</div></body></html>`;const u=URL.createObjectURL(new Blob([fullHtml],{type:'text/html;charset=utf-8'}));W.open(u,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(u),30000);};const resolveHiddenSnipStringsMap=()=>{const out=new Map();for(const[idx,entries]of pvState.hiddenSnippetsMap.entries()){const m=pvState.msgs[idx];if(!m)continue;const base=cleanLayer2Pure(m.text||'');const strs=[];for(const ent of entries){const r=findAnchorRangeInText(base,ent);if(r)strs.push(base.slice(r.start,r.end));}
if(strs.length)out.set(idx,strs);}
return out;};mask.querySelector('#pv-exp-raw').onclick=()=>{if(!pvState.msgs.length)return;const{filename,count,blob}=buildSessionTxtBlob(sess,pvState.msgs,{pure:false});downloadBlobFile(filename,blob);showPortalToast(`已导出原版 ${count} 条消息 (.txt)`,'ok');};mask.querySelector('#pv-exp-pure').onclick=()=>{if(!pvState.msgs.length)return;const{filename,count,blob}=buildSessionTxtBlob(sess,pvState.msgs,{pure:true,hiddenMsgIndices:pvState.hiddenIdxSet,hiddenSnippetsMap:resolveHiddenSnipStringsMap(),});downloadBlobFile(filename,blob);showPortalToast(`已导出纯净版 ${count} 条消息 (.txt)`,'ok');};mask.querySelector('#pv-del').onclick=async()=>{const ok=await deleteArchiveSessionWithConfirm(sess);if(ok)closeModal();};try{const rawMsgs=await apiGetSessionMessages(sess.sessionId);pvState.msgs=normalizeSessionMessagesOrder(rawMsgs);renderPage(-1);}catch(err){metaEl.textContent='读取失败';bodyEl.innerHTML=`<div style="text-align:center;padding:28px;color:#B85265;font-size:11.5px;">读取对话失败：${escHtml(err&&err.message?err.message:err)}</div>`;}}
function getInPanelOverlay(){return panel?panel.querySelector('#rbh-inpanel-mask'):null;}
function closeInPanelModal(force=false){const mask=getInPanelOverlay();if(!mask)return;if(!force&&mask.dataset.locked==='1')return;mask.hidden=true;mask.dataset.locked='0';mask.innerHTML='';}
function openInPanelModal(html,locked=false){const mask=getInPanelOverlay();if(!mask)return null;mask.dataset.locked=locked?'1':'0';mask.innerHTML=`<div class="rbh-inpanel-card">${html}</div>`;mask.hidden=false;mask.onclick=(e)=>{if(e.target===mask&&mask.dataset.locked!=='1')closeInPanelModal();};mask.querySelectorAll('[data-ip-close]').forEach((b)=>{b.onclick=()=>closeInPanelModal();});return mask;}
function openLogModal(){let activeTab='logs';const renderModal=()=>{const report=buildDiagReportText(false);const changelogHtml=SCRIPT_CHANGELOG.slice(0,5).map((item)=>`
        <div class="rbh-inpanel-subcard">
          <div style="font-size:11.5px;font-weight:800;color:var(--oreo-title);">${escHtml(item.version)} <span style="font-size:9.5px;color:var(--oreo-muted);font-weight:600;">(${escHtml(item.date)})</span></div>
          <ul style="margin:2px 0 0 15px;padding:0;font-size:10.5px;line-height:1.58;color:var(--oreo-main);">
            ${(item.items||[]).map((t)=>`<li>${escHtml(t)}</li>`).join('')}
          </ul>
        </div>
      `).join('');const mask=openInPanelModal(`
        <div class="rbh-inpanel-head">
          <span>日志与更新（${escHtml(DISPLAY_VERSION)}）</span>
          <button type="button" class="rbh-close" data-ip-close aria-label="关闭">${ico('close')}</button>
        </div>
        <div class="rbh-tabs">
          <button type="button" class="rbh-tab ${activeTab==='logs'?'active':''}" data-ltab="logs">运行记录</button>
          <button type="button" class="rbh-tab ${activeTab==='changelog'?'active':''}" data-ltab="changelog">更新内容</button>
        </div>
        <div class="rbh-inpanel-body">
          ${activeTab==='logs'?`
            <pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:10px;line-height:1.52;background:rgba(255,255,255,0.88);padding:9px 10px;border-radius:12px;border:1px solid rgba(214,226,240,0.8);color:var(--oreo-main);">${escHtml(report)}</pre>
          `:changelogHtml}
        </div>
        <div class="rbh-inpanel-foot" style="${activeTab==='logs'?'justify-content:space-between;':''}">
          ${activeTab==='logs'?`
            <button type="button" class="rbh-jump-link danger-soft" id="ip-lg-clear">清空</button>
            <div style="display:flex;gap:5px;">
              <button type="button" class="rbh-jump-link secondary" id="ip-lg-exp">${ico('download')}<span>导出</span></button>
              <button type="button" class="rbh-jump-link is-solid" id="ip-lg-copy">${ico('copy')}<span>复制日志</span></button>
            </div>
          `:'<button type="button" class="rbh-btn primary sm" data-ip-close>我知道了</button>'}
        </div>
      `,false);if(!mask)return;mask.querySelectorAll('[data-ltab]').forEach((b)=>{b.onclick=()=>{activeTab=b.dataset.ltab;renderModal();};});mask.querySelector('#ip-lg-copy')?.addEventListener('click',async()=>{showToast(await copyToClipboard(report)?'运行日志已复制':'复制失败','ok');});mask.querySelector('#ip-lg-exp')?.addEventListener('click',()=>{downloadBlobFile(`Rubii小助手日志_${getTodayDateKey()}.txt`,new Blob(['\uFEFF',report],{type:'text/plain;charset=utf-8'}));showToast('日志已导出 (.txt)','ok');});mask.querySelector('#ip-lg-clear')?.addEventListener('click',()=>{diagLogs=[];saveDiagLogs();showToast('已清空运行记录','ok');renderModal();});};renderModal();}
let sayHiBannerEl=null;let sayHiBannerRaf=0;let sayHiBannerRemain=0;let sayHiBannerLastTick=0;let sayHiBannerPaused=false;const SAYHI_BANNER_MS=5000;function hideSayHiEntryBanner(){if(sayHiBannerRaf){cancelAnimationFrame(sayHiBannerRaf);sayHiBannerRaf=0;}
sayHiBannerRemain=0;sayHiBannerPaused=false;if(sayHiBannerEl){sayHiBannerEl.classList.remove('is-paused');sayHiBannerEl.classList.add('is-hidden');}}
function showSayHiEntryBanner(){if(!sayHiBannerEl||state.view!=='sayhi')return;hideSayHiEntryBanner();sayHiBannerEl.classList.remove('is-hidden');sayHiBannerRemain=SAYHI_BANNER_MS;sayHiBannerLastTick=performance.now();sayHiBannerPaused=false;const ringEl=sayHiBannerEl.querySelector('.rbh-shb-ring');const numEl=sayHiBannerEl.querySelector('#rbh-shb-num');if(ringEl)ringEl.setAttribute('stroke-dashoffset','0');if(numEl)numEl.textContent='5';const step=(now)=>{if(!sayHiBannerEl||sayHiBannerEl.classList.contains('is-hidden')||state.view!=='sayhi'){hideSayHiEntryBanner();return;}
if(!sayHiBannerPaused){const dt=Math.min(120,Math.max(0,now-sayHiBannerLastTick));sayHiBannerRemain=Math.max(0,sayHiBannerRemain-dt);}
sayHiBannerLastTick=now;const frac=sayHiBannerRemain/SAYHI_BANNER_MS;if(ringEl)ringEl.setAttribute('stroke-dashoffset',String((ASTRO_RING_CIRC*(1-frac)).toFixed(2)));if(numEl)numEl.textContent=String(Math.max(1,Math.ceil(sayHiBannerRemain/1000)));if(sayHiBannerRemain<=0){hideSayHiEntryBanner();return;}
sayHiBannerRaf=requestAnimationFrame(step);};sayHiBannerRaf=requestAnimationFrame(step);}
let billFloatEl=null;let billFloatRaf=0;let billFloatPanelOutsideHandler=null;const BILL_RING_CIRC=66.6;const BILL_FLOAT_MS=10000;function closeRubyBillFloatCard(immediate=false){if(billFloatRaf){cancelAnimationFrame(billFloatRaf);billFloatRaf=0;}
if(billFloatPanelOutsideHandler&&panel){panel.removeEventListener('pointerdown',billFloatPanelOutsideHandler,true);billFloatPanelOutsideHandler=null;}
const old=billFloatEl;billFloatEl=null;if(!old)return;if(immediate){old.remove();return;}
old.classList.remove('show');old.classList.add('hiding');setTimeout(()=>{try{old.remove();}catch(_){}},760);}
function openRubyBillFloatCard(opts={}){if(!panel)return;closeRubyBillFloatCard(true);const{title='Ruby 消耗账单',accountLabel='当前账号',balance=null,bill=null,focusYesterday=false,isCurrentAccount=true,accountObj=null,autoRefresh=true,}=opts;let currentBill=bill;let isLoading=Boolean(autoRefresh);let errText='';const card=document.createElement('div');card.className='rb-guide-float';billFloatEl=card;const buildModelRows=(list,emptyText)=>{if(!list||!list.length)return`<div style="font-size:9.8px;color:#8E9BAE;">${escHtml(emptyText)}</div>`;return`<div class="rb-gf-rows">${list.slice(0,5).map((r)=>`
        <div class="rb-gf-row">
          <span class="rb-gf-row-name" title="${escHtml(r.model)}">${escHtml(r.model)} ×${r.count}</span>
          <span class="rb-gf-row-val">-${escHtml(formatRubyNumber(r.total))}</span>
        </div>
      `).join('')}</div>`;};const renderInner=()=>{const balVal=(accountObj&&accountObj.token!=null)?accountObj.token:(isCurrentAccount&&state.currentUser?state.currentUser.token:balance);const balStr=balVal!=null?` · 剩余 ${formatRubyNumber(balVal)}`:'';let statusCls='';let statusHtml='正在同步官方最新流水...';if(errText){statusCls='warn';statusHtml=escHtml(errText);}else if(!isLoading&&currentBill){statusHtml=focusYesterday?`昨日（${escHtml(currentBill.yesterdayKey)}）共消耗 <b>-${escHtml(formatRubyNumber(currentBill.yesterdayTotal))} Ruby</b>（${currentBill.yesterdayCount} 笔）${escHtml(balStr)}`:`今日共消耗 <b>-${escHtml(formatRubyNumber(currentBill.todayTotal))} Ruby</b>（${currentBill.todayCount} 笔）· 昨日 -${escHtml(formatRubyNumber(currentBill.yesterdayTotal))}${escHtml(balStr)}`;}else if(!isLoading&&!currentBill){statusCls='warn';statusHtml='暂未读取到该账号的消耗流水，可先点刷新流水或签到读取';}
const todayBlock=currentBill?`
        <div class="rb-gf-subcard">
          <div class="rb-gf-subhead">
            <span>今日消耗（${escHtml(currentBill.todayKey)} · ${currentBill.todayCount} 笔）</span>
            <span class="rb-gf-amt">${currentBill.todayTotal>0?`-${escHtml(formatRubyNumber(currentBill.todayTotal))} Ruby`:'0 Ruby'}</span>
          </div>
          ${buildModelRows(currentBill.todayByModel,'今日暂未产生对话消耗')}
          <div class="rb-gf-acts">
            <button type="button" class="rbh-jump-link" id="rb-gf-refresh" ${isLoading?'disabled':''}><span>${isLoading?'同步中...':'刷新流水'}</span>${ico('arrowRight')}</button>
          </div>
        </div>
      `:'';const yestBlock=currentBill?`
        <div class="rb-gf-subcard">
          <div class="rb-gf-subhead">
            <span>昨日消耗总计（${escHtml(currentBill.yesterdayKey)} · ${currentBill.yesterdayCount} 笔）</span>
            <span class="rb-gf-amt">${currentBill.yesterdayTotal>0?`-${escHtml(formatRubyNumber(currentBill.yesterdayTotal))} Ruby`:'0 Ruby'}</span>
          </div>
          ${buildModelRows(currentBill.yesterdayByModel,'昨日暂无消耗，小钱钱稳稳守住')}
        </div>
      `:(!isLoading?`
        <div class="rb-gf-subcard">
          <div class="rb-gf-acts">
            <button type="button" class="rbh-jump-link" id="rb-gf-refresh"><span>立即拉取流水</span>${ico('arrowRight')}</button>
          </div>
        </div>
      `:'');const orderedBlocks=focusYesterday?(yestBlock+todayBlock):(todayBlock+yestBlock);card.innerHTML=`
        <div class="rb-gf-head">
          <span class="rb-gf-title">${ico('fileText')}<span class="rbh-line1">${escHtml(title)}${accountLabel?` · ${escHtml(accountLabel)}`:''}</span></span>
          <button type="button" class="rb-gf-close" id="rb-gf-close" aria-label="关闭">${ico('close')}</button>
        </div>
        <div class="rb-gf-status ${statusCls}">${statusHtml}</div>
        <div class="rb-gf-desc">
          自动读取官方全端消费流水（网页与手机端均计入），<b class="hi">点击卡片文字或鼠标悬停可暂停倒计时</b>，次日签到后自动推送昨日总计。
        </div>
        ${orderedBlocks}
        <div class="rb-gf-foot">
          <span class="rb-gf-paused-tip">已暂停</span>
          <span class="rb-gf-astrolabe" aria-hidden="true">
            <svg viewBox="0 0 36 36">
              <g class="rb-gf-astro-outer">
                <circle cx="18" cy="18" r="15.2" fill="none" stroke="#6E94C4" stroke-width="0.9" stroke-dasharray="2.1 2.5" opacity="0.74"/>
                <path d="M18,1.2 L19.1,2.8 L18,4.4 L16.9,2.8 Z" fill="#ffffff" stroke="#5E8EC7" stroke-width="0.65"/>
                <path d="M18,31.6 L19.1,33.2 L18,34.8 L16.9,33.2 Z" fill="#ffffff" stroke="#5E8EC7" stroke-width="0.65"/>
                <circle cx="33.2" cy="18" r="1.05" fill="#6E94C4" opacity="0.78"/>
                <circle cx="2.8" cy="18" r="1.05" fill="#6E94C4" opacity="0.78"/>
              </g>
              <circle cx="18" cy="18" r="10.6" fill="rgba(255,255,255,0.72)" stroke="#84A9D6" stroke-opacity="0.24" stroke-width="1.5"/>
              <circle class="rb-gf-astro-ring" cx="18" cy="18" r="10.6" fill="none" stroke="#5E8EC7" stroke-width="1.75" stroke-linecap="round" stroke-dasharray="66.6" stroke-dashoffset="0" transform="rotate(-90 18 18)"/>
            </svg>
            <span class="rb-gf-astro-num" id="rb-gf-num">10</span>
          </span>
        </div>
      `;card.querySelector('#rb-gf-close')?.addEventListener('click',(e)=>{e.stopPropagation();closeRubyBillFloatCard(false);});card.querySelector('#rb-gf-refresh')?.addEventListener('click',(e)=>{e.stopPropagation();void doFetchLiveBill();});};let remainMs=BILL_FLOAT_MS;let lastTick=performance.now();let isPaused=false;const setPaused=(flag)=>{isPaused=Boolean(flag);lastTick=performance.now();card.classList.toggle('is-paused',isPaused);};const doFetchLiveBill=async()=>{isLoading=true;errText='';renderInner();try{if(isCurrentAccount){const[sum,me]=await Promise.all([fetchRecentDaysBillSummary(undefined,'include',6),apiGetMe().catch(()=>null),]);currentBill=sum;if(me&&me._id){const snap=buildUserSnapshot(me,sum.checkInHit||null);if(!snap.checkedInToday&&state.currentUser&&state.currentUser.checkedInToday){snap.checkedInToday=true;snap.todayReward=state.currentUser.todayReward;snap.todayCheckInAt=state.currentUser.todayCheckInAt;}
state.currentUser=snap;const matched=accountObj||findMatchedSavedAccount(snap);if(matched){applyUserSnapshotToAccount(matched,snap);matched.billCache=sum;await saveAccountVault();}
if(uiReady&&(state.view==='accounts'||state.view==='home'))renderAll();}else if(accountObj){accountObj.billCache=sum;await saveAccountVault();}}else if(accountObj){const pwd=await getAccountCred(accountObj.id);if(!pwd){errText='该小号未保存密码，暂无法实时拉取（仅展示上次缓存）';}else{const env=await apiLoginPassword(accountObj.email,pwd,'omit');const d=env&&env.data?env.data:{};const tok=String((d.session&&d.session.access_token)||'').trim();if(!tok)throw new Error('登录未返回令牌');let finalUser=d.user||null;const[sum,me]=await Promise.all([fetchRecentDaysBillSummary(tok,'omit',5),apiGetMe(tok,'omit').catch(()=>null),]);if(me&&me._id)finalUser=me;if(finalUser)applyUserSnapshotToAccount(accountObj,buildUserSnapshot(finalUser,sum.checkInHit||null));currentBill=sum;accountObj.billCache=sum;try{await apiLogout(tok,'omit');}catch(_){}
await saveAccountVault();if(uiReady&&state.view==='accounts')renderAccountsView();}}}catch(err){errText=`拉取流水失败：${err&&err.message?err.message:err}`;}finally{isLoading=false;if(billFloatEl===card){remainMs=BILL_FLOAT_MS;lastTick=performance.now();renderInner();}}};renderInner();panel.appendChild(card);void card.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(billFloatEl===card)card.classList.add('show');}));card.addEventListener('mouseenter',()=>setPaused(true));card.addEventListener('mouseleave',()=>setPaused(false));card.addEventListener('click',(e)=>{if(e.target.closest('button, a'))return;setPaused(!isPaused);});billFloatPanelOutsideHandler=(e)=>{if(billFloatEl!==card)return;if(isPaused&&!card.contains(e.target))setPaused(false);};panel.addEventListener('pointerdown',billFloatPanelOutsideHandler,true);const step=(now)=>{if(billFloatEl!==card||!card.isConnected)return;if(!isPaused&&!isLoading){const dt=Math.min(120,Math.max(0,now-lastTick));remainMs=Math.max(0,remainMs-dt);}
lastTick=now;const frac=remainMs/BILL_FLOAT_MS;const ringEl=card.querySelector('.rb-gf-astro-ring');const numEl=card.querySelector('#rb-gf-num');if(ringEl)ringEl.setAttribute('stroke-dashoffset',String((BILL_RING_CIRC*(1-frac)).toFixed(2)));if(numEl)numEl.textContent=String(Math.max(1,Math.ceil(remainMs/1000)));if(remainMs<=0){closeRubyBillFloatCard(false);return;}
billFloatRaf=requestAnimationFrame(step);};billFloatRaf=requestAnimationFrame(step);if(isLoading)void doFetchLiveBill();}
function openGuideModal(){const guides={home:{title:'主页使用说明',items:['顶部展示当前账号的关注作者、关注角色与喜欢时刻概览，右侧可进入账号管理。','「一键SayHi」可直达打招呼界面，「角色总览」可查看全部时刻与按作者归类。','「对话整理」右侧滑块可开关进入聊天页时的自动轮数提醒气泡。','点右上角 ⤢ 可在标准/紧凑/大屏 3 档尺寸间循环切换，点 × 收起不影响后台任务。',],},accounts:{title:'账号管理说明',items:['当前在线账号自动置顶显示，并实时展示剩余 Ruby 与多档会员有效期。','当前登录账号右上角「扣费提醒」开关可开启即时扣费提示：每发一条消息结算后在侧边栏旁悠悠飘出扣除的 Ruby 数值。','点击「查流水」可弹出海盐星盘账单卡查看今日与昨日官方全端消耗；次日签到后自动推送昨日消耗总计。','所有账号信息仅保存在本地浏览器，仅在登录与签到时定向发给 Rubii 官方接口。',],},roles:{title:'角色总览说明',items:['先点「扫描全部角色」同步关注作者、关注角色、喜欢时刻、收藏夹与历史会话，尾声自动复核收藏状态。','五大分区各司其职：全部时刻、收藏未聊、聊过未收藏仅展示公开时刻，隐藏时刻统一收纳至独立「隐藏时刻」分区。','「按作者查看」支持将常追作者置顶，其余分区默认按时刻展示，可在操作条切换「按角色查看」。','角色用 + 关注 / 蓝对号，时刻用左下角红心收藏与金星入夹（隐藏时刻不支持入夹）。',],},sayhi:{title:'一键SayHi使用说明',items:['支持作者置顶且跨账号共享；每次打开会自动优先拉取全部置顶作者最新页（总作者 <5 时自动拉全部）。','发现新作品时会在作者头像左上角标红点「NEW」（展开作品即消），内部角色与时刻均按最新发布时间排在最上面。','批量静默打招呼会严格等待当前角色完整回复结束，再按自定义间隔（默认 1.5~2.5 秒）发下一条，遇限流自动停止护号。','全部拉取过程纯只读，绝不改动任何收藏、关注或收藏夹状态。',],},page:{title:'当前页收藏说明',items:['同一网页下滑加载的新批次会自动累加去重保留；点搜索框右侧「清空」后，只加载下一批开始的新内容。','支持「核对收藏状态」、只看未收藏、按作者查看（展示作者UID与标签），作者主页可直连读取全部公开作品。','按钮与官方一致：+ 为关注角色，爱心为收藏时刻，星星为加入收藏夹。',],},collections:{title:'收藏夹整理说明',items:['「按作者整理」严格按作者 UID 分组，支持一键以作者名建夹并批量去重归入（自动跳过隐藏与已删时刻）。','「按角色/标签整理」支持多关键词、#标签 与 -#排除标签 筛选，也可粘贴时刻链接/ID 查询并自动勾选；纯入夹不改写爱心状态。','「未在收藏夹」并发排查所有喜欢但未入夹的公开时刻，归入后实时移出列表并扣减计数。','「管理收藏夹」支持私密/公开胶囊建夹、只看空夹与双向搜索高亮；删夹或移出条目仅操作分组，绝不取消喜欢或关注。',],},archives:{title:'对话整理说明',items:['打开某个对话时，三个视图（全部 / 按角色 / 按时刻）均会自动将当前对话置顶标「当前在聊」，并实时刷新准确轮数。','点「同步全部对话」可全量拉取消息中心历史会话，支持按「最近在聊 / 最久未聊 / 总轮数最多」排序。','每条对话支持去聊、阅读预览（含双模式隐藏折叠）、官方改名（留空恢复默认）、原版/纯净版导出与删除。',],},};const info=guides[state.view]||guides.home;openInPanelModal(`
      <div class="rbh-inpanel-head">
        <span>${escHtml(info.title)}</span>
        <button type="button" class="rbh-close" data-ip-close aria-label="关闭">${ico('close')}</button>
      </div>
      <div class="rbh-inpanel-body">
        <div class="rbh-inpanel-subcard">
          <ul style="margin:2px 0 2px 15px;padding:0;font-size:11px;line-height:1.68;color:var(--oreo-main);">
            ${info.items.map((t)=>`<li style="margin-bottom:4px;">${escHtml(t)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="rbh-inpanel-foot">
        <button type="button" class="rbh-btn primary sm" data-ip-close>我知道了</button>
      </div>
    `,false);}
function openExportModal(){const renderExp=(progressPct=0,progressMsg='')=>{const busy=Boolean(state.exportBusy);const mask=openInPanelModal(`
        <div class="rbh-inpanel-head">
          <span>导出角色与时刻目录</span>
          <button type="button" class="rbh-close" data-ip-close aria-label="关闭" ${busy?'disabled':''}>${ico('close')}</button>
        </div>
        <div class="rbh-inpanel-body">
          <div class="rbh-inpanel-subcard">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--oreo-title);">角色与时刻明细表 (.csv)</div>
                <div style="font-size:9.5px;color:var(--oreo-muted);margin-top:2px;">Excel 直接打开，含作者、UID、角色、时刻、状态与链接</div>
              </div>
              <button type="button" class="rbh-btn primary sm" data-exp-kind="csv" ${busy?'disabled':''}>${ico('download')}<span>导出</span></button>
            </div>
          </div>
          <div class="rbh-inpanel-subcard">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--oreo-title);">按作者分类汇总表 (.xls)</div>
                <div style="font-size:9.5px;color:var(--oreo-muted);margin-top:2px;">按作者 UID 归类排版，附带可点击直达链接</div>
              </div>
              <button type="button" class="rbh-btn sky sm" data-exp-kind="xls" ${busy?'disabled':''}>${ico('download')}<span>导出</span></button>
            </div>
          </div>
          <div class="rbh-inpanel-subcard">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--oreo-title);">直链目录文档 (.doc)</div>
                <div style="font-size:9.5px;color:var(--oreo-muted);margin-top:2px;">Word 分组目录排版，附带直达对话链接</div>
              </div>
              <button type="button" class="rbh-btn sm" data-exp-kind="doc" ${busy?'disabled':''}>${ico('fileText')}<span>导出</span></button>
            </div>
          </div>
          <div class="rbh-inpanel-subcard">
            <div style="display:flex;flex-direction:column;gap:6px;">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--oreo-title);">极简清单文档 (.doc)</div>
                <div style="font-size:9.5px;color:var(--oreo-muted);margin-top:2px;">纯文字无链接，作者→角色时刻一览（隐藏标在作者内，失效列末尾）</div>
              </div>
              <div class="rbh-btn-row" style="gap:6px;">
                <button type="button" class="rbh-btn sky flex1 sm" data-exp-kind="doc-min-col" ${busy?'disabled':''}>${ico('folder')}<span>按收藏夹导出</span></button>
                <button type="button" class="rbh-btn primary flex1 sm" data-exp-kind="doc-min-all" ${busy?'disabled':''}>${ico('fileText')}<span>按全部导出</span></button>
              </div>
            </div>
          </div>
          ${busy||progressMsg?`
            <div class="rbh-inpanel-subcard" style="background:rgba(237,243,250,0.85);">
              <div style="font-size:10px;font-weight:700;color:#4E76A8;">${escHtml(progressMsg||'正在导出...')}</div>
              <div class="rbh-progress-track has-pct ${busy?'is-running':'is-done'}" style="margin:4px 4px 2px 0;">
                <div class="rbh-progress-fill" style="width:${Math.max(0,Math.min(100,progressPct))}%;"><span class="rbh-progress-star">${ico('miniStar')}</span></div>
              </div>
            </div>
          `:''}
        </div>
        <div class="rbh-inpanel-foot">
          <button type="button" class="rbh-btn sm" data-ip-close ${busy?'disabled':''}>${busy?'导出中...':'关闭'}</button>
        </div>
      `,busy);if(!mask)return;mask.querySelectorAll('[data-exp-kind]').forEach((btn)=>{btn.onclick=async()=>{const kind=btn.dataset.expKind;renderExp(10,'正在准备导出...');await runGlobalExportTask(kind,(pct,msg)=>renderExp(pct,msg));renderExp(100,'导出完成');};});};renderExp(0,'');}
let host=null;let shadow=null;let fab=null;let panel=null;let headerTitleEl=null;let updateBannerEl=null;let statusWrapEl=null;let statusLineEl=null;let statusAstroEl=null;let statusTextEl=null;let progressTrackEl=null;let progressFillEl=null;let bgHintEl=null;let bgHintAstroEl=null;let controlsEl=null;let listEl=null;let toastEl=null;let toastTimer=0;let wasBgRunning=false;let bgHintShownForRun=false;let titleEggClicks=0;let titleEggTimer=0;let statusAstroRaf=0;let statusAstroRemain=0;let statusAstroDuration=5000;let statusAstroLastTick=0;let statusAstroPaused=false;const ASTRO_RING_CIRC=51.52;let bgHintRaf=0;let bgHintRemain=0;let bgHintLastTick=0;let bgHintPaused=false;const BG_HINT_CIRC=51.52;let currentStatusIsTestNotice=false;const TEST_NOTICE_SESSION_KEY='rbh_test_notice_shown_v301';function hasActiveBackgroundTask(){return Boolean(state.accountCheckinRunning||state.accountSwitching||Boolean(state.accountRefreshingId)||state.scanning||state.sayHiRunning||state.authorAutoSyncRunning||state.pageBusy||state.colBusy||state.colManageLoadingAll||state.orgTagQueryBusy||state.orphanScanning||state.archiveBusy||state.exportBusy||state.loadingCharIds.size>0||state.loadingAuthorIds.size>0||state.loadingColIds.size>0);}
const isAnyTaskRunning=hasActiveBackgroundTask;function alignAccordionTop(selector){if(!listEl||!selector)return;const prevBehavior=listEl.style.scrollBehavior;listEl.style.scrollBehavior='auto';requestAnimationFrame(()=>{const box=listEl.querySelector(selector);if(box&&listEl){const topOff=box.offsetTop-listEl.offsetTop-6;listEl.scrollTop=Math.max(0,topOff);}
requestAnimationFrame(()=>{if(listEl)listEl.style.scrollBehavior=prevBehavior;});});}
let lastFabBurstTs=0;function triggerFabStarBurst(){if(!fab)return;const now=Date.now();if(now-lastFabBurstTs<1200)return;lastFabBurstTs=now;const burst=document.createElement('span');burst.className='rbh-fab-burst';burst.innerHTML=`<span class="rbh-fab-pop-star">${ico('miniStar')}</span>`+`<span class="rbh-fab-pop-star is-sub1">${ico('miniStar')}</span>`+`<span class="rbh-fab-pop-star is-sub2">${ico('miniStar')}</span>`;fab.appendChild(burst);setTimeout(()=>burst.remove(),1750);}
function stopBgHintCountdown(){if(bgHintRaf){cancelAnimationFrame(bgHintRaf);bgHintRaf=0;}
bgHintRemain=0;bgHintPaused=false;if(bgHintEl){bgHintEl.classList.remove('is-paused');bgHintEl.classList.add('is-hidden');}}
function startBgHintOnce(){if(bgHintShownForRun||!bgHintEl||!bgHintAstroEl)return;bgHintShownForRun=true;stopBgHintCountdown();bgHintEl.classList.remove('is-hidden');bgHintRemain=3000;bgHintLastTick=performance.now();const ringEl=bgHintAstroEl.querySelector('.rbh-bg-hint-ring');const numEl=bgHintAstroEl.querySelector('.rbh-bg-hint-num');const step=(now)=>{if(!hasActiveBackgroundTask()){stopBgHintCountdown();return;}
if(!bgHintPaused){const dt=Math.min(120,Math.max(0,now-bgHintLastTick));bgHintRemain=Math.max(0,bgHintRemain-dt);}
bgHintLastTick=now;const frac=bgHintRemain/3000;if(ringEl)ringEl.setAttribute('stroke-dashoffset',String((BG_HINT_CIRC*(1-frac)).toFixed(2)));if(numEl)numEl.textContent=String(Math.max(1,Math.ceil(bgHintRemain/1000)));if(bgHintRemain<=0){stopBgHintCountdown();return;}
bgHintRaf=requestAnimationFrame(step);};bgHintRaf=requestAnimationFrame(step);}
function stopStatusCountdown(){if(statusAstroRaf){cancelAnimationFrame(statusAstroRaf);statusAstroRaf=0;}
statusAstroRemain=0;statusAstroPaused=false;if(statusWrapEl)statusWrapEl.classList.remove('is-paused');if(statusAstroEl)statusAstroEl.hidden=true;}
function hideStatusBannerImmediately(){stopStatusCountdown();stopBgHintCountdown();currentStatusIsTestNotice=false;if(progressTrackEl){progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');}
if(progressFillEl)progressFillEl.style.width='0%';state.progressPct=0;if(statusWrapEl)statusWrapEl.classList.add('is-hidden');}
function startStatusCountdown(durationMs=5000){stopStatusCountdown();if(hasActiveBackgroundTask()||!statusWrapEl||!statusAstroEl)return;if(progressTrackEl){progressTrackEl.hidden=true;progressTrackEl.classList.remove('has-pct','is-running','is-done');}
if(progressFillEl)progressFillEl.style.width='0%';state.progressPct=0;statusAstroDuration=durationMs;statusAstroRemain=durationMs;statusAstroLastTick=performance.now();statusAstroEl.hidden=false;statusAstroEl.title=`${Math.round(durationMs/1000)} 秒后自动收起（悬停可暂停）`;const ringEl=statusAstroEl.querySelector('.rbh-status-astro-ring');const numEl=statusAstroEl.querySelector('.rbh-status-astro-num');const step=(now)=>{if(hasActiveBackgroundTask()){stopStatusCountdown();return;}
if(!statusAstroPaused){const dt=Math.min(120,Math.max(0,now-statusAstroLastTick));statusAstroRemain=Math.max(0,statusAstroRemain-dt);}
statusAstroLastTick=now;const frac=statusAstroRemain/Math.max(1,statusAstroDuration);if(ringEl)ringEl.setAttribute('stroke-dashoffset',String((ASTRO_RING_CIRC*(1-frac)).toFixed(2)));if(numEl)numEl.textContent=String(Math.max(1,Math.ceil(statusAstroRemain/1000)));if(statusAstroRemain<=0){stopStatusCountdown();currentStatusIsTestNotice=false;if(statusWrapEl&&!hasActiveBackgroundTask())statusWrapEl.classList.add('is-hidden');return;}
statusAstroRaf=requestAnimationFrame(step);};statusAstroRaf=requestAnimationFrame(step);}
function syncBackgroundUI(){const running=hasActiveBackgroundTask();if(fab)fab.classList.toggle('is-bg-running',running);if(running&&!wasBgRunning){bgHintShownForRun=false;currentStatusIsTestNotice=false;stopStatusCountdown();if(progressFillEl)progressFillEl.style.width='0%';state.progressPct=0;if(progressTrackEl){progressTrackEl.hidden=false;progressTrackEl.classList.remove('has-pct','is-done');progressTrackEl.classList.add('is-running');}
if(statusWrapEl)statusWrapEl.classList.remove('is-hidden');startBgHintOnce();}else if(running){stopStatusCountdown();if(progressTrackEl){progressTrackEl.hidden=false;progressTrackEl.classList.add('is-running');}}
if(!running){const progressStillVisible=Boolean(progressTrackEl&&!progressTrackEl.hidden);const statusStuckVisible=Boolean(statusWrapEl&&!statusWrapEl.classList.contains('is-hidden')&&!statusAstroRaf);if(wasBgRunning){stopBgHintCountdown();bgHintShownForRun=false;triggerFabStarBurst();startStatusCountdown(5000);}else if(progressStillVisible||statusStuckVisible){stopBgHintCountdown();bgHintShownForRun=false;startStatusCountdown(5000);}}
wasBgRunning=running;}
function setStatus(text,tone='info',durationMs=5000,opts={}){state.statusText=String(text||'');state.statusTone=tone;currentStatusIsTestNotice=Boolean(opts&&opts.isTestNotice);if(!statusWrapEl||!statusLineEl||!statusTextEl)return;statusWrapEl.classList.remove('is-hidden');statusLineEl.className=`rbh-status-line ${tone}`;statusTextEl.textContent=state.statusText;if(hasActiveBackgroundTask()){syncBackgroundUI();stopStatusCountdown();if(progressTrackEl)progressTrackEl.hidden=false;startBgHintOnce();}else{startStatusCountdown(durationMs);}}
function setProgress(label,pct){const p=Math.max(0,Math.min(100,Number(pct||0)));state.progressPct=p;if(!progressFillEl||!progressTrackEl)return;if(!hasActiveBackgroundTask())return;progressTrackEl.hidden=false;progressFillEl.style.width=`${p}%`;progressTrackEl.classList.toggle('has-pct',p>0);if(statusWrapEl)statusWrapEl.classList.remove('is-hidden');syncBackgroundUI();}
function showToast(text,tone='info'){if(!toastEl||(panel&&panel.hidden)){showPortalToast(text,tone);return;}
clearTimeout(toastTimer);toastEl.className='';toastEl.innerHTML=`<svg class="rbh-toast-ring" viewBox="0 0 14 14" aria-hidden="true">`+`<circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4"/>`+`<circle class="rbh-toast-ring-fg" cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" transform="rotate(-90 7 7)"/>`+`</svg><span class="rbh-toast-msg">${escHtml(text)}</span>`;void toastEl.offsetWidth;toastEl.className=`show sheen ${tone}`;toastTimer=setTimeout(()=>{if(toastEl)toastEl.className=tone;},3000);}
function renderUpdateBanner(){if(!updateBannerEl)return;if(!state.updateAvailable||!state.latestVersion){updateBannerEl.hidden=true;updateBannerEl.innerHTML='';return;}
updateBannerEl.hidden=false;updateBannerEl.innerHTML=`
      <span>发现新版本 <b>v${escHtml(state.latestVersion.replace(/^v\.?/i,''))}</b>（当前 ${escHtml(DISPLAY_VERSION)}）</span>
      <button type="button" class="rbh-jump-link" id="rbh-up-now">立即更新</button>
    `;updateBannerEl.querySelector('#rbh-up-now').onclick=()=>{W.open(state.updateInstallUrl||`${CLOUD_UPDATE_URL}?t=${Date.now()}`,'_blank','noopener');};}
function navigateTo(viewName,opts={}){const prevView=state.view;closeInPanelModal(false);closeRubyBillFloatCard(true);const nextView=viewName||'home';if(currentStatusIsTestNotice&&!hasActiveBackgroundTask()&&nextView!=='home'){hideStatusBannerImmediately();}
state.view=nextView;if(opts&&opts.roleCategory)state.roleCategory=opts.roleCategory;if(opts&&opts.sayHiTab)state.sayHiTab=opts.sayHiTab;if((state.view==='roles'||state.view==='sayhi'||state.view==='page')&&!state.modelsLoaded)void loadModelsList(false);if((state.view==='collections'||state.view==='page'||state.view==='roles')&&!state.collections.length){void refreshCollectionsList(true).then(()=>renderAll());}
if(state.view==='accounts'&&!state.currentUser)void syncCurrentUserSnapshot(true);renderAll();if(state.view==='sayhi'){if(prevView==='home')showSayHiEntryBanner();if(state.authorsMap.size>0&&!state.authorAutoSyncRunning&&!state.scanning&&!state.sayHiRunning){void syncAuthorsLatestBatch('auto');}}else{hideSayHiEntryBanner();}
if(state.view==='collections'&&state.colSubTab==='manage'&&!state.colManageAutoLoaded&&!state.colManageLoadingAll){void loadAllCollectionsDetailsConcurrent(false);}
if(state.view==='archives'&&getActiveChatContext()){void refreshCurrentActiveChatSession({showBubble:false,preferLight:true});}}
function renderHeader(){if(!headerTitleEl)return;const viewTitles={home:'Rubii小助手ᗜ×ᗜ',accounts:'账号管理',roles:'角色总览',sayhi:'一键SayHi',page:'当前页收藏',collections:'收藏夹整理',archives:'对话整理',};const isHome=state.view==='home';const expBtn=panel?panel.querySelector('#rbh-btn-export'):null;if(expBtn)expBtn.hidden=!isHome;if(isHome){headerTitleEl.innerHTML=`
        <span class="rbh-title-star" aria-hidden="true">${ico('starBadge')}</span>
        <span class="rbh-title" id="rbh-home-title">Rubii小助手ᗜ×ᗜ</span>
        <button type="button" class="rbh-ver-btn ${state.updateAvailable?'has-new':''}" id="rbh-ver-check" title="点击检查更新">
          ${state.updateAvailable?`${escHtml(DISPLAY_VERSION)} 有新版`:escHtml(DISPLAY_VERSION)}
        </button>
      `;headerTitleEl.querySelector('#rbh-ver-check').onclick=()=>{if(state.updateAvailable)W.open(state.updateInstallUrl||CLOUD_UPDATE_URL,'_blank','noopener');else void checkForScriptUpdate(true);};headerTitleEl.querySelector('#rbh-home-title')?.addEventListener('click',()=>{titleEggClicks++;clearTimeout(titleEggTimer);titleEggTimer=setTimeout(()=>{titleEggClicks=0;},1800);if(titleEggClicks>=5){titleEggClicks=0;showToast(`原创签名核验：${getOrigAuthorFingerprint()} · ${DISPLAY_VERSION}`,'ok');}});}else{headerTitleEl.innerHTML=`
        <button type="button" class="rbh-back-btn" id="rbh-go-home">${ico('back')}<span>主页</span></button>
        <span class="rbh-title">${escHtml(viewTitles[state.view]||'Rubii小助手ᗜ×ᗜ')}</span>
      `;headerTitleEl.querySelector('#rbh-go-home').onclick=()=>navigateTo('home');}}
function renderAvatarHtml(url,fallbackLabel,hasNew=false){const ch=String(fallbackLabel||'?').trim().slice(0,1)||'?';const inner=url?`<img class="rbh-acc-avatar" src="${escHtml(url)}" loading="lazy" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"><div class="rbh-acc-avatar-ph" style="display:none;">${escHtml(ch)}</div>`:`<div class="rbh-acc-avatar-ph">${escHtml(ch)}</div>`;if(!hasNew)return inner;return`<div class="rbh-av-wrap">${inner}<span class="rbh-new-dot" title="检测到新发布作品，展开作品即消">NEW</span></div>`;}
function renderHomeView(){listEl.classList.add('is-home');controlsEl.innerHTML='';const curUser=state.currentUser;const curAcc=findMatchedSavedAccount(curUser);const rubyVal=curUser?curUser.token:(curAcc?curAcc.token:null);const accLabel=curAcc?curAcc.note:(curUser?curUser.name:'');const accSubText=accLabel?`${accLabel}${rubyVal!=null?` · ${formatRubyCompact(rubyVal)}`:''}`:(state.savedAccounts.length?`已存 ${state.savedAccounts.length} 个 · 切号/签到`:'切号与静默签到');const authorCnt=getSubscribedAuthorsCount();const charCnt=getFollowedCharsCount();const likedCnt=getLikedMomentsList().length;const validMomentCnt=[...state.momentsMap.values()].filter((m)=>m.status!=='deleted').length;listEl.innerHTML=`
      <div class="rbh-home-wrap">
        <div class="rbh-home-main">
          <div class="rbh-home-top-row">
            <div class="rbh-home-summary">
              <div style="display:flex;align-items:center;"><span class="rbh-sum-badge">数据总览</span></div>
              <div class="rbh-sum-grid">
                <div><div class="rbh-sum-num">${authorCnt}</div><div class="rbh-sum-lbl">关注作者</div></div>
                <div><div class="rbh-sum-num" style="color:#6B72A8;">${charCnt}</div><div class="rbh-sum-lbl">关注角色</div></div>
                <div><div class="rbh-sum-num" style="color:#C25567;">${likedCnt}</div><div class="rbh-sum-lbl">收藏时刻</div></div>
              </div>
            </div>
            <button type="button" class="rbh-home-acc-card" data-go="accounts">
              <div class="rbh-home-acc-top">
                <span style="display:inline-flex;align-items:center;gap:4px;">${ico('user')}<span>账号管理</span></span>
                <span style="color:#8FB0D6;display:inline-flex;">${ico('chevRight')}</span>
              </div>
              <div class="rbh-home-acc-sub">${escHtml(accSubText)}</div>
            </button>
          </div>

          <div class="rbh-home-mid-row">
            <button type="button" class="rbh-home-sayhi-sq" id="rbh-home-go-sayhi" title="快捷进入一键SayHi打招呼">
              <div class="rbh-home-sayhi-ico">${ico('send')}</div>
              <div class="rbh-home-sayhi-title">一键SayHi</div>
              <div class="rbh-home-sayhi-sub">选模快发</div>
            </button>
            <button type="button" class="rbh-roles-hero-card" data-go="roles">
              <div class="rbh-roles-hero-top">
                <div class="rbh-roles-hero-ico">${ico('scan')}</div>
                <div class="rbh-roles-hero-title">角色总览</div>
                <div class="rbh-menu-right">
                  <span class="rbh-menu-badge">${validMomentCnt||state.charsMap.size}</span>
                  <span style="color:#B4C7DC;display:inline-flex;">${ico('chevRight')}</span>
                </div>
              </div>
              <div class="rbh-roles-hero-desc">全部时刻状态、按作者查看、收藏未聊与聊过未收藏</div>
            </button>
          </div>

          <div class="rbh-home-tool-row" data-go="archives" role="button" tabindex="0">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
              <div class="rbh-tile-icon">${ico('archive')}</div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:12.5px;font-weight:800;color:var(--oreo-title);">对话整理</span>
                  <span class="rbh-menu-badge" style="flex:0 0 auto;">${state.sessions.length||'整理'}</span>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:3px;">
                  <span style="font-size:10px;color:var(--oreo-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">历史对话预览、改名与双版导出</span>
                  <button type="button" class="rbh-mini-switch ${state.roundRemindEnabled?'is-on':''}" id="rbh-round-remind-sw" title="${state.roundRemindEnabled?'对话轮数提醒：已开启（点击关闭）':'对话轮数提醒：已关闭（点击开启）'}" aria-label="对话轮数提醒开关"></button>
                </div>
              </div>
            </div>
          </div>

          <div class="rbh-menu-grid-2">
            <button type="button" class="rbh-menu-tile" data-go="page">
              <div class="rbh-tile-top">
                <div class="rbh-tile-icon">${ico('radar')}</div>
                <span class="rbh-menu-badge">${state.pageMoments.length}</span>
              </div>
              <div class="rbh-tile-title">当前页收藏</div>
              <div class="rbh-tile-desc">同页累加抓取、只看未收藏与按作者归夹</div>
            </button>

            <button type="button" class="rbh-menu-tile" data-go="collections">
              <div class="rbh-tile-top">
                <div class="rbh-tile-icon">${ico('folder')}</div>
                <span class="rbh-menu-badge">${state.collections.length||'整理'}</span>
              </div>
              <div class="rbh-tile-title">收藏夹整理</div>
              <div class="rbh-tile-desc">官方收藏夹管理、未归夹排查与按作者建夹归类</div>
            </button>
          </div>
        </div>

        <div class="rbh-home-footer">
          <div class="rbh-lume-divider" aria-hidden="true">
            <span class="rbh-lume-dot"></span>
            <span class="rbh-lume-moon">${ico('miniMoon')}</span>
            <span class="rbh-lume-dot"></span>
          </div>
          <div class="rbh-home-update-float-row">
            <button type="button" class="rbh-home-update-pill ${state.updateAvailable?'is-update-new':''}" id="rbh-home-check-up" ${state.updateChecking?'disabled':''}>
              ${ico('refresh')}<span>${state.updateChecking?'检查中...':(state.updateAvailable?'立即更新':'检查更新')}</span>
            </button>
            <button type="button" class="rbh-home-update-pill" id="rbh-home-open-log" title="查看运行记录与最近更新日志">
              ${ico('fileText')}<span>日志</span>
            </button>
          </div>
          <div class="rbh-author-credit">
            <div>Rubii小助手ᗜ×ᗜ · 作者 <b>Choyi</b> · 反馈 <button type="button" class="rbh-credit-mail" id="rbh-copy-mail" title="点击复制反馈邮箱" aria-label="复制反馈邮箱">choyi62ll@gmail.com</button></div>
            <div><b>禁止二传二改，仅限交流学习使用</b></div>
          </div>
        </div>
      </div>
    `;listEl.querySelectorAll('[data-go]').forEach((btn)=>{btn.onclick=(e)=>{if(e.target.closest('#rbh-round-remind-sw'))return;navigateTo(btn.dataset.go);};});listEl.querySelector('#rbh-home-go-sayhi')?.addEventListener('click',()=>{navigateTo('sayhi',{sayHiTab:'authors'});});listEl.querySelector('#rbh-copy-mail')?.addEventListener('click',async()=>{const ok=await copyToClipboard('choyi62ll@gmail.com');showToast(ok?'已复制反馈邮箱 choyi62ll@gmail.com':'复制失败',ok?'ok':'warn');});listEl.querySelector('#rbh-round-remind-sw')?.addEventListener('click',(e)=>{e.stopPropagation();state.roundRemindEnabled=!state.roundRemindEnabled;try{W.localStorage.setItem('rbh_round_remind_v1',state.roundRemindEnabled?'1':'0');}catch(_){}
showToast(state.roundRemindEnabled?'对话轮数提醒：已开启':'对话轮数提醒：已关闭','ok');renderHomeView();});listEl.querySelector('#rbh-home-check-up')?.addEventListener('click',()=>{if(state.updateAvailable)W.open(state.updateInstallUrl||CLOUD_UPDATE_URL,'_blank','noopener');else void checkForScriptUpdate(true);});listEl.querySelector('#rbh-home-open-log')?.addEventListener('click',()=>openLogModal());}
function renderAccountsView(){listEl.classList.remove('is-home');const cur=state.currentUser;const matchedCur=findMatchedSavedAccount(cur);const utcToday=getTodayUtcDateKey();const pwdCount=state.savedAccounts.filter((a)=>a.hasPwd).length;const busy=state.accountSwitching||state.accountCheckinRunning;controlsEl.innerHTML=`
      <div class="rbh-tip-text">
        <div>1. 密码仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Rubii 官方接口；切换账号自动隔离各号数据。</div>
        <div style="margin-top:2px;">2. 当前登录账号右上角可开关「扣费提醒」；点「查流水」查看今日/昨日账单，次日签到后自动汇总前一日消耗。</div>
      </div>
      <div class="rbh-btn-row">
        ${state.accountCheckinRunning?`
          <button type="button" class="rbh-btn danger flex1" id="acc-checkin-stop">停止签到</button>
        `:`
          <button type="button" class="rbh-btn primary flex1" id="acc-checkin-all" ${state.accountSwitching||(!pwdCount&&!cur)?'disabled':''}>
            ${ico('bolt')}<span>静默一键签到${pwdCount?` (${pwdCount})`:''}</span>
          </button>
        `}
        <button type="button" class="rbh-btn sky" id="acc-add-btn" ${busy?'disabled':''}>${ico('plus')}<span>添加账号</span></button>
      </div>
    `;controlsEl.querySelector('#acc-checkin-all')?.addEventListener('click',()=>void runSilentBatchCheckIn());controlsEl.querySelector('#acc-checkin-stop')?.addEventListener('click',()=>{state.accountCheckinStop=true;setStatus('正在停止签到...','warn');});controlsEl.querySelector('#acc-add-btn')?.addEventListener('click',()=>void openAccountEditorModal(null,false));const renderCheckInPill=(obj,isUserSnap=false)=>{const tip='每日签到按 UTC 0 点（北京时间 08:00）刷新';if(!obj)return`<span class="rbh-pill unknown" title="${tip}">待签到</span>`;const okToday=isUserSnap?Boolean(obj.checkedInToday):(obj.lastCheckInDate===utcToday);if(okToday){const rw=isUserSnap?Number(obj.todayReward||0):Number(obj.lastCheckInReward||0);return`<span class="rbh-pill public" title="${tip}">今日已签${rw>0?` +${formatRubyNumber(rw)}`:''}</span>`;}
return`<span class="rbh-pill unknown" title="${tip}">待签到</span>`;};const renderRubyVipBox=(obj)=>{if(!obj||obj.token==null)return'<div class="rbh-acc-gem-box"><span>剩余 Ruby：暂未读取（签到或刷新后显示）</span></div>';const vipBadges=getAccountVipBadgesFromObj(obj);const vipHtml=vipBadges.length?vipBadges.map((b)=>`<span class="rbh-vip-pill ${b.level}">${escHtml(b.text)}</span>`).join(''):'<span class="rbh-vip-pill none">无会员</span>';return`
        <div class="rbh-acc-gem-box">
          <b style="color:#3E3431;font-size:12px;white-space:nowrap;">剩余 Ruby ${escHtml(formatRubyNumber(obj.token))}</b>
          <div class="rbh-acc-vip-col">${vipHtml}</div>
        </div>
      `;};const curWatchOn=isRubyWatchEnabledForCurrent();const curUnsavedChecked=Boolean(cur&&cur.checkedInToday);const curUnsavedHtml=cur&&!matchedCur?`
      <div class="rbh-acc-card is-current">
        <div class="rbh-acc-head-row">
          ${renderAvatarHtml(cur.avatarUrl,cur.name||'我')}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(cur.name||'当前登录账号')}</span>
              <span class="rbh-pill ice">当前登录 · 未保存</span>
              ${renderCheckInPill(cur,true)}
              <span class="rbh-acc-watch-wrap" title="${curWatchOn?'扣费提醒：已开启（发消息结算后在侧边栏旁飘出扣费）':'扣费提醒：已关闭（点击开启）'}">
                <span class="rbh-acc-watch-lbl">扣费提醒</span>
                <button type="button" class="rbh-mini-switch ${curWatchOn?'is-on':''}" id="acc-cur-watch" aria-label="扣费提醒开关"></button>
              </span>
            </div>
            <div style="font-size:10px;color:#766E6B;margin-top:3px;word-break:break-all;">
              ${cur.email?escHtml(cur.email):''}${cur.uid?`${cur.email?' · ':''}UID ${escHtml(cur.uid)}`:''}
            </div>
          </div>
        </div>
        ${renderRubyVipBox(cur)}
        <div class="rbh-card-footer">
          <button type="button" class="rbh-jump-link" id="acc-cur-save" ${busy?'disabled':''}>${ico('plus')}<span>保存此账号</span></button>
          <button type="button" class="rbh-jump-link ${curUnsavedChecked?'secondary':''}" id="acc-cur-refresh" ${busy?'disabled':''}>${curUnsavedChecked?ico('refresh'):ico('bolt')}<span>${curUnsavedChecked?'刷新余额':'签到'}</span></button>
          <button type="button" class="rbh-jump-link secondary" id="acc-cur-bill" ${busy?'disabled':''} title="查看今日与昨日官方 Ruby 消耗账单">${ico('fileText')}<span>查流水</span></button>
        </div>
      </div>
    `:'';const sortedAccounts=state.savedAccounts.slice().sort((a,b)=>{const aCur=matchedCur&&matchedCur.id===a.id?1:0;const bCur=matchedCur&&matchedCur.id===b.id?1:0;return bCur-aCur;});const cardsHtml=sortedAccounts.map((acc)=>{const isCur=Boolean(matchedCur&&matchedCur.id===acc.id);const isRefreshing=state.accountRefreshingId===acc.id;const watchOn=acc.rubyWatchEnabled!==false;const checkedToday=isCur?Boolean((cur&&cur.checkedInToday)||acc.lastCheckInDate===utcToday):(acc.lastCheckInDate===utcToday);return`
        <div class="rbh-acc-card ${isCur?'is-current':''}">
          <div class="rbh-acc-head-row">
            ${renderAvatarHtml(acc.avatarUrl,acc.note)}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(acc.note)}</span>
                ${isCur?'<span class="rbh-pill ice">当前登录</span>':''}
                ${renderCheckInPill(acc,false)}
                <span class="rbh-pill ${acc.hasPwd?'ice':'unknown'}">${acc.hasPwd?'已存密码':'仅存邮箱'}</span>
                ${isCur?`
                  <span class="rbh-acc-watch-wrap" title="${watchOn?'扣费提醒：已开启（发消息结算后在侧边栏旁飘出扣费）':'扣费提醒：已关闭（点击开启）'}">
                    <span class="rbh-acc-watch-lbl">扣费提醒</span>
                    <button type="button" class="rbh-mini-switch ${watchOn?'is-on':''}" data-acc-watch="${escHtml(acc.id)}" aria-label="扣费提醒开关"></button>
                  </span>
                `:''}
              </div>
              <div style="font-size:10px;color:#766E6B;margin-top:3px;word-break:break-all;">
                ${escHtml(acc.email)}${acc.username&&acc.username!==acc.note?` · ${escHtml(acc.username)}`:''}
              </div>
              ${acc.lastErr?`<div style="font-size:10px;color:#B85265;margin-top:2px;">上次提示：${escHtml(acc.lastErr)}</div>`:''}
            </div>
          </div>
          ${renderRubyVipBox(acc)}
          <div class="rbh-card-footer">
            ${!isCur?`<button type="button" class="rbh-jump-link" data-acc-sw="${escHtml(acc.id)}" ${busy?'disabled':''}>${ico('switchAcc')}<span>${acc.hasPwd?'一键切换':'退出并复制邮箱'}</span></button>`:''}
            <button type="button" class="rbh-jump-link ${checkedToday?'secondary':''}" data-acc-ci="${escHtml(acc.id)}" ${busy||isRefreshing?'disabled':''}>${isRefreshing?ico('refresh'):(checkedToday?ico('refresh'):ico('bolt'))}<span>${isRefreshing?(checkedToday?'刷新中...':'签到中...'):(checkedToday?'刷新余额':'签到')}</span></button>
            <button type="button" class="rbh-jump-link secondary" data-acc-bill="${escHtml(acc.id)}" ${busy?'disabled':''} title="查看今日与昨日官方 Ruby 消耗账单">${ico('fileText')}<span>查流水</span></button>
            <button type="button" class="rbh-jump-link secondary" data-acc-ed="${escHtml(acc.id)}" ${busy?'disabled':''}>${ico('edit')}<span>编辑</span></button>
            <button type="button" class="rbh-jump-link danger-soft" data-acc-del="${escHtml(acc.id)}" ${busy?'disabled':''} style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
      `;}).join('');listEl.innerHTML=`${curUnsavedHtml}${cardsHtml||(!curUnsavedHtml?'<div class="rbh-empty">还没有保存任何账号，请先登录 Rubii 或点上方「添加账号」。</div>':'')}`;listEl.querySelector('#acc-cur-save')?.addEventListener('click',()=>void openAccountEditorModal(null,true));listEl.querySelector('#acc-cur-refresh')?.addEventListener('click',async()=>{const already=Boolean(state.currentUser&&state.currentUser.checkedInToday);const snap=await syncCurrentUserSnapshot(false,!already);if(snap){if(snap.claimedNow)showToast(`签到成功 +${formatRubyNumber(snap.claimedReward||30)} · Ruby ${formatRubyCompact(snap.token)}`,'ok');else if(!already&&snap.checkedInToday)showToast(`今日已签 · Ruby ${formatRubyCompact(snap.token)}`,'ok');else showToast(`已刷新余额：Ruby ${formatRubyCompact(snap.token)}`,'ok');}});listEl.querySelector('#acc-cur-watch')?.addEventListener('click',()=>{const next=!isRubyWatchEnabledForCurrent();setRubyWatchEnabledForCurrent(next);showToast(next?'扣费提醒：已开启':'扣费提醒：已关闭','ok');if(next&&!rubyWatchBaselineReady)void primeRubyWatchBaseline();renderAccountsView();});listEl.querySelector('#acc-cur-bill')?.addEventListener('click',()=>{openRubyBillFloatCard({title:'Ruby 消耗账单',accountLabel:(cur&&cur.name)||'当前账号',balance:cur?cur.token:null,bill:null,isCurrentAccount:true,accountObj:null,});});listEl.querySelectorAll('[data-acc-watch]').forEach((b)=>{b.onclick=()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accWatch);if(!a)return;a.rubyWatchEnabled=a.rubyWatchEnabled===false;void saveAccountVault();showToast(a.rubyWatchEnabled?'扣费提醒：已开启':'扣费提醒：已关闭','ok');if(a.rubyWatchEnabled&&matchedCur&&matchedCur.id===a.id&&!rubyWatchBaselineReady)void primeRubyWatchBaseline();renderAccountsView();};});listEl.querySelectorAll('[data-acc-bill]').forEach((b)=>{b.onclick=()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accBill);if(!a)return;const isCur=Boolean(matchedCur&&matchedCur.id===a.id);openRubyBillFloatCard({title:'Ruby 消耗账单',accountLabel:a.note,balance:a.token,bill:a.billCache||null,isCurrentAccount:isCur,accountObj:a,autoRefresh:true,});};});listEl.querySelectorAll('[data-acc-sw]').forEach((b)=>{b.onclick=()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accSw);if(a)void switchToAccount(a);};});listEl.querySelectorAll('[data-acc-ci]').forEach((b)=>{b.onclick=()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accCi);if(a)void refreshSingleSavedAccount(a);};});listEl.querySelectorAll('[data-acc-ed]').forEach((b)=>{b.onclick=()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accEd);if(a)void openAccountEditorModal(a,false);};});listEl.querySelectorAll('[data-acc-del]').forEach((b)=>{b.onclick=async()=>{const a=state.savedAccounts.find((x)=>x.id===b.dataset.accDel);if(!a||!W.confirm(`确认移除账号「${a.note}」吗？不会影响原账号。`))return;await clearAccountCred(a.id);state.savedAccounts=state.savedAccounts.filter((x)=>x.id!==a.id);await saveAccountVault();showToast(`已移除「${a.note}」`,'ok');renderAll();};});}
function renderStatusPillHtml(st){if(st==='public')return'<span class="rbh-pill public">公开</span>';if(st==='hidden')return'<span class="rbh-pill hidden">隐藏</span>';if(st==='deleted')return'<span class="rbh-pill deleted">已删除</span>';return'<span class="rbh-pill unknown">待确认</span>';}
function renderChatStatePillHtml(m){if(!m)return'';if(m.hasChat)return`<span class="rbh-pill ice">${m.roundCount?`${m.roundCount}轮`:'已聊'}</span>`;return'<span class="rbh-pill unchatted">未聊</span>';}
function renderFollowCharBtnHtml(charId,isFollowed,attr='data-ro-follow'){if(!charId)return'';if(isFollowed){return`<button type="button" class="rbh-follow-btn is-on" ${attr}="${escHtml(charId)}" title="已关注该角色（点击取消关注）" aria-label="已关注角色">${ico('check')}</button>`;}
return`<button type="button" class="rbh-follow-btn" ${attr}="${escHtml(charId)}" title="关注该角色（不自动加入收藏夹）" aria-label="关注角色">${ico('plus')}<span>关注</span></button>`;}
function renderMomentLikeBtnHtml(m,attr='data-ro-mlike'){if(!m||!m.id)return'';if(m.isLiked){return`<button type="button" class="rbh-act-pill is-lit-heart" ${attr}="${escHtml(m.id)}" title="已收藏该时刻（点击取消）" aria-label="已收藏">${ico('heartFill')}</button>`;}
return`<button type="button" class="rbh-act-pill" ${attr}="${escHtml(m.id)}" title="收藏该时刻（官方爱心/喜欢）" aria-label="收藏">${ico('heart')}<span>收藏</span></button>`;}
function renderMomentColBtnHtml(m,attr='data-ro-mcol'){if(!m||!m.id||m.status==='hidden')return'';const inCol=state.collectedMomentIds.has(m.id);if(inCol){return`<button type="button" class="rbh-act-pill is-lit-star" ${attr}="${escHtml(m.id)}" title="已加入收藏夹（点击管理或继续归入）" aria-label="已入夹">${ico('starFill')}</button>`;}
return`<button type="button" class="rbh-act-pill" ${attr}="${escHtml(m.id)}" title="加入指定收藏夹（官方星星）" aria-label="入夹">${ico('star')}<span>入夹</span></button>`;}
function getSelectAllTargetMoments(data){const{entries,flatMoments,authorGroups}=data;if(state.roleCategory==='authors'){if(state.roleExpandedAuthorKey){const g=authorGroups.find((x)=>x.key===state.roleExpandedAuthorKey);if(g){if(state.roleExpandedAuthorCharId){const ce=g.entries.find((e)=>e.char.id===state.roleExpandedAuthorCharId);if(ce)return ce.moments.filter((m)=>m.status!=='deleted');}
return g.entries.flatMap((e)=>e.moments).filter((m)=>m.status!=='deleted');}}
return entries.flatMap((e)=>e.moments).filter((m)=>m.status!=='deleted');}
if(state.roleCategory!=='authors'&&!state.allMomentsByChar){return flatMoments.map((r)=>r.moment).filter((m)=>m.status!=='deleted');}
if(state.roleExpandedCharId){const ce=entries.find((e)=>e.char.id===state.roleExpandedCharId);if(ce)return ce.moments.filter((m)=>m.status!=='deleted');}
return entries.flatMap((e)=>e.moments).filter((m)=>m.status!=='deleted');}
function updateRolesSelectionUI(){if(!controlsEl||state.view!=='roles')return;const data=computeRoleOverviewData();const scopeMoments=getSelectAllTargetMoments(data);const scopeSelCount=scopeMoments.filter((m)=>state.selectedMomentIds.has(m.id)).length;const totalSelCount=[...state.selectedMomentIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted';}).length;const selBtn=controlsEl.querySelector('#ro-sel-all-m');const likeBtn=controlsEl.querySelector('#ro-batch-like');const colBtn=controlsEl.querySelector('#ro-batch-col');if(selBtn){const allSel=scopeMoments.length>0&&scopeSelCount===scopeMoments.length;selBtn.classList.toggle('active',allSel);selBtn.innerHTML=`${ico('checkSq')}<span>${allSel?'取消全选':`全选(${scopeMoments.length})`}</span>`;}
if(likeBtn){likeBtn.disabled=state.pageBusy||!totalSelCount;likeBtn.innerHTML=`${ico('heart')}<span>批量收藏(${totalSelCount})</span>`;}
if(colBtn){colBtn.disabled=state.colBusy||!totalSelCount;colBtn.innerHTML=`${ico('star')}<span>批量入夹(${totalSelCount})</span>`;}}
function renderRolesView(){listEl.classList.remove('is-home');const data=computeRoleOverviewData();const{counts}=data;const pendingN=[...state.charsMap.values()].filter((c)=>!c.momentsSyncedAt).length;const scopeMoments=getSelectAllTargetMoments(data);const scopeSelCount=scopeMoments.filter((m)=>state.selectedMomentIds.has(m.id)).length;const allSel=scopeMoments.length>0&&scopeSelCount===scopeMoments.length;const totalSelCount=[...state.selectedMomentIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted';}).length;const isHiddenCat=state.roleCategory==='hidden';const showByCharBtn=state.roleCategory!=='authors';controlsEl.innerHTML=`
      <div class="rbh-btn-row">
        ${state.scanning?`
          ${state.scanPaused?`<button type="button" class="rbh-btn primary flex1" id="ro-resume-scan" title="恢复扫描队列">${ico('play')}<span>继续扫描</span></button>`:''}
          <button type="button" class="rbh-btn danger ${state.scanPaused?'':'flex1'}" id="ro-stop-scan" title="停止当前扫描">停止扫描</button>
        `:`
          <button type="button" class="rbh-btn primary flex1" id="ro-scan-full" title="全量同步作者、角色、喜欢时刻与对话记录">${ico('scan')}<span>扫描全部角色</span></button>
          <button type="button" class="rbh-btn sky" id="ro-scan-inc" ${state.charsMap.size?'':'disabled'} title="仅更新新增与待确认项">${ico('refresh')}<span>增量更新</span></button>
          ${pendingN&&state.charsMap.size?`<button type="button" class="rbh-btn warm sm" id="ro-scan-pend" title="补扫未完成状态校验的角色">补扫(${pendingN})</button>`:''}
        `}
      </div>

      <div class="rbh-cat-grid-5-wrap">
        <div class="rbh-cat-grid-5-top">
          <button type="button" class="rbh-cat-chip ${state.roleCategory==='all'?'active':''}" data-rcat="all" title="查看全部公开时刻">
            <span class="rbh-cat-num">${counts.allMoments}</span>
            <span class="rbh-cat-lbl">全部时刻</span>
          </button>
          <button type="button" class="rbh-cat-chip ${state.roleCategory==='authors'?'active':''}" data-rcat="authors" title="按作者查看名下角色与时刻">
            <span class="rbh-cat-num">${counts.authors}</span>
            <span class="rbh-cat-lbl">按作者查看</span>
          </button>
        </div>
        <div class="rbh-cat-grid-5-bot">
          <button type="button" class="rbh-cat-chip ${state.roleCategory==='followed-unchatted'?'active':''}" data-rcat="followed-unchatted" title="已收藏或已关注角色但未聊过的公开时刻">
            <span class="rbh-cat-num">${counts['followed-unchatted']}</span>
            <span class="rbh-cat-lbl">收藏未聊</span>
          </button>
          <button type="button" class="rbh-cat-chip ${state.roleCategory==='unfollowed-chatted'?'active':''}" data-rcat="unfollowed-chatted" title="聊过但尚未收藏的公开时刻">
            <span class="rbh-cat-num">${counts['unfollowed-chatted']}</span>
            <span class="rbh-cat-lbl">聊过未收藏</span>
          </button>
          <button type="button" class="rbh-cat-chip ${isHiddenCat?'active':''}" data-rcat="hidden" title="集中查看所有隐藏时刻（支持收藏与对话，官方不支持入夹）">
            <span class="rbh-cat-num">${counts.hidden}</span>
            <span class="rbh-cat-lbl">隐藏时刻</span>
          </button>
        </div>
      </div>

      <input type="text" class="rbh-input" id="ro-search" placeholder="搜作者名/UID/角色名/时刻名/标签，空格分隔" value="${escHtml(state.roleSearch)}">

      <div class="rbh-batch-strip">
        <button type="button" class="rbh-pill-toggle ${allSel?'active':''}" id="ro-sel-all-m" title="折叠状态下仅全选当前打开栏" style="flex:1 1 0;">${ico('checkSq')}<span>${allSel?'取消全选':`全选(${scopeMoments.length})`}</span></button>
        <button type="button" class="rbh-btn sky sm" id="ro-batch-like" ${state.pageBusy||!totalSelCount?'disabled':''} title="批量收藏已勾选的时刻（官方爱心）" style="flex:1 1 0;">${ico('heart')}<span>批量收藏(${totalSelCount})</span></button>
        ${!isHiddenCat?`<button type="button" class="rbh-btn primary sm" id="ro-batch-col" ${state.colBusy||!totalSelCount?'disabled':''} title="将已勾选时刻批量加入收藏夹（官方星星）" style="flex:1 1 0;">${ico('star')}<span>批量入夹(${totalSelCount})</span></button>`:''}
        ${showByCharBtn?`<button type="button" class="rbh-pill-toggle ${state.allMomentsByChar?'active':''}" id="ro-toggle-bychar" title="${state.allMomentsByChar?'当前按角色折叠查看，点击恢复平铺时刻':'默认按时刻展示，点击切换按角色查看'}" style="flex:0 0 auto;">${ico('users')}<span>按角色查看</span></button>`:''}
      </div>
    `;controlsEl.querySelector('#ro-scan-full')?.addEventListener('click',()=>void startRoleOverviewScan('full'));controlsEl.querySelector('#ro-scan-inc')?.addEventListener('click',()=>void startRoleOverviewScan('update'));controlsEl.querySelector('#ro-scan-pend')?.addEventListener('click',()=>void startRoleOverviewScan('pending'));controlsEl.querySelector('#ro-resume-scan')?.addEventListener('click',()=>{state.scanPaused=false;setStatus('正在恢复扫描...');renderControls();});controlsEl.querySelector('#ro-stop-scan')?.addEventListener('click',()=>{state.scanStop=true;state.scanPaused=false;setStatus('正在停止扫描...','warn');});controlsEl.querySelectorAll('[data-rcat]').forEach((b)=>{b.onclick=()=>{const nextCat=b.dataset.rcat;const changed=state.roleCategory!==nextCat;state.roleCategory=nextCat;state.roleExpandedCharId='';renderAll();if(changed&&nextCat!=='authors'&&!state.allMomentsByChar&&!hasActiveBackgroundTask()){setStatus('当前默认按时刻展示，可点「按角色查看」切换分组','info',3000);}};});controlsEl.querySelector('#ro-toggle-bychar')?.addEventListener('click',()=>{state.allMomentsByChar=!state.allMomentsByChar;state.roleExpandedCharId='';renderAll();if(!hasActiveBackgroundTask()){setStatus(state.allMomentsByChar?'已切换为按角色折叠查看':'已切换为按时刻平铺展示','info',2500);}});controlsEl.querySelector('#ro-search').oninput=(e)=>{state.roleSearch=e.target.value;renderRolesListOnly();updateRolesSelectionUI();};controlsEl.querySelector('#ro-sel-all-m').onclick=()=>{const freshScope=getSelectAllTargetMoments(computeRoleOverviewData());const curAllSel=freshScope.length>0&&freshScope.every((m)=>state.selectedMomentIds.has(m.id));if(curAllSel)freshScope.forEach((m)=>state.selectedMomentIds.delete(m.id));else freshScope.forEach((m)=>state.selectedMomentIds.add(m.id));listEl.querySelectorAll('[data-ro-mchk]').forEach((chk)=>{chk.checked=state.selectedMomentIds.has(chk.dataset.roMchk);});updateRolesSelectionUI();};controlsEl.querySelector('#ro-batch-like').onclick=()=>{const targets=[...state.selectedMomentIds].map((id)=>state.momentsMap.get(id)).filter((m)=>m&&m.status!=='deleted');void batchPageAction('like',targets);};controlsEl.querySelector('#ro-batch-col')?.addEventListener('click',()=>{const targets=[...state.selectedMomentIds].map((id)=>state.momentsMap.get(id)).filter((m)=>m&&m.status!=='deleted'&&m.status!=='hidden');openQuickAddToCollectionModal(targets,'moment','');});renderRolesListOnly();}
function renderMomentSubListHtml(c,moments,isLoading,chkAttr='data-ro-mchk',selSet=state.selectedMomentIds){if(!moments.length){return`<div style="font-size:10.5px;color:var(--oreo-muted);padding:2px 4px;">${isLoading?'正在读取该角色名下的全部时刻...':'暂未读取到时刻，点击「刷新时刻」拉取'}</div>`;}
return moments.map((m)=>{const checked=selSet.has(m.id);const dispTitle=getMomentDisplayTitle(m);const tags=(m.tags||[]).slice(0,5);return`
        <div class="rbh-subitem">
          <div class="rbh-row between" style="gap:5px;flex-wrap:nowrap;">
            <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
              <input type="checkbox" class="rbh-chk" ${chkAttr}="${escHtml(m.id)}" ${checked?'checked':''} aria-label="选择时刻 ${escHtml(dispTitle)}">
              <span style="font-weight:750;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(dispTitle)}">${escHtml(dispTitle)}</span>
            </div>
            <div class="rbh-row" style="gap:3px;flex:0 0 auto;">
              ${state.newlyFoundMomentIds.has(m.id)?'<span class="rbh-pill new-pub">新发布</span>':''}
              ${renderStatusPillHtml(m.status)}
              ${renderChatStatePillHtml(m)}
            </div>
          </div>
          ${tags.length?`<div class="rbh-tags">${tags.map((t)=>`<span class="rbh-tag" data-ro-tag="${escHtml(t)}" title="点击按标签筛选">#${escHtml(t)}</span>`).join('')}</div>`:''}
          <div class="rbh-row" style="gap:5px;">
            ${renderMomentLikeBtnHtml(m,'data-ro-mlike')}
            ${renderMomentColBtnHtml(m,'data-ro-mcol')}
            <button type="button" class="rbh-jump-link" data-ro-msend="${escHtml(m.id)}" ${state.sayHiRunning?'disabled':''} title="选模型并确认内容后静默快发" style="margin-left:auto;">${ico('send')}<span>快发</span></button>
            <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,(c&&c.name)||m.charName,m.lastSessionId||''))}" target="_blank" rel="noopener" title="在新标签页打开对话">${ico('link')}<span>去对话</span></a>
          </div>
        </div>
      `;}).join('');}
function renderFlatMomentCardHtml(row,chkAttr='data-ro-mchk',selSet=state.selectedMomentIds){const{moment:m,char:c}=row;const checked=selSet.has(m.id);const charName=(c&&c.name)||m.charName||'未命名角色';const authorId=m.authorId||(c&&c.authorId)||'';const authorDisp=getAuthorDisplayName(authorId,m.authorName||(c&&c.authorName)||'');const shortUid=getAuthorShortUid(authorId);const dispTitle=getMomentDisplayTitle(m);const thumb=m.avatarUrl||(c&&c.avatarUrl)||m.coverUrl||(c&&c.coverUrl)||'';const tags=(m.tags||[]).slice(0,5);return`
      <div class="rbh-card">
        <div class="rbh-card-head">
          <input type="checkbox" class="rbh-chk" ${chkAttr}="${escHtml(m.id)}" ${checked?'checked':''} aria-label="选择时刻 ${escHtml(dispTitle)}">
          ${renderAvatarHtml(thumb,charName)}
          <div class="rbh-card-body">
            <div class="rbh-row between" style="flex-wrap:nowrap;gap:4px;">
              <span class="rbh-card-title rbh-line1">${escHtml(charName)}</span>
              <div class="rbh-row" style="gap:3px;flex:0 0 auto;">
                ${state.newlyFoundMomentIds.has(m.id)?'<span class="rbh-pill new-pub">新发布</span>':''}
                ${renderStatusPillHtml(m.status)}
                ${renderChatStatePillHtml(m)}
              </div>
            </div>
            <div class="rbh-card-sub rbh-line1" style="font-weight:650;color:var(--oreo-main);" title="${escHtml(dispTitle)}">${escHtml(dispTitle)}</div>
            <div class="rbh-card-meta">
              <span>${escHtml(authorDisp)}</span>
              ${shortUid?`<button type="button" class="rbh-pill uid" data-copy-uid="${escHtml(authorId||shortUid)}" title="点击复制作者UID">UID:${escHtml(shortUid)}</button>`:''}
            </div>
            ${tags.length?`<div class="rbh-tags">${tags.map((t)=>`<span class="rbh-tag" data-ro-tag="${escHtml(t)}" title="点击按标签筛选">#${escHtml(t)}</span>`).join('')}</div>`:''}
          </div>
        </div>
        <div class="rbh-card-footer">
          ${renderMomentLikeBtnHtml(m,'data-ro-mlike')}
          ${renderMomentColBtnHtml(m,'data-ro-mcol')}
          <button type="button" class="rbh-jump-link" data-ro-msend="${escHtml(m.id)}" ${state.sayHiRunning?'disabled':''} title="选模型并确认内容后快发" style="margin-left:auto;">${ico('send')}<span>快发</span></button>
          <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,charName,m.lastSessionId||''))}" target="_blank" rel="noopener" title="打开对话页">${ico('link')}<span>去对话</span></a>
        </div>
      </div>
    `;}
function renderSmallAvatarHtml(url,fallbackLabel){const ch=String(fallbackLabel||'?').trim().slice(0,1)||'?';if(url){return`<img class="rbh-au-char-av" src="${escHtml(url)}" loading="lazy" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"><div class="rbh-au-char-av-ph" style="display:none;">${escHtml(ch)}</div>`;}
return`<div class="rbh-au-char-av-ph">${escHtml(ch)}</div>`;}
function renderRoleCardBlockHtml(entry,opts={}){const{expandedCharId=state.roleExpandedCharId,chkAttr='data-ro-mchk',selSet=state.selectedMomentIds,expAttr='data-ro-exp',}=opts;const{char:c,moments}=entry;const isExpanded=expandedCharId===c.id;const isLoading=state.loadingCharIds.has(c.id);const authorDisp=getAuthorDisplayName(c.authorId,c.authorName);const shortUid=getAuthorShortUid(c.authorId);const thumb=c.avatarUrl||c.coverUrl;return`
      <div class="rbh-card" data-char-box="${escHtml(c.id)}">
        <div class="rbh-card-head">
          ${renderAvatarHtml(thumb,c.name)}
          <div class="rbh-card-body">
            <div class="rbh-row between" style="flex-wrap:nowrap;">
              <span class="rbh-card-title rbh-line1" style="cursor:pointer;" ${expAttr}="${escHtml(c.id)}" title="点击展开或收起时刻">${escHtml(c.name)}</span>
              ${renderFollowCharBtnHtml(c.id,c.isFollowed,'data-ro-follow')}
            </div>
            <div class="rbh-card-meta">
              <span>${escHtml(authorDisp)}</span>
              ${shortUid?`<button type="button" class="rbh-pill uid" data-copy-uid="${escHtml(c.authorId||shortUid)}" title="点击复制作者UID">UID:${escHtml(shortUid)}</button>`:''}
              <span class="rbh-pill ice">${moments.length} 个时刻</span>
            </div>
          </div>
        </div>
        <div class="rbh-card-footer">
          <button type="button" class="rbh-jump-link ${isExpanded?'is-solid':''}" ${expAttr}="${escHtml(c.id)}" title="${isExpanded?'收起时刻列表':'展开该角色的时刻'}">${isExpanded?ico('chevDown'):ico('chevRight')}<span>${isExpanded?'收起时刻':`展开时刻 (${moments.length})`}</span></button>
          <button type="button" class="rbh-jump-link secondary" data-ro-sync-char="${escHtml(c.id)}" ${isLoading?'disabled':''} title="重新校验该角色的公开与隐藏时刻">${ico('refresh')}<span>${isLoading?'校验中...':'刷新时刻'}</span></button>
          <a class="rbh-jump-link secondary" href="${escHtml(buildCharacterUrl(c.id,c.name))}" target="_blank" rel="noopener" title="打开角色官方主页" style="margin-left:auto;">${ico('link')}<span>角色主页</span></a>
        </div>
        ${isExpanded?`<div class="rbh-subbox">${renderMomentSubListHtml(c,moments,isLoading,chkAttr,selSet)}</div>`:''}
      </div>
    `;}
function renderAuthorNestedCharHtml(entry,opts={}){const{expandedAuthorCharId=state.roleExpandedAuthorCharId,chkAttr='data-ro-mchk',selSet=state.selectedMomentIds,expAttr='data-au-char-exp',}=opts;const{char:c,moments}=entry;const isExp=expandedAuthorCharId===c.id;const isLoading=state.loadingCharIds.has(c.id);const thumb=c.avatarUrl||c.coverUrl;return`
      <div class="rbh-au-char-card" data-au-char-box="${escHtml(c.id)}">
        <div class="rbh-au-char-head" ${expAttr}="${escHtml(c.id)}" title="点击展开或收起该角色的时刻">
          ${renderSmallAvatarHtml(thumb,c.name)}
          <div style="min-width:0;flex:1;display:flex;align-items:center;gap:5px;">
            <span style="color:#6E94C4;display:inline-flex;flex:0 0 auto;">${isExp?ico('chevDown'):ico('chevRight')}</span>
            <span style="font-size:12px;font-weight:800;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(c.name)}</span>
            <span class="rbh-pill ice">${moments.length} 时刻</span>
          </div>
          ${renderFollowCharBtnHtml(c.id,c.isFollowed,'data-ro-follow')}
        </div>
        ${isExp?`<div class="rbh-subbox">${renderMomentSubListHtml(c,moments,isLoading,chkAttr,selSet)}</div>`:''}
      </div>
    `;}
function renderRolesListOnly(){const{counts,entries,flatMoments,authorGroups}=computeRoleOverviewData();if(!state.charsMap.size&&!state.momentsMap.size&&!state.authorsMap.size){listEl.innerHTML='<div class="rbh-empty">还没有扫描 Rubii 数据。<br>点击上方<b>「扫描全部角色」</b>，一次性同步关注作者、关注角色、喜欢时刻与历史会话。</div>';return;}
if(state.roleCategory==='authors'){if(!authorGroups.length){listEl.innerHTML='<div class="rbh-empty">当前没有匹配的作者。</div>';return;}
listEl.innerHTML=authorGroups.map((g)=>{const isOpen=state.roleExpandedAuthorKey===g.key;const isLoadingAu=g.authorId&&state.loadingAuthorIds.has(g.authorId);const displayCharCnt=Math.max(g.entries.length,g.characterCount);const displayMomCnt=Math.max(g.momentCount,g.momentCountMeta);const unfollowedN=g.entries.filter((e)=>!e.char.isFollowed).length;return`
          <div class="rbh-card" data-au-box="${escHtml(g.key)}">
            <div class="rbh-card-head">
              ${renderAvatarHtml(g.avatarUrl,g.rawName,g.hasNew)}
              <div class="rbh-card-body">
                <div class="rbh-row between" style="flex-wrap:nowrap;">
                  <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                    <span class="rbh-card-title rbh-line1">${escHtml(g.authorName)}</span>
                    ${g.isPinned?'<span class="rbh-pill main-m">置顶</span>':''}
                    ${g.level?`<span class="rbh-pill ice">Lv.${g.level}</span>`:''}
                  </div>
                  ${g.subscriberCount?`<span class="rbh-pill ice">粉丝 ${g.subscriberCount}</span>`:`<span class="rbh-pill ice">${displayCharCnt} 角色</span>`}
                </div>
                <div class="rbh-card-meta">
                  <span>UID: ${escHtml(g.shortUid||'-')}</span>
                  <span>· 角色 ${displayCharCnt}</span>
                  <span>· 时刻 ${displayMomCnt}</span>
                </div>
                ${g.sign?`<div class="rbh-card-sub rbh-line1">${escHtml(g.sign)}</div>`:''}
              </div>
            </div>
            <div class="rbh-card-footer">
              <button type="button" class="rbh-jump-link ${isOpen?'is-solid':''}" data-au-toggle="${escHtml(g.key)}" ${isLoadingAu?'disabled':''} title="${isOpen?'收起作者作品':'展开该作者名下的角色与时刻'}">${ico('spark')}<span>${isLoadingAu?'读取中...':(isOpen?'收起作品':'展开作品')}</span></button>
              ${g.authorId?`<button type="button" class="rbh-pin-btn ${g.isPinned?'is-on':''}" data-au-pin="${escHtml(g.authorId)}" title="${g.isPinned?'取消置顶':'置顶该作者'}">${g.isPinned?ico('pinFill'):ico('pin')}<span>${g.isPinned?'已置顶':'置顶'}</span></button>`:''}
              ${g.shortUid?`<button type="button" class="rbh-jump-link secondary" data-copy-uid="${escHtml(g.shortUid)}" title="复制作者UID">${ico('copy')}<span>UID</span></button>`:''}
              ${g.authorId?`<button type="button" class="rbh-jump-link secondary" data-au-sync="${escHtml(g.authorId)}" ${isLoadingAu?'disabled':''} title="刷新该作者主页全部角色与时刻">${ico('refresh')}<span>刷新</span></button>`:''}
              ${g.authorId?`<button type="button" class="rbh-jump-link secondary" data-au-rem="${escHtml(g.authorId)}" title="设置作者自定义备注名">${ico('edit')}<span>备注</span></button>`:''}
              ${g.authorId?`<a class="rbh-jump-link secondary" href="${escHtml(buildAuthorUrl(g.authorId,g.rawName))}" target="_blank" rel="noopener" title="打开作者主页" style="margin-left:auto;">${ico('link')}<span>主页</span></a>`:''}
            </div>
            ${isOpen?`
              <div class="rbh-au-works-box">
                ${unfollowedN>0?`
                  <div class="rbh-row between" style="padding:0 2px;">
                    <span style="font-size:10px;color:var(--oreo-sub);">还有 ${unfollowedN} 个未关注角色</span>
                    <button type="button" class="rbh-jump-link" data-au-follow-all="${escHtml(g.key)}" title="一键关注该作者名下全部未关注角色（不自动入夹）">${ico('plus')}<span>一键关注全部角色</span></button>
                  </div>
                `:''}
                ${isLoadingAu?'<div style="text-align:center;font-size:10.5px;color:#557CAB;padding:10px;">正在读取该作者主页下的全部角色与时刻...</div>':(g.entries.length?g.entries.map((entry)=>renderAuthorNestedCharHtml(entry)).join(''):'<div style="text-align:center;font-size:10.5px;color:var(--oreo-muted);padding:10px;">暂未读取到公开角色，可点刷新重试或打开作者主页。</div>')}
              </div>
            `:''}
          </div>
        `;}).join('');listEl.querySelectorAll('[data-au-toggle]').forEach((btn)=>{btn.onclick=()=>{const key=btn.dataset.auToggle;const willOpen=state.roleExpandedAuthorKey!==key;const grp=authorGroups.find((x)=>x.key===key);if(willOpen&&grp&&grp.authorId&&state.newAuthorIds.has(grp.authorId)){state.newAuthorIds.delete(grp.authorId);}
state.roleExpandedAuthorKey=willOpen?key:'';state.roleExpandedAuthorCharId='';renderRolesListOnly();updateRolesSelectionUI();if(willOpen){if(grp&&grp.authorId&&grp.entries.length===0&&!state.loadingAuthorIds.has(grp.authorId)){const aObj=grp.authorObj||{id:grp.authorId,name:grp.rawName};void syncSingleAuthorWorks(aObj);}
alignAccordionTop(`[data-au-box="${CSS.escape(key)}"]`);}};});listEl.querySelectorAll('[data-au-pin]').forEach((b)=>{b.onclick=()=>{const aid=b.dataset.auPin;if(!aid)return;if(state.pinnedAuthorIds.has(aid)){state.pinnedAuthorIds.delete(aid);showToast('已取消置顶','ok');}
else{state.pinnedAuthorIds.add(aid);showToast('已置顶该作者','ok');}
void saveCacheNow();renderRolesListOnly();};});listEl.querySelectorAll('[data-au-sync]').forEach((b)=>{b.onclick=()=>{const aid=b.dataset.auSync;const aObj=state.authorsMap.get(aid)||{id:aid,name:'作者'};state.roleExpandedAuthorKey=`uid:${aid}`;void syncSingleAuthorWorks(aObj);};});listEl.querySelectorAll('[data-au-rem]').forEach((b)=>{b.onclick=()=>{const aid=b.dataset.auRem;const curRem=state.authorRemarkMap.get(aid)||'';const inp=W.prompt('设置作者备注名（留空恢复原名）：',curRem);if(inp===null)return;const v=inp.trim();if(v)state.authorRemarkMap.set(aid,v);else state.authorRemarkMap.delete(aid);void saveCacheNow();showToast(v?`已备注作者为「${v}」`:'已清除作者备注','ok');renderRolesListOnly();};});listEl.querySelectorAll('[data-au-follow-all]').forEach((b)=>{b.onclick=async()=>{const grp=authorGroups.find((x)=>x.key===b.dataset.auFollowAll);if(!grp)return;const targets=grp.entries.map((e)=>e.char).filter((c)=>!c.isFollowed);if(!targets.length||!W.confirm(`确认关注「${grp.authorName}」名下未关注的 ${targets.length} 个角色吗？\n（逐条间隔 1.5~2.5 秒防频繁）`))return;state.pageBusy=true;renderAll();let ok=0;let rateLimited=false;try{for(let i=0;i<targets.length;i++){const c=targets[i];setProgress(`关注作者角色 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在关注角色 (${i+1}/${targets.length})：${c.name}`);try{await apiFollowCharacter(c.id,true);c.isFollowed=true;ok++;}
catch(err){if(isRateLimitError(err)){rateLimited=true;break;}}
if(i<targets.length-1)await jitterSleep(1500,2500);}
await saveCacheNow();const msg=rateLimited?`触发官方频率限制，已自动停止（已关注 ${ok} 个），请稍后再试`:`已关注 ${ok} 个角色`;setStatus(msg,rateLimited?'warn':'ok');showToast(msg,rateLimited?'warn':'ok');}finally{state.pageBusy=false;renderAll();}};});bindRoleOverviewItemEvents();return;}
let hiddenBannerHtml='';if(state.roleCategory==='all'&&counts.hidden>0){hiddenBannerHtml=`
        <div class="rbh-hidden-del-bar">
          <span>已隐藏 <b>${counts.hidden}</b> 个隐藏时刻，请至「隐藏时刻」查看</span>
          <button type="button" class="rbh-jump-link" data-go-hidden-cat="1"><span>隐藏时刻</span>${ico('arrowRight')}</button>
        </div>
      `;}else if(state.roleCategory==='followed-unchatted'&&counts.hiddenUnchatted>0){hiddenBannerHtml=`
        <div class="rbh-hidden-del-bar">
          <span>已折叠 <b>${counts.hiddenUnchatted}</b> 个收藏未聊的隐藏时刻，请至「隐藏时刻」查看</span>
          <button type="button" class="rbh-jump-link" data-go-hidden-cat="1"><span>隐藏时刻</span>${ico('arrowRight')}</button>
        </div>
      `;}else if(state.roleCategory==='unfollowed-chatted'&&counts.hiddenUnfollowedChatted>0){hiddenBannerHtml=`
        <div class="rbh-hidden-del-bar">
          <span>已折叠 <b>${counts.hiddenUnfollowedChatted}</b> 个聊过未收藏的隐藏时刻，请至「隐藏时刻」查看</span>
          <button type="button" class="rbh-jump-link" data-go-hidden-cat="1"><span>隐藏时刻</span>${ico('arrowRight')}</button>
        </div>
      `;}
if(state.roleCategory!=='authors'&&!state.allMomentsByChar){if(!flatMoments.length){listEl.innerHTML=`${hiddenBannerHtml}<div class="rbh-empty">${state.roleCategory==='hidden'?'当前没有隐藏时刻。':'当前筛选条件下没有匹配的公开时刻。'}</div>`;bindRoleOverviewItemEvents();return;}
const shown=flatMoments.slice(0,220);listEl.innerHTML=hiddenBannerHtml+shown.map((row)=>renderFlatMomentCardHtml(row)).join('')+(flatMoments.length>220?`<div class="rbh-empty" style="padding:12px;">当前共 ${flatMoments.length} 个时刻，已展示前 220 个，可使用搜索框精准定位。</div>`:'');bindRoleOverviewItemEvents();return;}
if(!entries.length){listEl.innerHTML=`${hiddenBannerHtml}<div class="rbh-empty">${state.roleCategory==='hidden'?'当前没有隐藏时刻。':'当前分类或搜索条件下没有匹配的角色与时刻。'}</div>`;bindRoleOverviewItemEvents();return;}
const shown=entries.slice(0,160);listEl.innerHTML=hiddenBannerHtml+shown.map((entry)=>renderRoleCardBlockHtml(entry)).join('')+(entries.length>160?`<div class="rbh-empty" style="padding:12px;">当前共 ${entries.length} 个角色，已展示前 160 个，可使用上方搜索框精准筛选。</div>`:'');bindRoleOverviewItemEvents();}
function bindRoleOverviewItemEvents(){listEl.querySelectorAll('[data-go-hidden-cat]').forEach((b)=>{b.onclick=()=>{state.roleCategory='hidden';state.roleExpandedCharId='';renderAll();if(!state.allMomentsByChar&&!hasActiveBackgroundTask()){setStatus('已切换至「隐藏时刻」分区（默认按时刻展示）','info',3000);}};});listEl.querySelectorAll('[data-copy-uid]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();const ok=await copyToClipboard(b.dataset.copyUid);showToast(ok?`已复制作者 UID：${b.dataset.copyUid.slice(0,14)}`:'复制失败','ok');};});listEl.querySelectorAll('[data-ro-exp]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-ro-follow]'))return;e.stopPropagation();const cid=el.dataset.roExp;const willOpen=state.roleExpandedCharId!==cid;state.roleExpandedCharId=willOpen?cid:'';renderRolesListOnly();updateRolesSelectionUI();if(willOpen){const cObj=state.charsMap.get(cid);if(cObj&&!cObj.momentsSyncedAt)void syncSingleCharacterMoments(cObj,false);alignAccordionTop(`[data-char-box="${CSS.escape(cid)}"]`);}};});listEl.querySelectorAll('[data-au-char-exp]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-ro-follow]'))return;e.stopPropagation();const cid=el.dataset.auCharExp;const willOpen=state.roleExpandedAuthorCharId!==cid;state.roleExpandedAuthorCharId=willOpen?cid:'';renderRolesListOnly();updateRolesSelectionUI();if(willOpen){const cObj=state.charsMap.get(cid);if(cObj&&!cObj.momentsSyncedAt)void syncSingleCharacterMoments(cObj,false);alignAccordionTop(`[data-au-char-box="${CSS.escape(cid)}"]`);}};});listEl.querySelectorAll('[data-ro-sync-char]').forEach((b)=>{b.onclick=()=>{const cObj=state.charsMap.get(b.dataset.roSyncChar);if(cObj){state.roleExpandedCharId=cObj.id;void syncSingleCharacterMoments(cObj,false);}};});listEl.querySelectorAll('[data-ro-follow]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const cObj=state.charsMap.get(b.dataset.roFollow);void toggleFollowCharSingle(b.dataset.roFollow,cObj?cObj.name:'');};});listEl.querySelectorAll('[data-ro-tag]').forEach((t)=>{t.onclick=()=>{state.roleSearch=`#${t.dataset.roTag}`;renderAll();};});listEl.querySelectorAll('[data-ro-mchk]').forEach((chk)=>{chk.onchange=()=>{if(chk.checked)state.selectedMomentIds.add(chk.dataset.roMchk);else state.selectedMomentIds.delete(chk.dataset.roMchk);updateRolesSelectionUI();};});listEl.querySelectorAll('[data-ro-mlike]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMlike);if(m)void toggleLikeSingle(m);};});listEl.querySelectorAll('[data-ro-mcol]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMcol);if(m)openQuickAddToCollectionModal(m.id,'moment',`${m.charName} · ${m.title}`);};});listEl.querySelectorAll('[data-ro-msend]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMsend);if(m)openQuickSendModal(m);};});}
function computeSayHiData(){const allChars=[...state.charsMap.values()];const allEntries=allChars.map((c)=>({char:c,moments:getMomentsForCharacter(c.id).filter((m)=>m.status!=='deleted'),}));const unchattedMoments=[];const seenM=new Set();for(const m of state.momentsMap.values()){if(m.status==='deleted'||m.hasChat)continue;const c=m.characterId?state.charsMap.get(m.characterId):null;if((c&&c.isFollowed)||m.isLiked){if(!seenM.has(m.id)){seenM.add(m.id);unchattedMoments.push({moment:m,char:c});}}}
unchattedMoments.sort((a,b)=>{const na=(a.char&&a.char.name)||a.moment.charName||'';const nb=(b.char&&b.char.name)||b.moment.charName||'';return na.localeCompare(nb,'zh-CN')||(a.moment.orderIndex??999)-(b.moment.orderIndex??999);});const filteredUnchatted=state.sayHiSearch.trim()?unchattedMoments.filter((r)=>momentMatchesQuery(r.moment,r.char,state.sayHiSearch)):unchattedMoments;const ucCharMap=new Map();for(const r of filteredUnchatted){const cid=r.moment.characterId||`m:${r.moment.id}`;if(!ucCharMap.has(cid)){ucCharMap.set(cid,{char:r.char||{id:cid,name:r.moment.charName||'未命名角色',authorId:r.moment.authorId||'',authorName:r.moment.authorName||'',avatarUrl:r.moment.avatarUrl||'',coverUrl:r.moment.coverUrl||'',isFollowed:false,},moments:[],});}
ucCharMap.get(cid).moments.push(r.moment);}
const ucCharEntries=[...ucCharMap.values()].sort((a,b)=>(a.char.name||'').localeCompare(b.char.name||'','zh-CN'));const ucAuthorGroups=buildAuthorGroupsList(ucCharEntries,'');const allAuthorGroups=buildAuthorGroupsList(allEntries,state.sayHiSearch);return{totalAuthors:buildAuthorGroupsList(allEntries,'').length,totalUnchatted:unchattedMoments.length,allAuthorGroups,filteredUnchatted,ucCharEntries,ucAuthorGroups,};}
function getSayHiSelectAllScope(data){if(state.sayHiTab==='authors'){if(state.sayHiExpandedAuthorKey){const g=data.allAuthorGroups.find((x)=>x.key===state.sayHiExpandedAuthorKey);if(g){if(state.sayHiExpandedAuthorCharId){const ce=g.entries.find((e)=>e.char.id===state.sayHiExpandedAuthorCharId);if(ce)return ce.moments.filter((m)=>m.status!=='deleted');}
return g.entries.flatMap((e)=>e.moments).filter((m)=>m.status!=='deleted');}}
return data.allAuthorGroups.flatMap((g)=>g.entries.flatMap((e)=>e.moments)).filter((m)=>m.status!=='deleted');}
if(state.sayHiUnchattedView==='flat'){return data.filteredUnchatted.map((r)=>r.moment);}
if(state.sayHiUnchattedView==='char'){if(state.sayHiExpandedCharId){const ce=data.ucCharEntries.find((e)=>e.char.id===state.sayHiExpandedCharId);if(ce)return ce.moments;}
return data.ucCharEntries.flatMap((e)=>e.moments);}
if(state.sayHiExpandedAuthorKey){const g=data.ucAuthorGroups.find((x)=>x.key===state.sayHiExpandedAuthorKey);if(g){if(state.sayHiExpandedAuthorCharId){const ce=g.entries.find((e)=>e.char.id===state.sayHiExpandedAuthorCharId);if(ce)return ce.moments;}
return g.entries.flatMap((e)=>e.moments);}}
return data.ucAuthorGroups.flatMap((g)=>g.entries.flatMap((e)=>e.moments));}
function updateSayHiSelectionUI(){if(!controlsEl||state.view!=='sayhi')return;const data=computeSayHiData();const scope=getSayHiSelectAllScope(data);const scopeSel=scope.filter((m)=>state.sayHiSelectedIds.has(m.id)).length;const totalSel=[...state.sayHiSelectedIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted';}).length;const selBtn=controlsEl.querySelector('#sh-sel-all');const goBtn=controlsEl.querySelector('#sh-send-go');if(selBtn){const allSel=scope.length>0&&scopeSel===scope.length;selBtn.innerHTML=`${ico('checkSq')}<span>${allSel?'取消全选':`全选 (${scope.length})`}</span>`;}
if(goBtn){goBtn.disabled=!totalSel;goBtn.innerHTML=`${ico('send')}<span>一键静默打招呼 (${totalSel})</span>`;}}
function renderSayHiView(){listEl.classList.remove('is-home');const data=computeSayHiData();const scope=getSayHiSelectAllScope(data);const scopeSel=scope.filter((m)=>state.sayHiSelectedIds.has(m.id)).length;const totalSel=[...state.sayHiSelectedIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted';}).length;const bySeries=new Map();state.models.forEach((m)=>{if(!bySeries.has(m.series))bySeries.set(m.series,[]);bySeries.get(m.series).push(m);});const modelOpts=[...bySeries.entries()].map(([sName,list])=>`<optgroup label="${escHtml(sName)}">${list.map((m)=>`<option value="${escHtml(m.model)}" ${state.selectedModel===m.model?'selected':''}>${escHtml(m.name)} (${escHtml(m.model)})${m.fixPrice?` · ${m.fixPrice} Ruby`:''}</option>`).join('')}</optgroup>`).join('');controlsEl.innerHTML=`
      <div class="rbh-sayhi-box">
        <div class="rbh-row nowrap">
          <select class="rbh-select" id="sh-model-sel" title="选择打招呼使用的模型">${modelOpts}</select>
          <button type="button" class="rbh-btn sm" id="sh-ref-models" ${state.modelsLoading?'disabled':''} title="刷新最新模型列表">${ico('refresh')}</button>
        </div>
        <div class="rbh-sayhi-action-row">
          <input type="text" class="rbh-input rbh-sayhi-msg-inp" id="sh-msg-inp" placeholder="打招呼内容(默认hi)" value="${escHtml(state.sayHiMessage)}">
          <span class="rbh-sayhi-delay-lbl">间隔(秒)</span>
          <input type="number" class="rbh-sayhi-delay-inp" id="sh-dmin" min="1.2" max="30" step="0.1" value="${escHtml(state.sayHiDelayMin)}" title="每条回复结束后最短等待秒数（最低1.2秒）">
          <span class="rbh-sayhi-delay-lbl">~</span>
          <input type="number" class="rbh-sayhi-delay-inp" id="sh-dmax" min="1.2" max="60" step="0.1" value="${escHtml(state.sayHiDelayMax)}" title="每条回复结束后最长等待秒数">
        </div>
        <div class="rbh-sayhi-action-row">
          ${state.authorAutoSyncRunning?`
            <button type="button" class="rbh-btn danger flex1 sm" id="sh-stop-au-sync" title="停止后台拉取作者最新页">停止更新作者</button>
          `:`
            <button type="button" class="rbh-btn sky flex1 sm" id="sh-sync-au-all" ${state.scanning||state.sayHiRunning?'disabled':''} title="按置顶优先顺序拉取全部作者最新主页，发现新发布时刻">${ico('refresh')}<span>更新作者最新页</span></button>
          `}
          <button type="button" class="rbh-btn sm" id="sh-sel-all" title="平铺态全选可见；折叠态仅全选当前打开栏">${ico('checkSq')}<span>${scope.length>0&&scopeSel===scope.length?'取消全选':`全选 (${scope.length})`}</span></button>
        </div>
        ${state.sayHiRunning?`
          <button type="button" class="rbh-btn danger rbh-sayhi-send-full" id="sh-send-stop" title="停止批量发送">停止发送</button>
        `:`
          <button type="button" class="rbh-btn primary rbh-sayhi-send-full" id="sh-send-go" ${!totalSel?'disabled':''} title="逐条等待完整回复结束后再随机间隔发送下一条">${ico('send')}<span>一键静默打招呼 (${totalSel})</span></button>
        `}
      </div>

      <div class="rbh-cat-grid-4">
        <button type="button" class="rbh-cat-chip ${state.sayHiTab==='authors'?'active':''}" data-shtab="authors" title="按作者查看并支持置顶常追作者">
          <span class="rbh-cat-num">${data.totalAuthors}</span>
          <span class="rbh-cat-lbl">按作者查看</span>
        </button>
        <button type="button" class="rbh-cat-chip ${state.sayHiTab==='unchatted'?'active':''}" data-shtab="unchatted" title="查看全部收藏未聊的时刻">
          <span class="rbh-cat-num">${data.totalUnchatted}</span>
          <span class="rbh-cat-lbl">全部收藏未聊</span>
        </button>
      </div>

      ${state.sayHiTab==='unchatted'?`
        <div class="rbh-pill-bar-3">
          <button type="button" class="rbh-pill-toggle ${state.sayHiUnchattedView==='flat'?'active':''}" data-shview="flat" title="平铺展示全部收藏未聊时刻">全部时刻</button>
          <button type="button" class="rbh-pill-toggle ${state.sayHiUnchattedView==='char'?'active':''}" data-shview="char" title="按角色折叠查看未聊时刻">${ico('users')}<span>按角色查看</span></button>
          <button type="button" class="rbh-pill-toggle ${state.sayHiUnchattedView==='author'?'active':''}" data-shview="author" title="按作者折叠查看未聊时刻">${ico('user')}<span>按作者查看</span></button>
        </div>
      `:''}

      <input type="text" class="rbh-input" id="sh-search" placeholder="搜作者名/UID/角色名/时刻名/标签..." value="${escHtml(state.sayHiSearch)}">
    `;controlsEl.querySelector('#sh-model-sel').onchange=(e)=>{state.selectedModel=e.target.value;scheduleSaveCache();};controlsEl.querySelector('#sh-ref-models').onclick=()=>void loadModelsList(true);controlsEl.querySelector('#sh-sync-au-all')?.addEventListener('click',()=>void syncAuthorsLatestBatch('manual'));controlsEl.querySelector('#sh-stop-au-sync')?.addEventListener('click',()=>{state.authorAutoSyncStop=true;setStatus('正在停止更新作者...','warn');});controlsEl.querySelector('#sh-msg-inp').oninput=(e)=>{state.sayHiMessage=e.target.value;scheduleSaveCache();};controlsEl.querySelector('#sh-dmin').onchange=(e)=>{const v=Math.max(1.2,Math.min(30,parseFloat(e.target.value)||1.5));state.sayHiDelayMin=Number(v.toFixed(1));if(state.sayHiDelayMax<state.sayHiDelayMin){state.sayHiDelayMax=state.sayHiDelayMin;const maxEl=controlsEl.querySelector('#sh-dmax');if(maxEl)maxEl.value=String(state.sayHiDelayMax);}
e.target.value=String(state.sayHiDelayMin);scheduleSaveCache();};controlsEl.querySelector('#sh-dmax').onchange=(e)=>{const v=Math.max(state.sayHiDelayMin,Math.min(60,parseFloat(e.target.value)||2.5));state.sayHiDelayMax=Number(v.toFixed(1));e.target.value=String(state.sayHiDelayMax);scheduleSaveCache();};controlsEl.querySelector('#sh-sel-all').onclick=()=>{const freshScope=getSayHiSelectAllScope(computeSayHiData());const curAll=freshScope.length>0&&freshScope.every((m)=>state.sayHiSelectedIds.has(m.id));if(curAll)freshScope.forEach((m)=>state.sayHiSelectedIds.delete(m.id));else freshScope.forEach((m)=>state.sayHiSelectedIds.add(m.id));listEl.querySelectorAll('[data-sh-mchk]').forEach((chk)=>{chk.checked=state.sayHiSelectedIds.has(chk.dataset.shMchk);});updateSayHiSelectionUI();};controlsEl.querySelector('#sh-send-go')?.addEventListener('click',()=>{const targets=[...state.sayHiSelectedIds].map((id)=>state.momentsMap.get(id)).filter((m)=>m&&m.status!=='deleted');void sendSayHiToMoments(targets);});controlsEl.querySelector('#sh-send-stop')?.addEventListener('click',()=>{state.sayHiStop=true;});controlsEl.querySelectorAll('[data-shtab]').forEach((b)=>{b.onclick=()=>{state.sayHiTab=b.dataset.shtab;state.sayHiExpandedAuthorKey='';state.sayHiExpandedAuthorCharId='';state.sayHiExpandedCharId='';renderAll();};});controlsEl.querySelectorAll('[data-shview]').forEach((b)=>{b.onclick=()=>{state.sayHiUnchattedView=b.dataset.shview;state.sayHiExpandedAuthorKey='';state.sayHiExpandedAuthorCharId='';state.sayHiExpandedCharId='';renderAll();};});controlsEl.querySelector('#sh-search').oninput=(e)=>{state.sayHiSearch=e.target.value;renderSayHiListOnly();updateSayHiSelectionUI();};renderSayHiListOnly();}
function renderSayHiAuthorGroupsHtml(authorGroups){if(!authorGroups.length)return'<div class="rbh-empty">当前没有匹配的作者。</div>';return authorGroups.map((g)=>{const isOpen=state.sayHiExpandedAuthorKey===g.key;const isLoadingAu=g.authorId&&state.loadingAuthorIds.has(g.authorId);const displayCharCnt=Math.max(g.entries.length,g.characterCount);const displayMomCnt=Math.max(g.momentCount,g.momentCountMeta);return`
        <div class="rbh-card" data-sh-aubox="${escHtml(g.key)}">
          <div class="rbh-card-head">
            ${renderAvatarHtml(g.avatarUrl,g.rawName,g.hasNew)}
            <div class="rbh-card-body">
              <div class="rbh-row between" style="flex-wrap:nowrap;">
                <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                  <span class="rbh-card-title rbh-line1">${escHtml(g.authorName)}</span>
                  ${g.isPinned?'<span class="rbh-pill main-m">置顶</span>':''}
                </div>
                <span class="rbh-pill ice">${g.entries.length} 角色 · ${g.momentCount} 时刻</span>
              </div>
              <div class="rbh-card-meta">
                <span>UID: ${escHtml(g.shortUid||'-')}</span>
                <span>· 总计 ${displayCharCnt} 角色 / ${displayMomCnt} 时刻</span>
              </div>
            </div>
          </div>
          <div class="rbh-card-footer">
            <button type="button" class="rbh-jump-link ${isOpen?'is-solid':''}" data-sh-autoggle="${escHtml(g.key)}" ${isLoadingAu?'disabled':''} title="${isOpen?'收起作品':'展开该作者的角色与时刻'}">${ico('spark')}<span>${isLoadingAu?'读取中...':(isOpen?'收起作品':'展开作品')}</span></button>
            ${g.authorId?`<button type="button" class="rbh-pin-btn ${g.isPinned?'is-on':''}" data-sh-aupin="${escHtml(g.authorId)}" title="${g.isPinned?'取消置顶':'置顶该作者'}">${g.isPinned?ico('pinFill'):ico('pin')}<span>${g.isPinned?'已置顶':'置顶'}</span></button>`:''}
            ${g.authorId?`<button type="button" class="rbh-jump-link secondary" data-sh-ausync="${escHtml(g.authorId)}" ${isLoadingAu?'disabled':''} title="刷新该作者主页全部角色与时刻">${ico('refresh')}<span>刷新</span></button>`:''}
          </div>
          ${isOpen?`
            <div class="rbh-au-works-box">
              ${isLoadingAu?'<div style="text-align:center;font-size:10.5px;color:#557CAB;padding:10px;">正在读取该作者主页作品...</div>':(g.entries.length?g.entries.map((entry)=>renderAuthorNestedCharHtml(entry,{expandedAuthorCharId:state.sayHiExpandedAuthorCharId,chkAttr:'data-sh-mchk',selSet:state.sayHiSelectedIds,expAttr:'data-sh-auchar-exp',})).join(''):'<div style="text-align:center;font-size:10.5px;color:var(--oreo-muted);padding:10px;">暂未读取到角色，可点刷新同步。</div>')}
            </div>
          `:''}
        </div>
      `;}).join('');}
function renderSayHiListOnly(){if(!state.charsMap.size&&!state.momentsMap.size&&!state.authorsMap.size){listEl.innerHTML='<div class="rbh-empty">还没有扫描 Rubii 角色数据。<br>请先前往<b>「角色总览」</b>点一次「扫描全部角色」，回来即可选择模型批量 SayHi。</div>';return;}
const data=computeSayHiData();if(state.sayHiTab==='authors'){listEl.innerHTML=renderSayHiAuthorGroupsHtml(data.allAuthorGroups);}else if(state.sayHiUnchattedView==='flat'){if(!data.filteredUnchatted.length){listEl.innerHTML='<div class="rbh-empty">当前没有匹配的收藏未聊时刻。</div>';return;}
const shown=data.filteredUnchatted.slice(0,220);listEl.innerHTML=shown.map((row)=>renderFlatMomentCardHtml(row,'data-sh-mchk',state.sayHiSelectedIds)).join('')+(data.filteredUnchatted.length>220?`<div class="rbh-empty" style="padding:12px;">共 ${data.filteredUnchatted.length} 个未聊时刻，已展示前 220 个，请用搜索框定位。</div>`:'');}else if(state.sayHiUnchattedView==='char'){if(!data.ucCharEntries.length){listEl.innerHTML='<div class="rbh-empty">当前没有匹配的收藏未聊角色。</div>';return;}
listEl.innerHTML=data.ucCharEntries.slice(0,160).map((entry)=>renderRoleCardBlockHtml(entry,{expandedCharId:state.sayHiExpandedCharId,chkAttr:'data-sh-mchk',selSet:state.sayHiSelectedIds,expAttr:'data-sh-cexp',})).join('');}else{listEl.innerHTML=renderSayHiAuthorGroupsHtml(data.ucAuthorGroups);}
listEl.querySelectorAll('[data-sh-autoggle]').forEach((btn)=>{btn.onclick=()=>{const key=btn.dataset.shAutoggle;const willOpen=state.sayHiExpandedAuthorKey!==key;const pool=state.sayHiTab==='authors'?data.allAuthorGroups:data.ucAuthorGroups;const grp=pool.find((x)=>x.key===key);if(willOpen&&grp&&grp.authorId&&state.newAuthorIds.has(grp.authorId)){state.newAuthorIds.delete(grp.authorId);}
state.sayHiExpandedAuthorKey=willOpen?key:'';state.sayHiExpandedAuthorCharId='';renderSayHiListOnly();updateSayHiSelectionUI();if(willOpen){if(grp&&grp.authorId&&grp.entries.length===0&&!state.loadingAuthorIds.has(grp.authorId)){void syncSingleAuthorWorks(grp.authorObj||{id:grp.authorId,name:grp.rawName});}
alignAccordionTop(`[data-sh-aubox="${CSS.escape(key)}"]`);}};});listEl.querySelectorAll('[data-sh-aupin]').forEach((b)=>{b.onclick=()=>{const aid=b.dataset.shAupin;if(state.pinnedAuthorIds.has(aid)){state.pinnedAuthorIds.delete(aid);showToast('已取消置顶','ok');}
else{state.pinnedAuthorIds.add(aid);showToast('已置顶该作者','ok');}
void saveCacheNow();renderSayHiListOnly();};});listEl.querySelectorAll('[data-sh-ausync]').forEach((b)=>{b.onclick=()=>{const aid=b.dataset.shAusync;state.sayHiExpandedAuthorKey=`uid:${aid}`;void syncSingleAuthorWorks(state.authorsMap.get(aid)||{id:aid,name:'作者'});};});listEl.querySelectorAll('[data-sh-auchar-exp]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-ro-follow]'))return;e.stopPropagation();const cid=el.dataset.shAucharExp;const willOpen=state.sayHiExpandedAuthorCharId!==cid;state.sayHiExpandedAuthorCharId=willOpen?cid:'';renderSayHiListOnly();updateSayHiSelectionUI();if(willOpen){const cObj=state.charsMap.get(cid);if(cObj&&!cObj.momentsSyncedAt)void syncSingleCharacterMoments(cObj,false);alignAccordionTop(`[data-au-char-box="${CSS.escape(cid)}"]`);}};});listEl.querySelectorAll('[data-sh-cexp]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-ro-follow]'))return;e.stopPropagation();const cid=el.dataset.shCexp;const willOpen=state.sayHiExpandedCharId!==cid;state.sayHiExpandedCharId=willOpen?cid:'';renderSayHiListOnly();updateSayHiSelectionUI();if(willOpen)alignAccordionTop(`[data-char-box="${CSS.escape(cid)}"]`);};});listEl.querySelectorAll('[data-sh-mchk]').forEach((chk)=>{chk.onchange=()=>{if(chk.checked)state.sayHiSelectedIds.add(chk.dataset.shMchk);else state.sayHiSelectedIds.delete(chk.dataset.shMchk);updateSayHiSelectionUI();};});listEl.querySelectorAll('[data-copy-uid]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();showToast(await copyToClipboard(b.dataset.copyUid)?`已复制 UID`:'复制失败','ok');};});listEl.querySelectorAll('[data-ro-follow]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const cObj=state.charsMap.get(b.dataset.roFollow);void toggleFollowCharSingle(b.dataset.roFollow,cObj?cObj.name:'');};});listEl.querySelectorAll('[data-ro-mlike]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMlike);if(m)void toggleLikeSingle(m);};});listEl.querySelectorAll('[data-ro-mcol]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMcol);if(m)openQuickAddToCollectionModal(m.id,'moment',`${m.charName} · ${m.title}`);};});listEl.querySelectorAll('[data-ro-msend]').forEach((b)=>{b.onclick=()=>{const m=state.momentsMap.get(b.dataset.roMsend);if(m)openQuickSendModal(m);};});listEl.querySelectorAll('[data-ro-tag]').forEach((t)=>{t.onclick=()=>{state.sayHiSearch=`#${t.dataset.roTag}`;renderAll();};});}
function buildPageGroupedStructures(visible){const charMap=new Map();for(const m of visible){const ck=m.characterId||`cname:${m.charName||m.id}`;if(!charMap.has(ck)){const knownC=m.characterId?state.charsMap.get(m.characterId):null;charMap.set(ck,{char:{id:ck,realCharId:m.characterId||'',name:m.charName||(knownC&&knownC.name)||'未命名角色',authorId:m.authorId||(knownC&&knownC.authorId)||'',authorUid:m.authorUid||'',authorName:m.authorName||(knownC&&knownC.authorName)||'',avatarUrl:m.avatarUrl||(knownC&&knownC.avatarUrl)||m.coverUrl||'',isFollowed:Boolean(m.isCharFollowed||(knownC&&knownC.isFollowed)),},moments:[],tags:[],});}
const entry=charMap.get(ck);entry.moments.push(m);if(m.authorId&&!entry.char.authorId)entry.char.authorId=m.authorId;if(m.authorUid&&!entry.char.authorUid)entry.char.authorUid=m.authorUid;if(m.authorName&&!entry.char.authorName)entry.char.authorName=m.authorName;}
const charEntries=[...charMap.values()].map((ce)=>{ce.tags=[...new Set(ce.moments.flatMap((m)=>m.tags||[]))].slice(0,6);return ce;});const auMap=new Map();for(const ce of charEntries){const aid=ce.char.authorId||'';const aUid=ce.char.authorUid||'';const rawName=ce.char.authorName||(aid?(state.sharedAuthorCache.get(aid)||''):'')||'未知作者';const aKey=aid?`uid:${aid}`:(aUid?`suid:${aUid}`:`name:${rawName}`);if(!auMap.has(aKey)){const aObj=aid?state.authorsMap.get(aid):null;auMap.set(aKey,{key:aKey,authorId:aid,rawName:(aObj&&aObj.name)||rawName,authorName:getAuthorDisplayName(aid,rawName),shortUid:getAuthorShortUid(aid,aUid),avatarUrl:(aObj&&aObj.avatarUrl)||ce.char.avatarUrl||'',entries:[],momentCount:0,});}
const g=auMap.get(aKey);if(!g.shortUid&&(aid||aUid))g.shortUid=getAuthorShortUid(aid,aUid);g.entries.push(ce);g.momentCount+=ce.moments.length;}
const authorGroups=[...auMap.values()].sort((a,b)=>b.momentCount-a.momentCount);return{charEntries,authorGroups};}
function getPageSelectAllScope(visible,grouped){if(state.pageViewMode!=='author')return visible;if(state.pageExpandedAuthorKey){const g=grouped.authorGroups.find((x)=>x.key===state.pageExpandedAuthorKey);if(g){if(state.pageExpandedAuthorCharId){const ce=g.entries.find((e)=>e.char.id===state.pageExpandedAuthorCharId);if(ce)return ce.moments;}
return g.entries.flatMap((e)=>e.moments);}}
return visible;}
function updatePageSelectionUI(){if(!controlsEl||state.view!=='page')return;const visible=getVisiblePageMoments();const grouped=buildPageGroupedStructures(visible);const scope=getPageSelectAllScope(visible,grouped);const scopeSel=scope.filter((m)=>state.selectedPageIds.has(m.id)).length;const totalSel=visible.filter((m)=>state.selectedPageIds.has(m.id)).length;const selBtn=controlsEl.querySelector('#pg-sel-all');const likeBtn=controlsEl.querySelector('#pg-act-like');const folBtn=controlsEl.querySelector('#pg-act-follow');const colBtn=controlsEl.querySelector('#pg-act-col');if(selBtn){const allSel=scope.length>0&&scopeSel===scope.length;selBtn.classList.toggle('active',allSel);selBtn.innerHTML=`${ico('checkSq')}<span>${allSel?'取消全选':`全选 (${scope.length})`}</span>`;}
if(likeBtn){likeBtn.disabled=state.pageBusy||!totalSel;likeBtn.innerHTML=`${ico('heart')}<span>批量收藏 (${totalSel})</span>`;}
if(folBtn){folBtn.disabled=state.pageBusy||!totalSel;}
if(colBtn){colBtn.disabled=state.pageBusy||state.colBusy||!totalSel;colBtn.innerHTML=`${ico('star')}<span>批量入夹 (${totalSel})</span>`;}}
function renderPageView(){listEl.classList.remove('is-home');const visible=getVisiblePageMoments();const grouped=buildPageGroupedStructures(visible);const scope=getPageSelectAllScope(visible,grouped);const scopeSel=scope.filter((m)=>state.selectedPageIds.has(m.id)).length;const allSel=scope.length>0&&scopeSel===scope.length;const totalSel=visible.filter((m)=>state.selectedPageIds.has(m.id)).length;const authorCtx=detectCurrentAuthorProfileFromUrl();controlsEl.innerHTML=`
      <div class="rbh-tip-text">
        ${authorCtx?`检测到作者「<b>${escHtml(authorCtx.name)}</b>」主页，点击扫描直连拉取其全部公开作品。`:'同页下滑刷出的批次会自动累加；点「清空」后仅加载下一批开始的新内容。'}
      </div>
      <div class="rbh-btn-row">
        <button type="button" class="rbh-btn primary flex1" id="pg-scan" ${state.pageBusy?'disabled':''} title="扫描并累加当前页面卡片">${ico('radar')}<span>${authorCtx?'扫描该作者全部作品':'扫描当前页'}</span></button>
        <button type="button" class="rbh-btn flex1" id="pg-verify" ${state.pageBusy||!state.pageMoments.length?'disabled':''} title="与账号同步最新收藏与关注状态">${ico('scan')}<span>核对收藏状态</span></button>
      </div>
      <div class="rbh-pill-bar-3">
        <button type="button" class="rbh-pill-toggle ${state.pageOnlyUnliked?'active':''}" id="pg-only-unliked" title="只显示尚未点爱心收藏的时刻">${ico('eye')}<span>只看未收藏</span></button>
        <button type="button" class="rbh-pill-toggle ${state.pageViewMode==='author'?'active':''}" id="pg-mode-author" title="按作者→角色→时刻查看（再点恢复平铺）">${ico('user')}<span>按作者查看</span></button>
        <button type="button" class="rbh-pill-toggle ${allSel?'active':''}" id="pg-sel-all" title="平铺全选本页；按作者折叠态仅全选当前打开栏">${ico('checkSq')}<span>${allSel?'取消全选':`全选 (${scope.length})`}</span></button>
      </div>
      <div class="rbh-btn-row">
        <button type="button" class="rbh-btn primary flex1 sm" id="pg-act-like" ${state.pageBusy||!totalSel?'disabled':''} title="批量收藏已勾选的时刻（官方爱心）">${ico('heart')}<span>批量收藏 (${totalSel})</span></button>
        <button type="button" class="rbh-btn sky sm" id="pg-act-follow" ${state.pageBusy||!totalSel?'disabled':''} title="批量关注已勾选时刻对应的角色（不自动入夹）">${ico('plus')}<span>关注角色</span></button>
        <button type="button" class="rbh-btn sm" id="pg-act-col" ${state.pageBusy||state.colBusy||!totalSel?'disabled':''} title="弹窗选择或新建收藏夹并批量归入（官方星星）">${ico('star')}<span>批量入夹 (${totalSel})</span></button>
      </div>
      <div class="rbh-row nowrap">
        <input type="text" class="rbh-input" id="pg-search" placeholder="搜角色名、时刻、作者、UID 或标签..." value="${escHtml(state.pageSearch)}">
        <button type="button" class="rbh-btn sm" id="pg-clear" title="清空当前列表，之后只加载下一批新内容">清空</button>
      </div>
    `;controlsEl.querySelector('#pg-scan').onclick=()=>void scanCurrentPageMoments();controlsEl.querySelector('#pg-verify').onclick=()=>void verifyCurrentPageStates();controlsEl.querySelector('#pg-only-unliked').onclick=()=>{state.pageOnlyUnliked=!state.pageOnlyUnliked;renderAll();};controlsEl.querySelector('#pg-mode-author').onclick=()=>{state.pageViewMode=state.pageViewMode==='author'?'flat':'author';state.pageExpandedAuthorKey='';state.pageExpandedAuthorCharId='';renderAll();};controlsEl.querySelector('#pg-sel-all').onclick=()=>{const freshVis=getVisiblePageMoments();const freshGrp=buildPageGroupedStructures(freshVis);const freshScope=getPageSelectAllScope(freshVis,freshGrp);const curAll=freshScope.length>0&&freshScope.every((m)=>state.selectedPageIds.has(m.id));if(curAll)freshScope.forEach((m)=>state.selectedPageIds.delete(m.id));else freshScope.forEach((m)=>state.selectedPageIds.add(m.id));listEl.querySelectorAll('[data-pg-chk]').forEach((chk)=>{chk.checked=state.selectedPageIds.has(chk.dataset.pgChk);});updatePageSelectionUI();};controlsEl.querySelector('#pg-search').oninput=(e)=>{state.pageSearch=e.target.value;renderPageListOnly();updatePageSelectionUI();};controlsEl.querySelector('#pg-clear').onclick=()=>clearCurrentPageBatch();controlsEl.querySelector('#pg-act-like').onclick=()=>void batchPageAction('like');controlsEl.querySelector('#pg-act-follow').onclick=()=>void batchPageAction('followChar');controlsEl.querySelector('#pg-act-col').onclick=()=>{const targets=getVisiblePageMoments().filter((m)=>state.selectedPageIds.has(m.id));openQuickAddToCollectionModal(targets,'moment','');};renderPageListOnly();}
function renderPageMomentCardHtml(m,chkAttr='data-pg-chk',checked=false){const thumb=m.avatarUrl||m.coverUrl;const authorDisp=getAuthorDisplayName(m.authorId,m.authorName);const shortUid=getAuthorShortUid(m.authorId,m.authorUid);const tagsHtml=(m.tags||[]).slice(0,6).map((t)=>`<span class="rbh-tag" data-pg-tag="${escHtml(t)}" title="点击按标签筛选">#${escHtml(t)}</span>`).join('');return`
      <div class="rbh-card">
        <div class="rbh-card-head">
          <input type="checkbox" class="rbh-chk" ${chkAttr}="${escHtml(m.id)}" ${checked?'checked':''} aria-label="选择时刻 ${escHtml(m.title)}">
          ${renderAvatarHtml(thumb,m.charName)}
          <div class="rbh-card-body">
            <div class="rbh-row between" style="flex-wrap:nowrap;gap:4px;">
              <span class="rbh-card-title rbh-line1">${escHtml(m.charName)}</span>
            </div>
            <div class="rbh-card-sub rbh-line1" title="${escHtml(m.title)}">${escHtml(m.title)}</div>
            <div class="rbh-card-meta">
              ${authorDisp&&authorDisp!=='未知作者'?`<span>${escHtml(authorDisp)}</span>`:''}
              ${shortUid?`<button type="button" class="rbh-pill uid" data-pg-uid="${escHtml(m.authorId||shortUid)}" title="点击复制作者UID">UID:${escHtml(shortUid)}</button>`:''}
              ${m.chatCount?`<span>· 对话 ${m.chatCount}</span>`:''}
            </div>
            ${tagsHtml?`<div class="rbh-tags">${tagsHtml}</div>`:''}
          </div>
        </div>
        <div class="rbh-card-footer">
          ${renderMomentLikeBtnHtml(m,'data-pm-like')}
          ${renderMomentColBtnHtml(m,'data-pm-col')}
          <button type="button" class="rbh-jump-link" data-pm-send="${escHtml(m.id)}" title="选模型并确认内容后快发" style="margin-left:auto;">${ico('send')}<span>快发</span></button>
          <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,m.charName))}" target="_blank" rel="noopener" title="在新标签页打开对话">${ico('link')}<span>去对话</span></a>
        </div>
      </div>
    `;}
function renderPageSubMomentHtml(m){const checked=state.selectedPageIds.has(m.id);const tagsHtml=(m.tags||[]).slice(0,5).map((t)=>`<span class="rbh-tag" data-pg-tag="${escHtml(t)}" title="点击按标签筛选">#${escHtml(t)}</span>`).join('');return`
      <div class="rbh-subitem">
        <div class="rbh-row between" style="gap:5px;flex-wrap:nowrap;">
          <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
            <input type="checkbox" class="rbh-chk" data-pg-chk="${escHtml(m.id)}" ${checked?'checked':''} aria-label="选择时刻 ${escHtml(m.title)}">
            <span class="rbh-line1" style="font-weight:750;color:var(--oreo-title);" title="${escHtml(m.title)}">${escHtml(m.title)}</span>
          </div>
        </div>
        ${tagsHtml?`<div class="rbh-tags">${tagsHtml}</div>`:''}
        <div class="rbh-row" style="gap:5px;">
          ${renderMomentLikeBtnHtml(m,'data-pm-like')}
          ${renderMomentColBtnHtml(m,'data-pm-col')}
          <button type="button" class="rbh-jump-link" data-pm-send="${escHtml(m.id)}" title="选模型并确认内容后快发" style="margin-left:auto;">${ico('send')}<span>快发</span></button>
          <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,m.charName))}" target="_blank" rel="noopener" title="在新标签页打开对话">${ico('link')}<span>去对话</span></a>
        </div>
      </div>
    `;}
function renderPageListOnly(){const visible=getVisiblePageMoments();if(!visible.length){listEl.innerHTML='<div class="rbh-empty">当前列表为空。<br>在发现页、搜索页或作者主页下滑加载新一批内容，或点击上方<b>「扫描当前页」</b>。</div>';return;}
const map=new Map(visible.map((m)=>[m.id,m]));const grouped=buildPageGroupedStructures(visible);if(state.pageViewMode==='author'){listEl.innerHTML=grouped.authorGroups.map((g)=>{const isOpen=state.pageExpandedAuthorKey===g.key;return`
          <div class="rbh-card" data-pg-aubox="${escHtml(g.key)}">
            <div class="rbh-card-head">
              ${renderAvatarHtml(g.avatarUrl,g.rawName)}
              <div class="rbh-card-body">
                <div class="rbh-row between" style="flex-wrap:nowrap;">
                  <span class="rbh-card-title rbh-line1">${escHtml(g.authorName)}</span>
                  <span class="rbh-pill ice">${g.entries.length} 角色 · ${g.momentCount} 时刻</span>
                </div>
                <div class="rbh-card-meta">
                  ${g.shortUid?`<button type="button" class="rbh-pill uid" data-pg-uid="${escHtml(g.authorId||g.shortUid)}" title="点击复制作者UID">UID:${escHtml(g.shortUid)}</button>`:'<span>暂无 UID</span>'}
                </div>
              </div>
            </div>
            <div class="rbh-card-footer">
              <button type="button" class="rbh-jump-link ${isOpen?'is-solid':''}" data-pg-autoggle="${escHtml(g.key)}" title="${isOpen?'收起作者作品':'展开该作者下的角色与时刻'}">${ico('spark')}<span>${isOpen?'收起作品':'展开作品'}</span></button>
              <button type="button" class="rbh-jump-link secondary" data-pg-aucol="${escHtml(g.key)}" title="以该作者名新建或归入收藏夹">${ico('star')}<span>按作者归夹</span></button>
              ${g.authorId?`<a class="rbh-jump-link secondary" href="${escHtml(buildAuthorUrl(g.authorId,g.rawName))}" target="_blank" rel="noopener" title="打开作者主页" style="margin-left:auto;">${ico('link')}<span>作者主页</span></a>`:''}
            </div>
            ${isOpen?`
              <div class="rbh-au-works-box">
                ${g.entries.map((ce)=>{const isCExp=state.pageExpandedAuthorCharId===ce.char.id;return`
                    <div class="rbh-au-char-card" data-pg-auchbox="${escHtml(ce.char.id)}">
                      <div class="rbh-au-char-head" data-pg-auchexp="${escHtml(ce.char.id)}" title="点击展开或收起该角色的时刻">
                        ${renderSmallAvatarHtml(ce.char.avatarUrl,ce.char.name)}
                        <div style="min-width:0;flex:1;display:flex;align-items:center;gap:5px;">
                          <span style="color:#6E94C4;display:inline-flex;flex:0 0 auto;">${isCExp?ico('chevDown'):ico('chevRight')}</span>
                          <span class="rbh-line1" style="font-size:12px;font-weight:800;color:var(--oreo-title);">${escHtml(ce.char.name)}</span>
                          <span class="rbh-pill ice">${ce.moments.length} 时刻</span>
                        </div>
                        ${renderFollowCharBtnHtml(ce.char.realCharId,ce.char.isFollowed,'data-pm-fol')}
                      </div>
                      ${isCExp?`<div class="rbh-subbox">${ce.moments.map((m)=>renderPageSubMomentHtml(m)).join('')}</div>`:''}
                    </div>
                  `;}).join('')}
              </div>
            `:''}
          </div>
        `;}).join('');}else{listEl.innerHTML=visible.map((m)=>renderPageMomentCardHtml(m,'data-pg-chk',state.selectedPageIds.has(m.id))).join('');}
listEl.querySelectorAll('[data-pg-chk]').forEach((chk)=>{chk.onchange=()=>{if(chk.checked)state.selectedPageIds.add(chk.dataset.pgChk);else state.selectedPageIds.delete(chk.dataset.pgChk);updatePageSelectionUI();};});listEl.querySelectorAll('[data-pg-autoggle]').forEach((b)=>{b.onclick=()=>{const k=b.dataset.pgAutoggle;const willOpen=state.pageExpandedAuthorKey!==k;state.pageExpandedAuthorKey=willOpen?k:'';state.pageExpandedAuthorCharId='';renderPageListOnly();updatePageSelectionUI();if(willOpen)alignAccordionTop(`[data-pg-aubox="${CSS.escape(k)}"]`);};});listEl.querySelectorAll('[data-pg-auchexp]').forEach((el)=>{el.onclick=(e)=>{if(e.target.closest('[data-pm-fol]'))return;e.stopPropagation();const cid=el.dataset.pgAuchexp;const willOpen=state.pageExpandedAuthorCharId!==cid;state.pageExpandedAuthorCharId=willOpen?cid:'';renderPageListOnly();updatePageSelectionUI();if(willOpen)alignAccordionTop(`[data-pg-auchbox="${CSS.escape(cid)}"]`);};});listEl.querySelectorAll('[data-pg-aucol]').forEach((b)=>{b.onclick=()=>{const g=grouped.authorGroups.find((x)=>x.key===b.dataset.pgAucol);if(!g)return;const list=g.entries.flatMap((e)=>e.moments);const name=W.prompt(`以作者名建夹并归入当前页该作者的 ${list.length} 个时刻：`,g.rawName);if(name&&name.trim())void batchAddMomentsToCollection('',list,name.trim());};});listEl.querySelectorAll('[data-pg-uid]').forEach((b)=>{b.onclick=async(e)=>{e.stopPropagation();showToast(await copyToClipboard(b.dataset.pgUid)?'已复制作者 UID':'复制失败','ok');};});listEl.querySelectorAll('[data-pm-like]').forEach((b)=>{b.onclick=()=>{const m=map.get(b.dataset.pmLike);if(m)void toggleLikeSingle(m);};});listEl.querySelectorAll('[data-pm-fol]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();void toggleFollowCharSingle(b.dataset.pmFol);};});listEl.querySelectorAll('[data-pm-col]').forEach((b)=>{b.onclick=()=>{const m=map.get(b.dataset.pmCol);if(m)openQuickAddToCollectionModal(m.id,'moment',`${m.charName} · ${m.title}`);};});listEl.querySelectorAll('[data-pm-send]').forEach((b)=>{b.onclick=()=>{const m=map.get(b.dataset.pmSend);if(m)openQuickSendModal(m);};});listEl.querySelectorAll('[data-pg-tag]').forEach((t)=>{t.onclick=()=>{state.pageSearch=`#${t.dataset.pgTag}`;renderAll();};});}
function highlightIceHtml(rawText,kw){const escaped=escHtml(rawText||'');const q=String(kw||'').trim();if(!q)return escaped;const terms=q.split(/\s+/).filter(Boolean).map((t)=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));if(!terms.length)return escaped;return escaped.replace(new RegExp(`(${terms.join('|')})`,'gi'),'<mark class="rbh-col-mark">$1</mark>');}
function momentMatchesTagQuery(m,rawQuery){const raw=String(rawQuery||'').trim();if(!raw)return true;const normalized=raw.replace(/(^|\s)-\s+#/g,'$1-#');const tokens=normalized.split(/[\s,，]+/).filter(Boolean);if(!tokens.length)return true;const c=m.characterId?state.charsMap.get(m.characterId):null;const auDisp=getAuthorDisplayName(m.authorId||(c&&c.authorId),m.authorName||(c&&c.authorName));const shortUid=getAuthorShortUid(m.authorId||(c&&c.authorId));const tagsLower=(m.tags||[]).map((t)=>String(t).toLowerCase());const hay=`${m.charName||''} ${c?c.name:''} ${getMomentDisplayTitle(m)} ${m.title||''} ${auDisp} ${m.authorId||''} ${shortUid} ${tagsLower.join(' ')} ${m.id}`.toLowerCase();for(const tk of tokens){if(tk.startsWith('-#')&&tk.length>2){const ex=tk.slice(2).toLowerCase();if(tagsLower.some((t)=>t.includes(ex)))return false;}else if(tk.startsWith('-')&&tk.length>1){const ex=tk.slice(1).toLowerCase();if(hay.includes(ex))return false;}else if(tk.startsWith('#')&&tk.length>1){const inc=tk.slice(1).toLowerCase();if(!tagsLower.some((t)=>t.includes(inc)))return false;}else{if(!hay.includes(tk.toLowerCase()))return false;}}
return true;}
function toggleTagTokenInQuery(currentQuery,tagName){const tagToken=`#${String(tagName||'').trim()}`;if(tagToken.length<=1)return currentQuery;const parts=String(currentQuery||'').trim().split(/\s+/).filter(Boolean);const idx=parts.findIndex((p)=>p.toLowerCase()===tagToken.toLowerCase());if(idx>=0)parts.splice(idx,1);else parts.push(tagToken);return parts.join(' ');}
function bindImeSafeInput(inputEl,onCommit){if(!inputEl)return;let composing=false;inputEl.addEventListener('compositionstart',()=>{composing=true;});inputEl.addEventListener('compositionend',(e)=>{composing=false;onCommit(e.target.value);});inputEl.addEventListener('input',(e)=>{if(!composing)onCommit(e.target.value);});}
function renderFolderSelectOptionsHtml(filterKw,selectedId){const q=String(filterKw||'').trim().toLowerCase();const list=state.collections.filter((c)=>!q||String(c.title||'').toLowerCase().includes(q));return`<option value="">请选择目标收藏夹${list.length?`（${list.length} 个）`:'（暂无匹配）'}</option>`+list.map((c)=>{const det=state.collectionDetailMap.get(c._id);const cnt=det&&Array.isArray(det.items)?det.items.length:Number(c.item_count||0);return`<option value="${escHtml(c._id)}" ${selectedId===c._id?'selected':''}>${c.is_public?'[公开] ':''}${escHtml(c.title)}（${cnt} 项）</option>`;}).join('');}
function buildColAuthorGroups(){const map=new Map();for(const m of state.momentsMap.values()){if(m.status==='deleted')continue;const c=m.characterId?state.charsMap.get(m.characterId):null;const aid=m.authorId||(c&&c.authorId)||'';const rawName=(aid&&state.authorsMap.get(aid)&&state.authorsMap.get(aid).name)||m.authorName||(c&&c.authorName)||'未知作者';const k=aid?`uid:${aid}`:`name:${rawName}`;if(!map.has(k)){map.set(k,{key:k,authorId:aid,shortUid:getAuthorShortUid(aid),rawName,remark:aid?String(state.authorRemarkMap.get(aid)||'').trim():'',displayName:getAuthorDisplayName(aid,rawName),moments:[],hiddenCount:0,});}
const g=map.get(k);if(m.status==='hidden')g.hiddenCount++;else g.moments.push(m);}
const nameCounts=new Map();for(const g of map.values()){if(!g.moments.length)continue;const rn=String(g.rawName||'').trim().toLowerCase();nameCounts.set(rn,(nameCounts.get(rn)||0)+1);}
const groups=[...map.values()].filter((g)=>g.moments.length>0).map((g)=>{const rn=String(g.rawName||'').trim().toLowerCase();g.hasNameConflict=(nameCounts.get(rn)||0)>1;g.moments.sort((a,b)=>(a.charName||'').localeCompare(b.charName||'','zh-CN')||(a.orderIndex??999)-(b.orderIndex??999));return g;});groups.sort((a,b)=>b.moments.length-a.moments.length||a.displayName.localeCompare(b.displayName,'zh-CN'));return groups;}
function renderCollectionsView(){listEl.classList.remove('is-home');const orphanBadge=state.orphanScannedOnce?` (${state.orphanMoments.length})`:'';controlsEl.innerHTML=`
      <div class="rbh-col-nav-2x2">
        <button type="button" class="rbh-col-nav-btn ${state.colSubTab==='author'?'active':''}" data-ctab="author" title="按作者 UID 分组批量归夹或一键以作者名建夹">按作者整理</button>
        <button type="button" class="rbh-col-nav-btn ${state.colSubTab==='tag'?'active':''}" data-ctab="tag" title="按角色名、多关键词与 #标签 组合检索归夹">按角色/标签整理</button>
        <button type="button" class="rbh-col-nav-btn ${state.colSubTab==='orphan'?'active':''}" data-ctab="orphan" title="排查点了喜欢但不在任何收藏夹里的时刻">未在收藏夹${orphanBadge}</button>
        <button type="button" class="rbh-col-nav-btn ${state.colSubTab==='manage'?'active':''}" data-ctab="manage" title="新建收藏夹、双向搜索高亮、筛空夹、移出与安全删夹">管理收藏夹</button>
      </div>
    `;controlsEl.querySelectorAll('[data-ctab]').forEach((b)=>{b.onclick=()=>{state.colSubTab=b.dataset.ctab;renderCollectionsView();if(state.colSubTab==='manage'&&!state.colManageAutoLoaded&&!state.colManageLoadingAll){void loadAllCollectionsDetailsConcurrent(false);}};});renderCollectionsBodyOnly();}
function updateColOrphanTabBadge(){if(!controlsEl||state.view!=='collections')return;const btn=controlsEl.querySelector('[data-ctab="orphan"]');if(btn)btn.textContent=`未在收藏夹${state.orphanScannedOnce?` (${state.orphanMoments.length})`:''}`;}
function renderCollectionsBodyOnly(){updateColOrphanTabBadge();if(state.colSubTab==='author'){renderColAuthorTabShell();return;}
if(state.colSubTab==='tag'){renderColTagTabShell();return;}
if(state.colSubTab==='orphan'){renderColOrphanTabShell();return;}
renderColManageTabShell();}
function renderColAuthorTabShell(){const groups=buildColAuthorGroups();listEl.innerHTML=`
      <div class="rbh-col-step-card">
        <div class="rbh-row between">
          <span style="font-size:11px;color:var(--oreo-sub);">共 <b>${groups.length}</b> 位可归夹作者（严格按 UID 独立分组，已自动跳过隐藏与已删时刻）</span>
          <button type="button" class="rbh-btn sm" id="coa-ref-cols" ${state.colBusy?'disabled':''} title="刷新官方收藏夹列表">${ico('refresh')}<span>刷新夹</span></button>
        </div>
        ${!groups.length?'<div class="rbh-tip-text">当前暂无本地角色与时刻数据，请先前往「角色总览」点击一次「扫描全部角色」。</div>':''}
      </div>

      <div class="rbh-col-step-card">
        <div class="rbh-col-step-head">
          <span>① 筛选并选择作者</span>
          <span class="rbh-pill ice" id="coa-au-cnt">${groups.length} 位作者</span>
        </div>
        <input type="text" class="rbh-input" id="coa-au-search" placeholder="搜索作者名、备注名或 UID..." value="${escHtml(state.orgAuthorSearch)}">
        <select class="rbh-select" id="coa-au-select"></select>
        <div id="coa-moments-area"></div>
      </div>

      <div class="rbh-col-step-card">
        <div class="rbh-col-step-head">
          <span>② 选择加入的收藏夹</span>
          <button type="button" class="rbh-btn-rose-outline" id="coa-quick-new" ${state.colBusy?'disabled':''}></button>
        </div>
        <input type="text" class="rbh-input" id="coa-col-search" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgAuthorFolderSearch)}">
        <select class="rbh-select" id="coa-col-select"></select>
        <button type="button" class="rbh-btn primary" id="coa-submit-btn" style="width:100%;" ${state.colBusy?'disabled':''}>加入所选收藏夹</button>
      </div>
    `;listEl.querySelector('#coa-ref-cols').onclick=()=>void refreshCollectionsList(false).then(()=>renderColAuthorDynamic());bindImeSafeInput(listEl.querySelector('#coa-au-search'),(v)=>{state.orgAuthorSearch=v;renderColAuthorDynamic();});listEl.querySelector('#coa-au-select').onchange=(e)=>{state.orgSelectedAuthorKey=e.target.value;const g=buildColAuthorGroups().find((x)=>x.key===state.orgSelectedAuthorKey);state.orgAuthorSelectedMomentIds=new Set((g?g.moments:[]).map((m)=>m.id));renderColAuthorDynamic();};bindImeSafeInput(listEl.querySelector('#coa-col-search'),(v)=>{state.orgAuthorFolderSearch=v;renderColAuthorFolderSelect();});listEl.querySelector('#coa-col-select').onchange=(e)=>{state.orgAuthorTargetColId=e.target.value;renderColAuthorActionButtons();};listEl.querySelector('#coa-quick-new').onclick=async()=>{const groupsNow=buildColAuthorGroups();const active=groupsNow.find((x)=>x.key===state.orgSelectedAuthorKey)||null;const selectedList=active?active.moments.filter((m)=>state.orgAuthorSelectedMomentIds.has(m.id)):[];if(active&&selectedList.length){const baseName=active.remark||active.rawName||'未命名作者';const defaultFolderName=(active.hasNameConflict&&!active.remark&&active.shortUid)?`${baseName}_${active.shortUid.slice(0,6)}`:baseName;const name=W.prompt(`确认新收藏夹名称（同名夹将直接复用并去重归入 ${selectedList.length} 个时刻）：`,defaultFolderName);if(!name||!name.trim())return;const cid=await batchAddMomentsToCollection('',selectedList,name.trim());if(cid){state.orgAuthorTargetColId=cid;renderCollectionsBodyOnly();}}else{const nid=await createCollectionQuick();if(nid){state.orgAuthorTargetColId=nid;renderCollectionsBodyOnly();}}};listEl.querySelector('#coa-submit-btn').onclick=async()=>{const active=buildColAuthorGroups().find((x)=>x.key===state.orgSelectedAuthorKey)||null;const selectedList=active?active.moments.filter((m)=>state.orgAuthorSelectedMomentIds.has(m.id)):[];if(!selectedList.length){showToast('请先选择作者并勾选时刻','warn');return;}
if(!state.orgAuthorTargetColId){showToast('请先选择目标收藏夹','warn');return;}
await batchAddMomentsToCollection(state.orgAuthorTargetColId,selectedList,'');};renderColAuthorDynamic();}
function renderColAuthorFolderSelect(){const sel=listEl.querySelector('#coa-col-select');if(sel)sel.innerHTML=renderFolderSelectOptionsHtml(state.orgAuthorFolderSearch,state.orgAuthorTargetColId);renderColAuthorActionButtons();}
function renderColAuthorActionButtons(){const active=buildColAuthorGroups().find((x)=>x.key===state.orgSelectedAuthorKey)||null;const selN=active?active.moments.filter((m)=>state.orgAuthorSelectedMomentIds.has(m.id)).length:0;const quickBtn=listEl.querySelector('#coa-quick-new');const subBtn=listEl.querySelector('#coa-submit-btn');if(quickBtn){quickBtn.disabled=state.colBusy;quickBtn.innerHTML=(active&&selN>0)?`${ico('plus')}<span>以作者名新建并归入 (${selN})</span>`:`${ico('plus')}<span>新建收藏夹</span>`;}
if(subBtn){subBtn.disabled=state.colBusy||!selN||!state.orgAuthorTargetColId;subBtn.textContent=`加入所选收藏夹（${selN} 个）`;}}
function renderColAuthorDynamic(){const groups=buildColAuthorGroups();const q=String(state.orgAuthorSearch||'').trim().toLowerCase();const filtered=groups.filter((g)=>!q||`${g.displayName} ${g.rawName} ${g.remark} ${g.authorId} ${g.shortUid}`.toLowerCase().includes(q));const cntEl=listEl.querySelector('#coa-au-cnt');if(cntEl)cntEl.textContent=`${filtered.length} 位作者`;const sel=listEl.querySelector('#coa-au-select');if(sel){sel.innerHTML=`<option value="">请选择一位作者...</option>`+filtered.map((g)=>{const uidPart=g.shortUid?` [UID:${g.shortUid.slice(0,8)}]`:'';return`<option value="${escHtml(g.key)}" ${state.orgSelectedAuthorKey===g.key?'selected':''}>${escHtml(g.displayName)}${uidPart}（${g.moments.length} 个）</option>`;}).join('');}
const active=groups.find((g)=>g.key===state.orgSelectedAuthorKey)||null;const area=listEl.querySelector('#coa-moments-area');if(area){if(!active){area.innerHTML='<div style="font-size:10.5px;color:var(--oreo-muted);padding:4px 2px;">选择作者后，将展开该作者名下全部可归夹公开时刻供勾选。</div>';}else{const selN=active.moments.filter((m)=>state.orgAuthorSelectedMomentIds.has(m.id)).length;area.innerHTML=`
          <div class="rbh-row between" style="margin-bottom:5px;">
            <span style="font-size:10.5px;color:#557CAB;font-weight:750;">已选 ${selN}/${active.moments.length}${active.hiddenCount?` · 已自动排除 ${active.hiddenCount} 隐藏`:''}</span>
            <div class="rbh-row" style="gap:4px;">
              <button type="button" class="rbh-jump-link secondary" id="coa-sel-all">全选</button>
              <button type="button" class="rbh-jump-link secondary" id="coa-sel-none">全不选</button>
            </div>
          </div>
          <div class="rbh-col-pick-box">
            ${active.moments.map((m)=>{const chk=state.orgAuthorSelectedMomentIds.has(m.id);const dispT=getMomentDisplayTitle(m);return`
                <div class="rbh-col-pick-row ${chk?'is-checked':''}" data-coa-row="${escHtml(m.id)}">
                  <input type="checkbox" class="rbh-chk" data-coa-chk="${escHtml(m.id)}" ${chk?'checked':''} style="margin-top:2px;">
                  <div style="min-width:0;flex:1;">
                    <div class="rbh-line1" style="font-size:11.5px;font-weight:750;color:var(--oreo-title);">${escHtml(m.charName)} · ${escHtml(dispT)}</div>
                    <div class="rbh-row" style="gap:4px;margin-top:2px;">
                      ${m.isLiked?'<span class="rbh-pill deleted" style="font-size:8.5px;">已收藏</span>':''}
                      ${state.collectedMomentIds.has(m.id)?'<span class="rbh-pill main-m" style="font-size:8.5px;">已在夹</span>':''}
                    </div>
                  </div>
                  <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,m.charName))}" target="_blank" rel="noopener" data-stop-row="1" style="flex:0 0 auto;">查看</a>
                </div>
              `;}).join('')}
          </div>
        `;area.querySelector('#coa-sel-all').onclick=()=>{active.moments.forEach((m)=>state.orgAuthorSelectedMomentIds.add(m.id));renderColAuthorDynamic();};area.querySelector('#coa-sel-none').onclick=()=>{active.moments.forEach((m)=>state.orgAuthorSelectedMomentIds.delete(m.id));renderColAuthorDynamic();};area.querySelectorAll('[data-coa-row]').forEach((row)=>{row.onclick=(e)=>{if(e.target.closest('[data-stop-row]'))return;const id=row.dataset.coaRow;const chkEl=row.querySelector('[data-coa-chk]');const next=e.target===chkEl?chkEl.checked:!state.orgAuthorSelectedMomentIds.has(id);if(next)state.orgAuthorSelectedMomentIds.add(id);else state.orgAuthorSelectedMomentIds.delete(id);if(chkEl)chkEl.checked=next;row.classList.toggle('is-checked',next);const curSel=active.moments.filter((m)=>state.orgAuthorSelectedMomentIds.has(m.id)).length;const stat=area.querySelector('span');if(stat)stat.textContent=`已选 ${curSel}/${active.moments.length}${active.hiddenCount?` · 已自动排除 ${active.hiddenCount} 隐藏`:''}`;renderColAuthorActionButtons();};});}}
renderColAuthorFolderSelect();}
function getColTagMatchedMoments(){const publicList=[...state.momentsMap.values()].filter((m)=>m.status!=='deleted'&&m.status!=='hidden');const q=String(state.orgTagSearch||'').trim();const matched=q?publicList.filter((m)=>momentMatchesTagQuery(m,q)):publicList;const pinnedSet=new Set(state.orgTagPinnedMomentIds);matched.sort((a,b)=>{const pa=pinnedSet.has(a.id)?1:0;const pb=pinnedSet.has(b.id)?1:0;if(pa!==pb)return pb-pa;if(Boolean(a.isLiked)!==Boolean(b.isLiked))return a.isLiked?-1:1;return(a.charName||'').localeCompare(b.charName||'','zh-CN');});return matched;}
function renderColTagTabShell(){listEl.innerHTML=`
      <div class="rbh-col-step-card">
        <div class="rbh-col-step-head">
          <span>① 检索角色 / 标签并勾选</span>
          <span class="rbh-pill ice" id="cot-stat">匹配 0 · 已选 0</span>
        </div>
        <div class="rbh-row nowrap">
          <input type="text" class="rbh-input" id="cot-search" placeholder="空格多词 / #标签 / -#排除，或粘贴时刻链接/ID" value="${escHtml(state.orgTagSearch)}">
          <button type="button" class="rbh-btn sky sm" id="cot-lookup" ${state.orgTagQueryBusy?'disabled':''} title="当输入框为时刻链接或 ID 时，直连查询并自动勾选">查询</button>
        </div>
        <div class="rbh-row between">
          <span style="font-size:9.5px;color:var(--oreo-muted);">点击下方 #标签 可快速加入或移出筛选（纯入夹，不改动爱心）</span>
          <div class="rbh-row" style="gap:4px;">
            <button type="button" class="rbh-jump-link secondary" id="cot-sel-all">全选</button>
            <button type="button" class="rbh-jump-link secondary" id="cot-sel-clear">清空</button>
          </div>
        </div>
        <div id="cot-results"></div>
      </div>

      <div class="rbh-col-step-card">
        <div class="rbh-col-step-head">
          <span>② 选择加入的收藏夹</span>
          <button type="button" class="rbh-btn-rose-outline" id="cot-new-col" ${state.colBusy?'disabled':''}>${ico('plus')}<span>新建收藏夹</span></button>
        </div>
        <input type="text" class="rbh-input" id="cot-col-search" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgTagFolderSearch)}">
        <select class="rbh-select" id="cot-col-select"></select>
        <button type="button" class="rbh-btn primary" id="cot-submit-btn" style="width:100%;" ${state.colBusy?'disabled':''}>加入所选收藏夹</button>
      </div>
    `;const searchInp=listEl.querySelector('#cot-search');bindImeSafeInput(searchInp,(v)=>{state.orgTagSearch=v;renderColTagResultsOnly();});searchInp.addEventListener('keydown',(e)=>{if(e.key==='Enter'&&parseMomentIdFromInput(searchInp.value)){void lookupMomentByInputForTagTab(searchInp.value);}});listEl.querySelector('#cot-lookup').onclick=()=>void lookupMomentByInputForTagTab(searchInp.value);listEl.querySelector('#cot-sel-all').onclick=()=>{getColTagMatchedMoments().slice(0,150).forEach((m)=>state.orgTagSelectedIds.add(m.id));renderColTagResultsOnly();};listEl.querySelector('#cot-sel-clear').onclick=()=>{state.orgTagSelectedIds.clear();renderColTagResultsOnly();};bindImeSafeInput(listEl.querySelector('#cot-col-search'),(v)=>{state.orgTagFolderSearch=v;renderColTagFolderSelect();});listEl.querySelector('#cot-col-select').onchange=(e)=>{state.orgTagTargetColId=e.target.value;updateColTagSubmitBtn();};listEl.querySelector('#cot-new-col').onclick=async()=>{const nid=await createCollectionQuick();if(nid){state.orgTagTargetColId=nid;renderColTagFolderSelect();}};listEl.querySelector('#cot-submit-btn').onclick=async()=>{const targets=[...state.orgTagSelectedIds].map((id)=>state.momentsMap.get(id)).filter((m)=>m&&m.status!=='deleted'&&m.status!=='hidden');if(!targets.length){showToast('请先勾选至少 1 个时刻','warn');return;}
if(!state.orgTagTargetColId){showToast('请先选择目标收藏夹','warn');return;}
await batchAddMomentsToCollection(state.orgTagTargetColId,targets,'');};renderColTagFolderSelect();renderColTagResultsOnly();}
function renderColTagFolderSelect(){const sel=listEl.querySelector('#cot-col-select');if(sel)sel.innerHTML=renderFolderSelectOptionsHtml(state.orgTagFolderSearch,state.orgTagTargetColId);updateColTagSubmitBtn();}
function updateColTagSubmitBtn(){const validSel=[...state.orgTagSelectedIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted'&&m.status!=='hidden';}).length;const btn=listEl.querySelector('#cot-submit-btn');if(btn){btn.disabled=state.colBusy||!validSel||!state.orgTagTargetColId;btn.textContent=`加入所选收藏夹（${validSel} 个）`;}}
function renderColTagResultsOnly(){const matched=getColTagMatchedMoments();const validSel=[...state.orgTagSelectedIds].filter((id)=>{const m=state.momentsMap.get(id);return m&&m.status!=='deleted'&&m.status!=='hidden';}).length;const statEl=listEl.querySelector('#cot-stat');if(statEl)statEl.textContent=`匹配 ${matched.length} · 已选 ${validSel}`;const box=listEl.querySelector('#cot-results');if(!box)return;if(!matched.length){box.innerHTML='<div style="text-align:center;font-size:11px;color:var(--oreo-muted);padding:16px 8px;">暂无匹配的公开时刻；也可粘贴时刻链接点「查询」。</div>';updateColTagSubmitBtn();return;}
const shown=matched.slice(0,150);box.innerHTML=`
      <div class="rbh-col-pick-box">
        ${shown.map((m)=>{const chk=state.orgTagSelectedIds.has(m.id);const auDisp=getAuthorDisplayName(m.authorId,m.authorName);const tags=(m.tags||[]).slice(0,5);return`
            <div class="rbh-col-pick-row ${chk?'is-checked':''}" data-cot-row="${escHtml(m.id)}">
              <input type="checkbox" class="rbh-chk" data-cot-chk="${escHtml(m.id)}" ${chk?'checked':''} style="margin-top:2px;">
              <div style="min-width:0;flex:1;">
                <div class="rbh-line1" style="font-size:11.5px;font-weight:750;color:var(--oreo-title);">${escHtml(m.charName)} · ${escHtml(getMomentDisplayTitle(m))}</div>
                <div class="rbh-row" style="gap:4px;margin-top:2px;font-size:9.5px;color:var(--oreo-muted);">
                  <span>${escHtml(auDisp)}</span>
                  ${m.isLiked?'<span class="rbh-pill deleted" style="font-size:8.5px;">已收藏</span>':'<span class="rbh-pill unknown" style="font-size:8.5px;">未收藏</span>'}
                  ${state.collectedMomentIds.has(m.id)?'<span class="rbh-pill main-m" style="font-size:8.5px;">已在夹</span>':''}
                </div>
                ${tags.length?`<div class="rbh-tags">${tags.map((t)=>`<span class="rbh-tag" data-cot-tag="${escHtml(t)}" title="点击加入或移出筛选">#${escHtml(t)}</span>`).join('')}</div>`:''}
              </div>
              <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,m.charName))}" target="_blank" rel="noopener" data-stop-row="1" style="flex:0 0 auto;">查看</a>
            </div>
          `;}).join('')}
        ${matched.length>150?`<div style="text-align:center;font-size:10px;color:var(--oreo-muted);padding:6px;">已展示前 150 条，请输入关键词或 #标签 进一步筛选</div>`:''}
      </div>
    `;box.querySelectorAll('[data-cot-row]').forEach((row)=>{row.onclick=(e)=>{if(e.target.closest('[data-stop-row]')||e.target.closest('[data-cot-tag]'))return;const id=row.dataset.cotRow;const chkEl=row.querySelector('[data-cot-chk]');const next=e.target===chkEl?chkEl.checked:!state.orgTagSelectedIds.has(id);if(next)state.orgTagSelectedIds.add(id);else state.orgTagSelectedIds.delete(id);if(chkEl)chkEl.checked=next;row.classList.toggle('is-checked',next);const nowSel=[...state.orgTagSelectedIds].filter((x)=>{const mm=state.momentsMap.get(x);return mm&&mm.status!=='deleted'&&mm.status!=='hidden';}).length;if(statEl)statEl.textContent=`匹配 ${matched.length} · 已选 ${nowSel}`;updateColTagSubmitBtn();};});box.querySelectorAll('[data-cot-tag]').forEach((tEl)=>{tEl.onclick=(e)=>{e.stopPropagation();state.orgTagSearch=toggleTagTokenInQuery(state.orgTagSearch,tEl.dataset.cotTag);const inp=listEl.querySelector('#cot-search');if(inp)inp.value=state.orgTagSearch;renderColTagResultsOnly();};});updateColTagSubmitBtn();}
function renderColOrphanTabShell(){const exParts=[];if(state.orphanExcludedDeleted>0)exParts.push(`${state.orphanExcludedDeleted} 条已删`);if(state.orphanExcludedHidden>0)exParts.push(`${state.orphanExcludedHidden} 条隐藏时刻`);const exNote=exParts.length?`（已自动排除 ${exParts.join('、')}）`:'';listEl.innerHTML=`
      <div class="rbh-col-step-card">
        <div class="rbh-row between">
          <div style="min-width:0;flex:1;">
            <div style="font-size:12px;font-weight:850;color:var(--oreo-title);">漏网之鱼排查</div>
            <div style="font-size:10px;color:var(--oreo-sub);margin-top:2px;">
              ${state.orphanScannedOnce?`剩余 <b>${state.orphanMoments.length}</b> 个未归夹公开时刻${exNote}`:'并发扫描全部官方收藏夹，找出点了喜欢但尚未入夹的公开时刻'}
            </div>
          </div>
          <button type="button" class="rbh-btn primary sm" id="orp-scan" ${state.orphanScanning||state.colBusy?'disabled':''}>${ico('radar')}<span>${state.orphanScanning?'扫描中...':(state.orphanScannedOnce?'重新扫描':'开始扫描')}</span></button>
        </div>
      </div>

      ${state.orphanScannedOnce?`
        <div class="rbh-col-step-card">
          <div class="rbh-col-step-head">
            <span>① 筛选并勾选未归夹时刻</span>
            <span class="rbh-pill ice" id="orp-stat">匹配 0 · 已选 0</span>
          </div>
          <input type="text" class="rbh-input" id="orp-search" placeholder="搜索角色/作者/时刻或 #标签（-#排除）..." value="${escHtml(state.orphanSearch)}">
          <div class="rbh-row between">
            <span style="font-size:9.5px;color:var(--oreo-muted);">成功入夹后将自动从本列表移出</span>
            <div class="rbh-row" style="gap:4px;">
              <button type="button" class="rbh-jump-link secondary" id="orp-sel-all">全选</button>
              <button type="button" class="rbh-jump-link secondary" id="orp-sel-clear">清空</button>
            </div>
          </div>
          <div id="orp-results"></div>
        </div>

        <div class="rbh-col-step-card">
          <div class="rbh-col-step-head">
            <span>② 选择加入的收藏夹</span>
            <button type="button" class="rbh-btn-rose-outline" id="orp-new-col" ${state.colBusy?'disabled':''}>${ico('plus')}<span>新建收藏夹</span></button>
          </div>
          <input type="text" class="rbh-input" id="orp-col-search" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orphanFolderSearch)}">
          <select class="rbh-select" id="orp-col-select"></select>
          <button type="button" class="rbh-btn primary" id="orp-submit-btn" style="width:100%;" ${state.colBusy?'disabled':''}>加入所选收藏夹</button>
        </div>
      `:''}
    `;listEl.querySelector('#orp-scan').onclick=()=>void scanOrphanLikedMoments();if(!state.orphanScannedOnce)return;bindImeSafeInput(listEl.querySelector('#orp-search'),(v)=>{state.orphanSearch=v;renderColOrphanResultsOnly();});listEl.querySelector('#orp-sel-all').onclick=()=>{state.orphanMoments.filter((m)=>momentMatchesTagQuery(m,state.orphanSearch)).forEach((m)=>state.selectedOrgIds.add(m.id));renderColOrphanResultsOnly();};listEl.querySelector('#orp-sel-clear').onclick=()=>{state.selectedOrgIds.clear();renderColOrphanResultsOnly();};bindImeSafeInput(listEl.querySelector('#orp-col-search'),(v)=>{state.orphanFolderSearch=v;renderColOrphanFolderSelect();});listEl.querySelector('#orp-col-select').onchange=(e)=>{state.orphanTargetColId=e.target.value;updateColOrphanSubmitBtn();};listEl.querySelector('#orp-new-col').onclick=async()=>{const nid=await createCollectionQuick();if(nid){state.orphanTargetColId=nid;renderColOrphanFolderSelect();}};listEl.querySelector('#orp-submit-btn').onclick=async()=>{const targets=state.orphanMoments.filter((m)=>state.selectedOrgIds.has(m.id));if(!targets.length){showToast('请先勾选至少 1 个时刻','warn');return;}
if(!state.orphanTargetColId){showToast('请先选择目标收藏夹','warn');return;}
await batchAddMomentsToCollection(state.orphanTargetColId,targets,'');};renderColOrphanFolderSelect();renderColOrphanResultsOnly();}
function renderColOrphanFolderSelect(){const sel=listEl.querySelector('#orp-col-select');if(sel)sel.innerHTML=renderFolderSelectOptionsHtml(state.orphanFolderSearch,state.orphanTargetColId);updateColOrphanSubmitBtn();}
function updateColOrphanSubmitBtn(){const selN=state.orphanMoments.filter((m)=>state.selectedOrgIds.has(m.id)).length;const btn=listEl.querySelector('#orp-submit-btn');if(btn){btn.disabled=state.colBusy||!selN||!state.orphanTargetColId;btn.textContent=`加入所选收藏夹（${selN} 个）`;}}
function renderColOrphanResultsOnly(){const matched=state.orphanMoments.filter((m)=>momentMatchesTagQuery(m,state.orphanSearch));const selN=state.orphanMoments.filter((m)=>state.selectedOrgIds.has(m.id)).length;const statEl=listEl.querySelector('#orp-stat');if(statEl)statEl.textContent=`匹配 ${matched.length} · 已选 ${selN}`;const box=listEl.querySelector('#orp-results');if(!box)return;if(!matched.length){box.innerHTML=`<div style="text-align:center;font-size:11px;color:var(--oreo-muted);padding:16px 8px;">${state.orphanMoments.length?'当前筛选条件下无匹配时刻':'所有可入夹的喜欢时刻都已放进收藏夹啦'}</div>`;updateColOrphanSubmitBtn();return;}
box.innerHTML=`
      <div class="rbh-col-pick-box">
        ${matched.map((m)=>{const chk=state.selectedOrgIds.has(m.id);const auDisp=getAuthorDisplayName(m.authorId,m.authorName);const tags=(m.tags||[]).slice(0,5);return`
            <div class="rbh-col-pick-row ${chk?'is-checked':''}" data-orp-row="${escHtml(m.id)}">
              <input type="checkbox" class="rbh-chk" data-orp-chk="${escHtml(m.id)}" ${chk?'checked':''} style="margin-top:2px;">
              <div style="min-width:0;flex:1;">
                <div class="rbh-line1" style="font-size:11.5px;font-weight:750;color:var(--oreo-title);">${escHtml(m.charName)} · ${escHtml(getMomentDisplayTitle(m))}</div>
                <div style="font-size:9.5px;color:var(--oreo-muted);margin-top:1px;">${escHtml(auDisp)}</div>
                ${tags.length?`<div class="rbh-tags">${tags.map((t)=>`<span class="rbh-tag" data-orp-tag="${escHtml(t)}" title="点击加入或移出筛选">#${escHtml(t)}</span>`).join('')}</div>`:''}
              </div>
              <a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(m.id,m.charName))}" target="_blank" rel="noopener" data-stop-row="1" style="flex:0 0 auto;">查看</a>
            </div>
          `;}).join('')}
      </div>
    `;box.querySelectorAll('[data-orp-row]').forEach((row)=>{row.onclick=(e)=>{if(e.target.closest('[data-stop-row]')||e.target.closest('[data-orp-tag]'))return;const id=row.dataset.orpRow;const chkEl=row.querySelector('[data-orp-chk]');const next=e.target===chkEl?chkEl.checked:!state.selectedOrgIds.has(id);if(next)state.selectedOrgIds.add(id);else state.selectedOrgIds.delete(id);if(chkEl)chkEl.checked=next;row.classList.toggle('is-checked',next);const curSel=state.orphanMoments.filter((m)=>state.selectedOrgIds.has(m.id)).length;if(statEl)statEl.textContent=`匹配 ${matched.length} · 已选 ${curSel}`;updateColOrphanSubmitBtn();};});box.querySelectorAll('[data-orp-tag]').forEach((tEl)=>{tEl.onclick=(e)=>{e.stopPropagation();state.orphanSearch=toggleTagTokenInQuery(state.orphanSearch,tEl.dataset.orpTag);const inp=listEl.querySelector('#orp-search');if(inp)inp.value=state.orphanSearch;renderColOrphanResultsOnly();};});updateColOrphanSubmitBtn();}
function renderColManageTabShell(){listEl.innerHTML=`
      <div class="rbh-col-step-card">
        <div class="rbh-col-step-head"><span>新增收藏夹</span></div>
        <div class="rbh-row nowrap" style="gap:5px;">
          <input type="text" class="rbh-input" id="cm-new-title" placeholder="输入新收藏夹名称..." value="${escHtml(state.colNewTitle)}">
          <button type="button" class="rbh-col-priv-pill ${state.colNewPublic?'is-public':''}" id="cm-new-pub" title="点击切换私密或公开">${state.colNewPublic?ico('globe'):ico('lock')}<span>${state.colNewPublic?'公开':'私密'}</span></button>
          <button type="button" class="rbh-btn primary sm" id="cm-create" ${state.colBusy?'disabled':''}>新增</button>
        </div>
        <div style="font-size:10px;color:#B85265;font-weight:650;line-height:1.4;">删除收藏夹或移出时刻仅操作分组，不会取消原本的喜欢或关注。</div>
      </div>

      <div class="rbh-col-step-card">
        <div class="rbh-row nowrap" style="gap:5px;">
          <input type="text" class="rbh-input" id="cm-search" placeholder="搜索收藏夹名称或其中的时刻..." value="${escHtml(state.colSearch)}">
          <button type="button" class="rbh-pill-toggle ${state.colOnlyEmpty?'active':''}" id="cm-only-empty" style="height:30px;padding:0 9px;flex:0 0 auto;">只看空夹</button>
          <button type="button" class="rbh-btn sm" id="cm-refresh-all" ${state.colManageLoadingAll?'disabled':''} style="height:30px;flex:0 0 auto;">${ico('refresh')}<span>刷新全部</span></button>
        </div>
        <div style="font-size:10.5px;color:var(--oreo-sub);" id="cm-count-bar">共 ${state.collections.length} 个收藏夹</div>
        <div id="cm-list-box" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    `;const titleInp=listEl.querySelector('#cm-new-title');const pubBtn=listEl.querySelector('#cm-new-pub');const doCreate=async()=>{const name=String(titleInp.value||'').trim();if(!name){showToast('请输入新收藏夹名称','warn');return;}
const id=await createCollectionQuick(name,state.colNewPublic);if(id){state.colNewTitle='';titleInp.value='';setStatus(`已新增收藏夹「${name}」`,'ok');renderColManageListOnly();}};titleInp.oninput=(e)=>{state.colNewTitle=e.target.value;};titleInp.onkeydown=(e)=>{if(e.key==='Enter')void doCreate();};pubBtn.onclick=()=>{state.colNewPublic=!state.colNewPublic;pubBtn.classList.toggle('is-public',state.colNewPublic);pubBtn.innerHTML=`${state.colNewPublic?ico('globe'):ico('lock')}<span>${state.colNewPublic?'公开':'私密'}</span>`;};listEl.querySelector('#cm-create').onclick=()=>void doCreate();bindImeSafeInput(listEl.querySelector('#cm-search'),(v)=>{state.colSearch=v;renderColManageListOnly();});const emptyBtn=listEl.querySelector('#cm-only-empty');emptyBtn.onclick=()=>{state.colOnlyEmpty=!state.colOnlyEmpty;emptyBtn.classList.toggle('active',state.colOnlyEmpty);renderColManageListOnly();};listEl.querySelector('#cm-refresh-all').onclick=()=>void loadAllCollectionsDetailsConcurrent(true);renderColManageListOnly();}
function renderColManageListOnly(){const box=listEl.querySelector('#cm-list-box');const cntBar=listEl.querySelector('#cm-count-bar');if(!box)return;const q=String(state.colSearch||'').trim().toLowerCase();const qTerms=q?q.split(/\s+/).filter(Boolean):[];const rows=[];for(const c of state.collections){const det=state.collectionDetailMap.get(c._id);const allItems=det&&Array.isArray(det.items)?det.items:[];const itemCount=det?allItems.length:Number(c.item_count||0);if(state.colOnlyEmpty&&itemCount>0)continue;const titleMatch=!qTerms.length||qTerms.every((t)=>String(c.title||'').toLowerCase().includes(t));const matchedItems=qTerms.length?allItems.filter((it)=>{const m=it.moment;const liveM=m?(state.momentsMap.get(m.id)||m):null;const hay=`${liveM?`${liveM.charName} ${getMomentDisplayTitle(liveM)} ${liveM.title} ${getAuthorDisplayName(liveM.authorId,liveM.authorName)}`:''} ${it.card&&it.card.name?it.card.name:''} ${it.targetId||''}`.toLowerCase();return qTerms.every((t)=>hay.includes(t));}):allItems;if(qTerms.length&&!titleMatch&&!matchedItems.length)continue;rows.push({col:c,det,itemCount,displayItems:(qTerms.length&&matchedItems.length)?matchedItems:allItems,autoExpanded:Boolean(qTerms.length&&matchedItems.length),});}
if(cntBar){cntBar.textContent=q||state.colOnlyEmpty?`筛选出 ${rows.length} / ${state.collections.length} 个收藏夹${state.colManageLoadingAll?'（读取中...）':''}`:`共 ${state.collections.length} 个收藏夹${state.colManageLoadingAll?'（正在并发读取明细...）':''}`;}
if(!rows.length){box.innerHTML=`<div class="rbh-empty" style="padding:18px 10px;">${state.collections.length?'没有匹配的收藏夹':'暂无官方收藏夹，可在上方新增或点「刷新全部」。'}</div>`;return;}
box.innerHTML=rows.map(({col:c,itemCount,displayItems,autoExpanded})=>{const isOpen=autoExpanded||state.expandedColIds.has(c._id);const isLoading=state.loadingColIds.has(c._id);const pillCls=itemCount===0?'main-m':'ice';return`
        <div class="rbh-col-acc-row">
          <div class="rbh-col-acc-head" data-cm-exp="${escHtml(c._id)}">
            <div class="rbh-col-acc-left">
              <span style="color:#6E94C4;display:inline-flex;flex:0 0 auto;">${isOpen?ico('chevDown'):ico('chevRight')}</span>
              <span style="color:#7A8FA8;display:inline-flex;flex:0 0 auto;" title="${c.is_public?'公开收藏夹':'私密收藏夹'}">${c.is_public?ico('globe'):ico('lock')}</span>
              <span class="rbh-line1" style="font-size:12px;font-weight:800;color:var(--oreo-title);">${highlightIceHtml(c.title,state.colSearch)}</span>
              <span class="rbh-pill ${pillCls}">${isLoading?'读取中':`${itemCount} 项`}</span>
            </div>
            <button type="button" class="rbh-col-del-solid" data-cm-del="${escHtml(c._id)}" ${state.colBusy?'disabled':''} title="删除收藏夹">${ico('trash')}<span>删除</span></button>
          </div>
          ${isOpen?`
            <div class="rbh-col-acc-items">
              ${isLoading?'<div style="font-size:10.5px;color:#557CAB;text-align:center;padding:8px;">正在读取夹内条目...</div>':(displayItems.length?displayItems.map((it)=>{const liveM=it.moment?(state.momentsMap.get(it.moment.id)||it.moment):null;const label=liveM?`${liveM.charName} · ${getMomentDisplayTitle(liveM)}`:(it.card&&it.card.name?it.card.name:it.targetId);const auText=liveM?getAuthorDisplayName(liveM.authorId,liveM.authorName):'';return`
                    <div class="rbh-col-acc-item">
                      <div style="min-width:0;flex:1;">
                        <div class="rbh-line1" style="font-weight:750;color:var(--oreo-title);">${highlightIceHtml(label,state.colSearch)}</div>
                        ${auText&&auText!=='未知作者'?`<div class="rbh-line1" style="font-size:9.5px;color:var(--oreo-muted);">${highlightIceHtml(auText,state.colSearch)}</div>`:''}
                      </div>
                      <div class="rbh-row" style="gap:4px;flex:0 0 auto;">
                        ${liveM?`<a class="rbh-jump-link secondary" href="${escHtml(buildMomentChatUrl(liveM.id,liveM.charName))}" target="_blank" rel="noopener">查看</a>`:''}
                        <button type="button" class="rbh-jump-link danger-soft" data-cm-rm="${escHtml(c._id)}|${escHtml(it.targetId)}" ${state.colBusy?'disabled':''}>移出</button>
                      </div>
                    </div>
                  `;}).join(''):'<div style="font-size:10.5px;color:var(--oreo-muted);text-align:center;padding:8px;">这个收藏夹目前是空的</div>')}
            </div>
          `:''}
        </div>
      `;}).join('');box.querySelectorAll('[data-cm-exp]').forEach((head)=>{head.onclick=(e)=>{if(e.target.closest('[data-cm-del]'))return;const cid=head.dataset.cmExp;if(state.expandedColIds.has(cid)){state.expandedColIds.delete(cid);renderColManageListOnly();}else{state.expandedColIds.add(cid);renderColManageListOnly();if(!state.collectionDetailMap.has(cid)){void loadCollectionDetail(cid,false).then(()=>renderColManageListOnly());}}};});box.querySelectorAll('[data-cm-del]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const col=state.collections.find((x)=>x._id===b.dataset.cmDel);if(col)void deleteCollectionWithConfirm(col);};});box.querySelectorAll('[data-cm-rm]').forEach((b)=>{b.onclick=()=>{const[cid,tid]=b.dataset.cmRm.split('|');const col=state.collections.find((x)=>x._id===cid);const det=state.collectionDetailMap.get(cid);const hit=det&&det.items.find((x)=>x.targetId===tid);if(col&&hit)void removeItemFromCollectionAction(col,hit);};});}
function renderArchivesView(){listEl.classList.remove('is-home');controlsEl.innerHTML=`
      <div class="rbh-tip-text">
        <div>聚拢消息中心历史对话，支持官方改名（留空恢复默认）、阅读预览与双版导出。</div>
        <div style="color:#B85265;font-weight:700;margin-top:2px;">改名或删除会同步修改 Rubii 账号数据，请谨慎操作。</div>
      </div>
      <div class="rbh-btn-row">
        <button type="button" class="rbh-btn primary flex1" id="ar-sync" ${state.archiveBusy?'disabled':''} title="拉取消息中心全部历史会话">${ico('refresh')}<span>${state.archiveBusy?'同步对话中...':`同步全部对话 (${state.sessions.length})`}</span></button>
      </div>
      <div class="rbh-row between" style="gap:5px;">
        <div class="rbh-tabs" style="gap:4px;">
          <button type="button" class="rbh-tab ${state.archiveViewMode==='all'?'active':''}" data-av="all" title="直接平铺展示所有独立对话" style="padding:3.5px 10px;font-size:10.5px;">全部</button>
          <button type="button" class="rbh-tab ${state.archiveViewMode==='character'?'active':''}" data-av="character" title="按角色收纳并二级展示各时刻" style="padding:3.5px 10px;font-size:10.5px;">按角色查看</button>
          <button type="button" class="rbh-tab ${state.archiveViewMode==='moment'?'active':''}" data-av="moment" title="按时刻收纳历史对话" style="padding:3.5px 10px;font-size:10.5px;">按时刻查看</button>
        </div>
        <select class="rbh-select" id="ar-sort" title="选择对话排序方式" style="max-width:108px;height:26px;font-size:10.5px;padding:0 8px;">
          <option value="recent" ${state.archiveSort==='recent'?'selected':''}>最近在聊</option>
          <option value="oldest" ${state.archiveSort==='oldest'?'selected':''}>最久未聊</option>
          <option value="rounds" ${state.archiveSort==='rounds'?'selected':''}>总轮数最多</option>
        </select>
      </div>
      <input type="text" class="rbh-input" id="ar-search" placeholder="搜角色名、时刻名、备注名或对话片段..." value="${escHtml(state.archiveSearch)}">
    `;controlsEl.querySelector('#ar-sync').onclick=()=>void syncAllArchivesHistory();controlsEl.querySelectorAll('[data-av]').forEach((b)=>{b.onclick=()=>{state.archiveViewMode=b.dataset.av;state.archiveExpandedKey='';renderAll();};});controlsEl.querySelector('#ar-sort').onchange=(e)=>{state.archiveSort=e.target.value;renderArchivesListOnly();};controlsEl.querySelector('#ar-search').oninput=(e)=>{state.archiveSearch=e.target.value;renderArchivesListOnly();};renderArchivesListOnly();}
function renderArchiveSessionRowHtml(s,idx,isCurrentChat=false){const nameLabel=s.customTitle||(idx===0?`最新对话 · ${formatDateTimeShort(s.lastResponseTs||s.lastResponseAt)}`:`历史对话 · ${formatDateTimeShort(s.lastResponseTs||s.lastResponseAt)}`);return`
      <div class="rbh-subitem ${isCurrentChat||idx===0?'is-main':''}">
        <div class="rbh-row between" style="gap:6px;">
          <span style="font-weight:750;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escHtml(nameLabel)}">${escHtml(nameLabel)}</span>
          <div class="rbh-row" style="gap:3px;flex:0 0 auto;">
            ${isCurrentChat?'<span class="rbh-pill active-chat">当前在聊</span>':''}
            ${s.isTop?'<span class="rbh-pill main-m">置顶</span>':''}
            <span class="rbh-pill ice">${s.roundCount} 轮</span>
          </div>
        </div>
        ${s.lastQuery?`<div style="font-size:10px;color:var(--oreo-muted);">${escHtml(cleanPlainSummary(s.lastQuery,58))}</div>`:''}
        <div class="rbh-row" style="gap:4px;">
          <a class="rbh-jump-link" href="${escHtml(buildMomentChatUrl(s.momentId,s.characterName,s.sessionId))}" target="_blank" rel="noopener" title="在新标签页继续这条对话">${ico('link')}<span>去聊</span></a>
          <button type="button" class="rbh-jump-link secondary" data-ar-pv="${escHtml(s.sessionId)}" title="阅读预览与隐藏/折叠整理">${ico('eye')}<span>预览</span></button>
          <button type="button" class="rbh-jump-link secondary" data-ar-ren="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="修改对话名称（留空恢复默认）">${ico('edit')}<span>改名</span></button>
          <button type="button" class="rbh-jump-link secondary" data-ar-exp-txt="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="快速导出纯净版TXT">${ico('download')}<span>导出</span></button>
          <button type="button" class="rbh-jump-link danger-soft" data-ar-del="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="删除该条历史对话" aria-label="删除对话" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
        </div>
      </div>
    `;}
function renderArchivesListOnly(){const prevScrollTop=listEl?listEl.scrollTop:0;if(!state.sessions.length){listEl.innerHTML='<div class="rbh-empty">暂无历史对话缓存。<br>点击上方<b>「同步全部对话」</b>拉取消息中心的所有会话记录。</div>';return;}
const q=String(state.archiveSearch||'').trim().toLowerCase();const terms=q?q.split(/\s+/).filter(Boolean):[];const sessLookup=new Map(state.sessions.map((s)=>[s.sessionId,s]));const activeCtx=getActiveChatContext();let activeResolvedSid=activeCtx&&activeCtx.sessionId?activeCtx.sessionId:'';if(!activeResolvedSid&&activeCtx&&activeCtx.momentId){const sameM=state.sessions.filter((s)=>s.momentId===activeCtx.momentId).sort((a,b)=>(b.lastResponseTs||0)-(a.lastResponseTs||0));if(sameM.length)activeResolvedSid=sameM[0].sessionId;}
const isActiveSess=(s)=>Boolean(activeCtx&&s&&((activeResolvedSid&&s.sessionId===activeResolvedSid)||(!activeResolvedSid&&activeCtx.momentId&&s.momentId===activeCtx.momentId)));const isActiveMomentGrp=(mg)=>Boolean(activeCtx&&mg&&((activeCtx.momentId&&mg.momentId===activeCtx.momentId)||(mg.sessions&&mg.sessions.some(isActiveSess))));const isActiveCharGrp=(cg)=>Boolean(activeCtx&&cg&&((activeCtx.characterId&&cg.characterId===activeCtx.characterId)||[...cg.momentsMap.values()].some(isActiveMomentGrp)));const sortSessions=(arr)=>{arr.sort((a,b)=>{const aa=isActiveSess(a)?1:0;const ba=isActiveSess(b)?1:0;if(aa!==ba)return ba-aa;if(state.archiveSort==='oldest')return(a.lastResponseTs||0)-(b.lastResponseTs||0);if(state.archiveSort==='rounds')return(b.roundCount||0)-(a.roundCount||0)||(b.lastResponseTs||0)-(a.lastResponseTs||0);return(b.lastResponseTs||0)-(a.lastResponseTs||0);});return arr;};const matchesQuery=(hay)=>!terms.length||terms.every((t)=>hay.includes(t));if(state.archiveViewMode==='all'){const flatList=sortSessions(state.sessions.filter((s)=>{const hay=`${s.characterName} ${s.title} ${s.customTitle} ${s.lastQuery} ${getAuthorDisplayName(s.authorId,'')}`.toLowerCase();return matchesQuery(hay);}));if(!flatList.length){listEl.innerHTML='<div class="rbh-empty">当前搜索条件下没有匹配的历史对话。</div>';return;}
const shown=flatList.slice(0,220);listEl.innerHTML=shown.map((s)=>{const isCur=isActiveSess(s);const isRef=state.archiveRefreshingKeys.has(`s:${s.sessionId}`);const subTitle=s.customTitle?`${s.customTitle} · ${s.title||''}`:(s.title||'历史对话');return`
          <div class="rbh-card ${isCur?'is-active-chat':''}">
            <div class="rbh-card-head">
              ${renderAvatarHtml(s.avatarUrl,s.characterName)}
              <div class="rbh-card-body">
                <div class="rbh-row between" style="flex-wrap:nowrap;gap:4px;">
                  <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                    <span class="rbh-card-title rbh-line1">${escHtml(s.characterName)}</span>
                    ${isCur?'<span class="rbh-pill active-chat">当前在聊</span>':''}
                  </div>
                  <div class="rbh-row" style="gap:4px;flex:0 0 auto;flex-wrap:nowrap;">
                    ${s.isTop?'<span class="rbh-pill main-m">置顶</span>':''}
                    <span class="rbh-pill ice">${s.roundCount} 轮</span>
                    <button type="button" class="rbh-ar-ref-btn ${isRef?'is-spinning':''}" data-ar-ref-sess="${escHtml(s.sessionId)}" ${isRef?'disabled':''} title="刷新该条对话实时轮数" aria-label="刷新该对话">${ico('refresh')}</button>
                  </div>
                </div>
                <div class="rbh-card-sub rbh-line1" title="${escHtml(subTitle)}">${escHtml(subTitle)}</div>
                <div class="rbh-card-meta">
                  <span>最近 ${escHtml(formatDateTimeShort(s.lastResponseTs||s.lastResponseAt))}</span>
                  ${s.lastQuery?`<span>· ${escHtml(cleanPlainSummary(s.lastQuery,36))}</span>`:''}
                </div>
              </div>
            </div>
            <div class="rbh-card-footer">
              <a class="rbh-jump-link" href="${escHtml(buildMomentChatUrl(s.momentId,s.characterName,s.sessionId))}" target="_blank" rel="noopener" title="在新标签页继续这条对话">${ico('link')}<span>去聊</span></a>
              <button type="button" class="rbh-jump-link secondary" data-ar-pv="${escHtml(s.sessionId)}" title="阅读预览与隐藏/折叠整理">${ico('eye')}<span>预览</span></button>
              <button type="button" class="rbh-jump-link secondary" data-ar-ren="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="修改对话名称（留空恢复默认）">${ico('edit')}<span>改名</span></button>
              <button type="button" class="rbh-jump-link secondary" data-ar-exp-txt="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="快速导出纯净版TXT">${ico('download')}<span>导出</span></button>
              <button type="button" class="rbh-jump-link danger-soft" data-ar-del="${escHtml(s.sessionId)}" ${state.archiveBusy?'disabled':''} title="删除该条历史对话" aria-label="删除对话" style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
            </div>
          </div>
        `;}).join('')+(flatList.length>220?`<div class="rbh-empty" style="padding:12px;">共 ${flatList.length} 条对话，已展示前 220 条，可使用搜索框精准定位。</div>`:'');}else{const charMap=new Map();for(const s of state.sessions){const ck=s.characterId||`cname:${s.characterName||'未命名角色'}`;if(!charMap.has(ck)){charMap.set(ck,{charKey:ck,characterId:s.characterId,characterName:s.characterName||'未命名角色',authorId:s.authorId,avatarUrl:s.avatarUrl,momentsMap:new Map(),totalSessions:0,totalRounds:0,latestTs:0,oldestTs:Infinity,});}
const cg=charMap.get(ck);cg.totalSessions++;cg.totalRounds+=Number(s.roundCount||0);if(s.lastResponseTs>cg.latestTs)cg.latestTs=s.lastResponseTs;if(s.lastResponseTs&&s.lastResponseTs<cg.oldestTs)cg.oldestTs=s.lastResponseTs;if(!cg.avatarUrl&&s.avatarUrl)cg.avatarUrl=s.avatarUrl;if(!cg.authorId&&s.authorId)cg.authorId=s.authorId;const mk=s.momentId||`sid:${s.sessionId}`;if(!cg.momentsMap.has(mk)){cg.momentsMap.set(mk,{key:mk,charKey:ck,characterId:s.characterId,characterName:cg.characterName,momentId:s.momentId,momentTitle:s.title||cg.characterName,authorId:cg.authorId,avatarUrl:cg.avatarUrl,sessions:[],totalRounds:0,latestTs:0,oldestTs:Infinity,});}
const mg=cg.momentsMap.get(mk);mg.sessions.push(s);mg.totalRounds+=Number(s.roundCount||0);if(s.lastResponseTs>mg.latestTs)mg.latestTs=s.lastResponseTs;if(s.lastResponseTs&&s.lastResponseTs<mg.oldestTs)mg.oldestTs=s.lastResponseTs;}
const sortGroups=(arr,activePred)=>{arr.sort((a,b)=>{if(activePred){const aa=activePred(a)?1:0;const ba=activePred(b)?1:0;if(aa!==ba)return ba-aa;}
if(state.archiveSort==='oldest')return(a.latestTs||0)-(b.latestTs||0);if(state.archiveSort==='rounds')return b.totalRounds-a.totalRounds||b.latestTs-a.latestTs;return b.latestTs-a.latestTs;});return arr;};if(state.archiveViewMode==='character'){const charGroups=sortGroups([...charMap.values()].filter((cg)=>{const allSess=[...cg.momentsMap.values()].flatMap((mg)=>mg.sessions);const hay=`${cg.characterName} ${[...cg.momentsMap.values()].map((mg)=>mg.momentTitle).join(' ')} ${allSess.map((s)=>`${s.customTitle} ${s.lastQuery}`).join(' ')}`.toLowerCase();return matchesQuery(hay);}),isActiveCharGrp);if(!charGroups.length){listEl.innerHTML='<div class="rbh-empty">当前搜索条件下没有匹配的历史对话。</div>';return;}
listEl.innerHTML=charGroups.map((cg)=>{const isCurChar=isActiveCharGrp(cg);const exp=state.archiveExpandedKey===cg.charKey;const isRefC=state.archiveRefreshingKeys.has(`c:${cg.charKey}`);const mList=sortGroups([...cg.momentsMap.values()],isActiveMomentGrp);const authorDisp=getAuthorDisplayName(cg.authorId,'');return`
            <div class="rbh-card ${isCurChar?'is-active-chat':''}" data-ar-box="${escHtml(cg.charKey)}">
              <div class="rbh-card-head">
                ${renderAvatarHtml(cg.avatarUrl,cg.characterName)}
                <div class="rbh-card-body">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                    <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:3px;">
                      <div style="display:flex;align-items:center;gap:5px;min-width:0;">
                        <span class="rbh-card-title rbh-line1">${escHtml(cg.characterName)}</span>
                        ${isCurChar&&!exp?'<span class="rbh-pill active-chat">当前在聊</span>':''}
                      </div>
                      <div class="rbh-card-meta">
                        ${cg.authorId?`<span>${escHtml(authorDisp)}</span><span>·</span>`:''}
                        <span>累计 ${cg.totalRounds} 轮</span>
                        <span>· 最近 ${escHtml(formatDateTimeShort(cg.latestTs))}</span>
                      </div>
                    </div>
                    <div class="rbh-ar-right-col">
                      <div class="rbh-row" style="gap:3px;flex-wrap:nowrap;">
                        <span class="rbh-pill ice">${mList.length} 时刻</span>
                        <span class="rbh-pill public">${cg.totalSessions} 对话</span>
                      </div>
                      <button type="button" class="rbh-ar-ref-btn ${isRefC?'is-spinning':''}" data-ar-ref-char="${escHtml(cg.charKey)}" ${isRefC?'disabled':''} title="刷新该角色全部时刻的对话" aria-label="刷新该角色所有时刻">${ico('refresh')}</button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="rbh-card-footer">
                <button type="button" class="rbh-jump-link ${exp?'is-solid':''}" data-ar-exp="${escHtml(cg.charKey)}">${exp?ico('chevDown'):ico('chevRight')}<span>${exp?'收起对话':`展开时刻与对话 (${cg.totalSessions})`}</span></button>
              </div>
              ${exp?`
                <div class="rbh-subbox">
                  ${mList.map((mg)=>{sortSessions(mg.sessions);return`
                      <div class="rbh-ar-moment-grp">
                        <div class="rbh-ar-moment-head">
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escHtml(mg.momentTitle)}">${escHtml(mg.momentTitle)}</span>
                          <span class="rbh-pill ice" style="flex:0 0 auto;">${mg.sessions.length} 档 · ${mg.totalRounds} 轮</span>
                        </div>
                        ${mg.sessions.map((s,idx)=>renderArchiveSessionRowHtml(s,idx,isActiveSess(s))).join('')}
                      </div>
                    `;}).join('')}
                </div>
              `:''}
            </div>
          `;}).join('');}else{const sortedChars=sortGroups([...charMap.values()],isActiveCharGrp);const orderedMoments=[];for(const cg of sortedChars){const mList=sortGroups([...cg.momentsMap.values()],isActiveMomentGrp);for(const mg of mList){const hay=`${mg.characterName} ${mg.momentTitle} ${mg.sessions.map((s)=>`${s.customTitle} ${s.lastQuery}`).join(' ')}`.toLowerCase();if(matchesQuery(hay))orderedMoments.push(mg);}}
orderedMoments.sort((a,b)=>(isActiveMomentGrp(b)?1:0)-(isActiveMomentGrp(a)?1:0));if(!orderedMoments.length){listEl.innerHTML='<div class="rbh-empty">当前搜索条件下没有匹配的历史对话。</div>';return;}
listEl.innerHTML=orderedMoments.map((mg)=>{const isCurM=isActiveMomentGrp(mg);const exp=state.archiveExpandedKey===mg.key;const isRefM=state.archiveRefreshingKeys.has(`m:${mg.key}`);sortSessions(mg.sessions);const authorDisp=getAuthorDisplayName(mg.authorId,'');return`
            <div class="rbh-card ${isCurM?'is-active-chat':''}" data-ar-box="${escHtml(mg.key)}">
              <div class="rbh-card-head">
                ${renderAvatarHtml(mg.avatarUrl,mg.characterName)}
                <div class="rbh-card-body">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                    <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:3px;">
                      <div style="display:flex;align-items:center;gap:5px;min-width:0;">
                        <span class="rbh-card-title rbh-line1">${escHtml(mg.characterName)}</span>
                        ${isCurM&&!exp?'<span class="rbh-pill active-chat">当前在聊</span>':''}
                      </div>
                      <div class="rbh-card-sub">${escHtml(mg.momentTitle)}</div>
                      <div class="rbh-card-meta">
                        ${mg.authorId?`<span>${escHtml(authorDisp)}</span><span>·</span>`:''}
                        <span>累计 ${mg.totalRounds} 轮</span>
                        <span>· 最近 ${escHtml(formatDateTimeShort(mg.latestTs))}</span>
                      </div>
                    </div>
                    <div class="rbh-ar-right-col">
                      <span class="rbh-pill public" style="flex:0 0 auto;">${mg.sessions.length} 个对话</span>
                      <button type="button" class="rbh-ar-ref-btn ${isRefM?'is-spinning':''}" data-ar-ref-moment="${escHtml(mg.key)}" ${isRefM?'disabled':''} title="刷新该时刻名下的全部对话" aria-label="刷新该时刻全部对话">${ico('refresh')}</button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="rbh-card-footer">
                <button type="button" class="rbh-jump-link ${exp?'is-solid':''}" data-ar-exp="${escHtml(mg.key)}">${exp?ico('chevDown'):ico('chevRight')}<span>${exp?'收起对话':`展开对话 (${mg.sessions.length})`}</span></button>
              </div>
              ${exp?`
                <div class="rbh-subbox">
                  ${mg.sessions.map((s,idx)=>renderArchiveSessionRowHtml(s,idx,isActiveSess(s))).join('')}
                </div>
              `:''}
            </div>
          `;}).join('');}}
if(listEl&&prevScrollTop>0)listEl.scrollTop=prevScrollTop;listEl.querySelectorAll('[data-ar-ref-sess]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const s=sessLookup.get(b.dataset.arRefSess);if(s)void refreshArchiveSingleSession(s);};});listEl.querySelectorAll('[data-ar-ref-char]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const ck=b.dataset.arRefChar;const sample=state.sessions.find((s)=>(s.characterId||`cname:${s.characterName||'未命名角色'}`)===ck);if(!sample)return;const matchChar=(s)=>(s.characterId||`cname:${s.characterName||'未命名角色'}`)===ck;void refreshArchiveSessionsBatch(`c:${ck}`,matchChar,`「${sample.characterName}」全部时刻`);};});listEl.querySelectorAll('[data-ar-ref-moment]').forEach((b)=>{b.onclick=(e)=>{e.stopPropagation();const mk=b.dataset.arRefMoment;const sample=state.sessions.find((s)=>(s.momentId||`sid:${s.sessionId}`)===mk);if(!sample)return;const matchMom=(s)=>(s.momentId||`sid:${s.sessionId}`)===mk;void refreshArchiveSessionsBatch(`m:${mk}`,matchMom,`「${sample.characterName}」该时刻`);};});listEl.querySelectorAll('[data-ar-exp]').forEach((b)=>{b.onclick=()=>{const k=b.dataset.arExp;const willOpen=state.archiveExpandedKey!==k;state.archiveExpandedKey=willOpen?k:'';renderArchivesListOnly();if(willOpen)alignAccordionTop(`[data-ar-box="${CSS.escape(k)}"]`);};});listEl.querySelectorAll('[data-ar-pv]').forEach((b)=>{b.onclick=()=>{const s=sessLookup.get(b.dataset.arPv);if(s)void openArchivePreviewModal(s);};});listEl.querySelectorAll('[data-ar-ren]').forEach((b)=>{b.onclick=()=>{const s=sessLookup.get(b.dataset.arRen);if(s)void renameArchiveSessionAction(s);};});listEl.querySelectorAll('[data-ar-exp-txt]').forEach((b)=>{b.onclick=()=>{const s=sessLookup.get(b.dataset.arExpTxt);if(s)void exportArchiveSessionTxt(s,true);};});listEl.querySelectorAll('[data-ar-del]').forEach((b)=>{b.onclick=()=>{const s=sessLookup.get(b.dataset.arDel);if(s)void deleteArchiveSessionWithConfirm(s);};});}
function renderControls(){if(!uiReady)return;if(state.view==='roles')renderRolesView();else if(state.view==='sayhi')renderSayHiView();else if(state.view==='page')renderPageView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='collections')renderCollectionsView();else if(state.view==='archives')renderArchivesView();}
function renderMainList(){if(!uiReady)return;if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesListOnly();else if(state.view==='sayhi')renderSayHiListOnly();else if(state.view==='page')renderPageListOnly();else if(state.view==='collections')renderCollectionsBodyOnly();else if(state.view==='archives')renderArchivesListOnly();}
function renderAll(){if(!uiReady)return;renderHeader();renderUpdateBanner();syncBackgroundUI();if(state.view==='home')renderHomeView();else if(state.view==='accounts')renderAccountsView();else if(state.view==='roles')renderRolesView();else if(state.view==='sayhi')renderSayHiView();else if(state.view==='page')renderPageView();else if(state.view==='collections')renderCollectionsView();else if(state.view==='archives')renderArchivesView();}
function openPanelAnimated(){if(!panel)return;panel.hidden=false;panel.classList.add('is-closing');void panel.offsetWidth;panel.classList.remove('is-closing');if(state.view==='sayhi'&&state.authorsMap.size>0&&!state.authorAutoSyncRunning&&!state.scanning&&!state.sayHiRunning){void syncAuthorsLatestBatch('auto');}
if(state.view==='archives'&&getActiveChatContext()){void refreshCurrentActiveChatSession({showBubble:false,preferLight:true});}
try{const shown=W.sessionStorage.getItem(TEST_NOTICE_SESSION_KEY);if(!shown&&state.view==='home'&&!hasActiveBackgroundTask()){W.sessionStorage.setItem(TEST_NOTICE_SESSION_KEY,'1');setStatus(`当前为测试版本（${DISPLAY_VERSION}），如遇问题欢迎通过底栏邮箱反馈`,'warn',3000,{isTestNotice:true});}}catch(_){}}
function closePanelAnimated(){if(!panel||panel.hidden)return;if(hasActiveBackgroundTask()){showPortalToast('任务正在后台继续运行（请勿刷新页面），点侧边条可随时查看','ok');}
panel.classList.add('is-closing');setTimeout(()=>{if(panel&&panel.classList.contains('is-closing')){panel.hidden=true;panel.classList.remove('is-closing');}},420);}
function mountUI(){if(document.getElementById('rbh-host'))return;try{const savedRemind=W.localStorage.getItem('rbh_round_remind_v1');if(savedRemind==='0')state.roundRemindEnabled=false;else state.roundRemindEnabled=true;}catch(_){}
host=document.createElement('div');host.id='rbh-host';host.dataset.eeSign=getOrigBuildTag();host.style.cssText='all:initial;position:fixed;z-index:2147483640;top:0;left:0;width:0;height:0;';document.documentElement.appendChild(host);shadow=host.attachShadow({mode:'open'});const styleEl=document.createElement('style');styleEl.textContent=STYLE_CSS;shadow.appendChild(styleEl);fab=document.createElement('div');fab.id='rbh-fab';fab.title='Rubii小助手ᗜ×ᗜ（可拖动，靠边自动吸附）';shadow.appendChild(fab);panel=document.createElement('div');panel.id='rbh-panel';panel.hidden=true;panel.innerHTML=`
      <div class="rbh-header" id="rbh-drag-bar">
        <div class="rbh-title-box" id="rbh-header-title"></div>
        <div class="rbh-head-actions">
          <button type="button" class="rbh-icon-btn" id="rbh-btn-guide" title="查看当前页面使用说明" aria-label="使用说明">使用说明</button>
          <button type="button" class="rbh-icon-btn" id="rbh-btn-export" title="导出角色与时刻目录文件" aria-label="导出角色">导出角色</button>
          <button type="button" class="rbh-icon-btn sq" id="rbh-btn-size" title="循环切换窗口大小（紧凑小窗 / 展开视图 / 标准尺寸）" aria-label="切换窗口大小">${ico('resize')}</button>
          <button type="button" class="rbh-close" id="rbh-btn-close" title="收起面板（后台任务不受影响）" aria-label="关闭">${ico('close')}</button>
        </div>
      </div>
      <div class="rbh-status-wrap is-hidden" id="rbh-status-wrap">
        <div class="rbh-status-line" id="rbh-status-line">
          <span class="rbh-status-astro" id="rbh-status-astro" hidden title="5 秒后自动收起（悬停可暂停）" aria-hidden="true">
            <svg viewBox="0 0 28 28">
              <g class="rbh-status-astro-outer">
                <circle cx="14" cy="14" r="11.8" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="1.8 2.1" opacity="0.68"/>
                <path d="M14,0.8 L14.85,2.1 L14,3.4 L13.15,2.1 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <path d="M14,24.6 L14.85,25.9 L14,27.2 L13.15,25.9 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <circle cx="25.8" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
                <circle cx="2.2" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
              </g>
              <circle cx="14" cy="14" r="8.2" fill="rgba(255,255,255,0.68)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.25"/>
              <circle class="rbh-status-astro-ring" cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="51.52" stroke-dashoffset="0" transform="rotate(-90 14 14)"/>
            </svg>
            <span class="rbh-status-astro-num">5</span>
          </span>
          <span class="rbh-status-text" id="rbh-status-text">准备就绪</span>
        </div>
        <div class="rbh-progress-track" id="rbh-progress-track" hidden>
          <div class="rbh-progress-fill" id="rbh-progress-fill"><span class="rbh-progress-star">${ico('miniStar')}</span></div>
        </div>
        <div class="rbh-bg-hint is-hidden" id="rbh-bg-hint">
          <span>支持后台运行：点右上角 <b style="color:#D24D61;">×</b> 收起或返回其他页面不影响任务（请勿刷新网页）</span>
          <span class="rbh-bg-hint-astro" id="rbh-bg-hint-astro" title="3 秒后收起（悬停可暂停）" aria-hidden="true">
            <svg viewBox="0 0 28 28">
              <g class="rbh-status-astro-outer">
                <circle cx="14" cy="14" r="11.8" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="1.8 2.1" opacity="0.68"/>
                <path d="M14,0.8 L14.85,2.1 L14,3.4 L13.15,2.1 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <path d="M14,24.6 L14.85,25.9 L14,27.2 L13.15,25.9 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
              </g>
              <circle cx="14" cy="14" r="8.2" fill="rgba(255,255,255,0.68)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.25"/>
              <circle class="rbh-bg-hint-ring" cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="51.52" stroke-dashoffset="0" transform="rotate(-90 14 14)"/>
            </svg>
            <span class="rbh-bg-hint-num">3</span>
          </span>
        </div>
      </div>
      <div class="rbh-sayhi-banner is-hidden" id="rbh-sayhi-banner">
        <div class="rbh-sayhi-banner-row">
          <span class="rbh-status-astro" id="rbh-shb-astro" title="5 秒后自动收起（悬停/触摸可暂停）" aria-hidden="true">
            <svg viewBox="0 0 28 28">
              <g class="rbh-status-astro-outer">
                <circle cx="14" cy="14" r="11.8" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="1.8 2.1" opacity="0.68"/>
                <path d="M14,0.8 L14.85,2.1 L14,3.4 L13.15,2.1 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <path d="M14,24.6 L14.85,25.9 L14,27.2 L13.15,25.9 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <circle cx="25.8" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
                <circle cx="2.2" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
              </g>
              <circle cx="14" cy="14" r="8.2" fill="rgba(255,255,255,0.68)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.25"/>
              <circle class="rbh-shb-ring" cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="51.52" stroke-dashoffset="0" transform="rotate(-90 14 14)"/>
            </svg>
            <span class="rbh-status-astro-num" id="rbh-shb-num">5</span>
          </span>
          <div class="rbh-sayhi-banner-body">
            <div>1. <span class="rbh-sayhi-notice-hi">支持作者置顶（跨账号共享）</span>，每次打开自动优先拉取置顶作者最新页（关注总作者 &lt;5 时拉全部）。</div>
            <div>2. <span class="rbh-sayhi-notice-hi">新作品自动排最前并标红点</span>。</div>
            <div>3. 一键打招呼逐条等完整回复结束再发下一条，纯只读不改收藏状态。</div>
          </div>
          <button type="button" class="rbh-shb-close" id="rbh-shb-close" title="关闭提示" aria-label="关闭提示">${ico('close')}</button>
        </div>
      </div>
      <div class="rbh-update-banner" id="rbh-update-banner" hidden></div>
      <div class="rbh-controls" id="rbh-controls"></div>
      <div class="rbh-list" id="rbh-list"></div>
      <div id="rbh-toast"></div>
      <div class="rbh-inpanel-mask" id="rbh-inpanel-mask" hidden></div>
      <div class="rbh-resize" id="rbh-resize"></div>
    `;shadow.appendChild(panel);headerTitleEl=panel.querySelector('#rbh-header-title');updateBannerEl=panel.querySelector('#rbh-update-banner');statusWrapEl=panel.querySelector('#rbh-status-wrap');statusLineEl=panel.querySelector('#rbh-status-line');statusAstroEl=panel.querySelector('#rbh-status-astro');statusTextEl=panel.querySelector('#rbh-status-text');progressTrackEl=panel.querySelector('#rbh-progress-track');progressFillEl=panel.querySelector('#rbh-progress-fill');bgHintEl=panel.querySelector('#rbh-bg-hint');bgHintAstroEl=panel.querySelector('#rbh-bg-hint-astro');sayHiBannerEl=panel.querySelector('#rbh-sayhi-banner');controlsEl=panel.querySelector('#rbh-controls');listEl=panel.querySelector('#rbh-list');toastEl=panel.querySelector('#rbh-toast');statusWrapEl.addEventListener('mouseenter',()=>{if(statusAstroRaf){statusAstroPaused=true;statusWrapEl.classList.add('is-paused');}});statusWrapEl.addEventListener('mouseleave',()=>{if(statusAstroPaused){statusAstroPaused=false;statusAstroLastTick=performance.now();statusWrapEl.classList.remove('is-paused');}});bgHintEl.addEventListener('mouseenter',()=>{if(bgHintRaf){bgHintPaused=true;bgHintEl.classList.add('is-paused');}});bgHintEl.addEventListener('mouseleave',()=>{if(bgHintPaused){bgHintPaused=false;bgHintLastTick=performance.now();bgHintEl.classList.remove('is-paused');}});if(sayHiBannerEl){const setShbPause=(p)=>{if(!sayHiBannerRaf)return;sayHiBannerPaused=p;sayHiBannerLastTick=performance.now();sayHiBannerEl.classList.toggle('is-paused',p);};sayHiBannerEl.addEventListener('mouseenter',()=>setShbPause(true));sayHiBannerEl.addEventListener('mouseleave',()=>setShbPause(false));sayHiBannerEl.addEventListener('touchstart',()=>setShbPause(true),{passive:true});sayHiBannerEl.addEventListener('touchend',()=>setShbPause(false),{passive:true});sayHiBannerEl.addEventListener('touchcancel',()=>setShbPause(false),{passive:true});sayHiBannerEl.querySelector('#rbh-shb-close')?.addEventListener('click',()=>hideSayHiEntryBanner());}
['keydown','keyup','keypress'].forEach((evName)=>{panel.addEventListener(evName,(e)=>{e.stopPropagation();},false);});panel.querySelector('#rbh-btn-guide').onclick=()=>openGuideModal();panel.querySelector('#rbh-btn-export').onclick=()=>openExportModal();panel.querySelector('#rbh-btn-close').onclick=()=>closePanelAnimated();const PANEL_RECT_KEY='rbh_panel_rect_v1';let panelSizePresetIdx=0;const savePanelRect=(panelEl)=>{try{const r=panelEl.getBoundingClientRect();if(r.width>100&&r.height>100){W.localStorage.setItem(PANEL_RECT_KEY,JSON.stringify({preset:panelSizePresetIdx,w:Math.round(r.width),h:Math.round(r.height),left:Math.round(r.left),top:Math.round(r.top),}));}}catch(_){}};const restorePanelRect=(panelEl)=>{try{const saved=JSON.parse(W.localStorage.getItem(PANEL_RECT_KEY)||'null');if(!saved)return;panelSizePresetIdx=Number(saved.preset||0)%3;const vw=W.innerWidth;const vh=W.innerHeight;const w=saved.w>=280?Math.min(vw-12,saved.w):null;const h=saved.h>=280?Math.min(vh-16,saved.h):null;if(w)panelEl.style.width=`${w}px`;if(h)panelEl.style.height=`${h}px`;if(typeof saved.left==='number'&&Number.isFinite(saved.left)){const maxL=Math.max(4,vw-(w||300)-4);panelEl.style.left=`${Math.max(4,Math.min(maxL,saved.left))}px`;panelEl.style.right='auto';}
if(typeof saved.top==='number'&&Number.isFinite(saved.top)){const maxT=Math.max(8,vh-(h||300)-8);panelEl.style.top=`${Math.max(8,Math.min(maxT,saved.top))}px`;panelEl.style.bottom='auto';}}catch(_){}};restorePanelRect(panel);function cyclePanelSizePreset(panelEl){panelSizePresetIdx=(panelSizePresetIdx+1)%3;const vw=W.innerWidth;const vh=W.innerHeight;const isMobile=vw<=640;let w;let h;let l;let t;let label;if(panelSizePresetIdx===1){w=isMobile?Math.max(290,vw-28):376;panelEl.style.width=`${w}px`;let minCompactH=576;if(state.view==='home'){const headerH=panelEl.querySelector('.rbh-header')?.offsetHeight||40;const bannerEl=panelEl.querySelector('#rbh-update-banner');const bannerH=(bannerEl&&!bannerEl.hidden)?bannerEl.offsetHeight:0;const statusWrap=panelEl.querySelector('#rbh-status-wrap');const statusH=(statusWrap&&!statusWrap.classList.contains('is-hidden'))?statusWrap.offsetHeight:0;const homeWrap=listEl?listEl.querySelector('.rbh-home-wrap'):null;if(homeWrap){const prevMinH=homeWrap.style.minHeight;homeWrap.style.minHeight='auto';const contentH=Math.ceil(homeWrap.scrollHeight);homeWrap.style.minHeight=prevMinH;minCompactH=Math.max(minCompactH,headerH+bannerH+statusH+contentH+6);}}
h=Math.min(Math.max(minCompactH,Math.round(vh*0.64)),vh-24);l=Math.round((vw-w)/2);t=Math.max(12,Math.round(vh-h-16));label='已切换为紧凑小窗（可拖右下角自由调节）';}else if(panelSizePresetIdx===2){w=isMobile?vw-12:Math.min(620,vw-28);h=Math.round(vh*0.88);l=Math.round((vw-w)/2);t=Math.max(8,Math.round(vh*0.05));label='已切换为展开视图';}else{w=isMobile?vw-20:Math.min(460,vw-24);h=Math.min(740,Math.round(vh*0.76));l=isMobile?10:Math.max(16,vw-w-24);t=Math.max(12,Math.round(vh*0.08));label='已恢复标准尺寸';}
panelEl.style.width=`${w}px`;panelEl.style.height=`${h}px`;panelEl.style.left=`${l}px`;panelEl.style.top=`${t}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';savePanelRect(panelEl);showToast(label,'ok');}
panel.querySelector('#rbh-btn-size').onclick=()=>cyclePanelSizePreset(panel);const FAB_POS_KEY='rbh_fab_dock_pos_v1';const setFabVisual=(mode,side)=>{fab.classList.remove('is-ball','is-bar','is-left-bar','is-right-bar');if(mode==='bar'){fab.classList.add('is-bar',side==='left'?'is-left-bar':'is-right-bar');fab.style.borderRadius=side==='left'?'0 18px 18px 0':'18px 0 0 18px';fab.innerHTML='<span class="rbh-fab-icon"><span class="rbh-fab-thread"><span class="rbh-fab-diamond is-top"></span><span class="rbh-fab-diamond is-mid"></span><span class="rbh-fab-diamond is-bot"></span></span></span>';}else{fab.classList.add('is-ball');fab.style.borderRadius='50%';fab.innerHTML=`<span class="rbh-fab-icon">${ico('starBadge')}</span>`;}};const saveFabPos=()=>{try{const r=fab.getBoundingClientRect();const isBar=fab.classList.contains('is-bar');const side=r.left+r.width/2<W.innerWidth/2?'left':'right';W.localStorage.setItem(FAB_POS_KEY,JSON.stringify({mode:isBar?'bar':'ball',side,top:Math.round(r.top),left:Math.round(r.left)}));}catch(_){}};const snapFabToEdge=(side,topPx,persist=true)=>{setFabVisual('bar',side);const clampedTop=Math.max(12,Math.min(W.innerHeight-110,Number(topPx)||Math.round(W.innerHeight*0.42)));fab.style.top=`${clampedTop}px`;fab.style.bottom='auto';if(side==='left'){fab.style.left='-16px';fab.style.right='auto';}
else{fab.style.left='auto';fab.style.right='-16px';}
if(persist)saveFabPos();};(()=>{let saved=null;try{saved=JSON.parse(W.localStorage.getItem(FAB_POS_KEY)||'null');}catch(_){}
if(!saved||saved.mode!=='ball'){snapFabToEdge(saved&&saved.side==='left'?'left':'right',saved?saved.top:Math.round(W.innerHeight*0.42),false);}else{setFabVisual('ball','right');fab.style.left=`${Math.max(6,Math.min(W.innerWidth-52,Number(saved.left)||W.innerWidth-60))}px`;fab.style.top=`${Math.max(12,Math.min(W.innerHeight-58,Number(saved.top)||Math.round(W.innerHeight*0.42)))}px`;}
let dragging=false;let moved=false;let sx=0;let sy=0;let initL=0;let initT=0;fab.addEventListener('pointerdown',(e)=>{e.preventDefault();dragging=true;moved=false;sx=e.clientX;sy=e.clientY;const r=fab.getBoundingClientRect();initL=r.left;initT=r.top;try{fab.setPointerCapture(e.pointerId);}catch(_){}});fab.addEventListener('pointermove',(e)=>{if(!dragging)return;const dx=e.clientX-sx;const dy=e.clientY-sy;if(!moved&&Math.abs(dx)<5&&Math.abs(dy)<5)return;if(!moved)setFabVisual('ball','right');moved=true;fab.style.left=`${Math.max(0,Math.min(W.innerWidth-46,initL+dx))}px`;fab.style.top=`${Math.max(8,Math.min(W.innerHeight-54,initT+dy))}px`;fab.style.right='auto';fab.style.bottom='auto';});const finish=(e)=>{if(!dragging)return;dragging=false;try{fab.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){if(panel.hidden){if(!W.localStorage.getItem(PANEL_RECT_KEY)&&W.innerWidth>640){const r=fab.getBoundingClientRect();const onLeft=r.left+r.width/2<W.innerWidth/2;panel.style.left=onLeft?'26px':'auto';panel.style.right=onLeft?'auto':'26px';}
scanStoredAuth();renderAll();openPanelAnimated();if(!state.currentUser)void syncCurrentUserSnapshot(true);void checkForScriptUpdate(false);}else{closePanelAnimated();}
return;}
const r=fab.getBoundingClientRect();if(r.left<46)snapFabToEdge('left',r.top,true);else if(W.innerWidth-r.right<46)snapFabToEdge('right',r.top,true);else{setFabVisual('ball','right');saveFabPos();}};fab.addEventListener('pointerup',finish);fab.addEventListener('pointercancel',finish);W.addEventListener('resize',()=>{const r=fab.getBoundingClientRect();if(fab.classList.contains('is-bar'))snapFabToEdge(r.left+r.width/2<W.innerWidth/2?'left':'right',r.top,false);});})();(()=>{const bar=panel.querySelector('#rbh-drag-bar');let drag=false;let sx=0;let sy=0;let initL=0;let initT=0;bar.addEventListener('pointerdown',(e)=>{if(e.target.closest('button'))return;drag=true;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();initL=r.left;initT=r.top;try{bar.setPointerCapture(e.pointerId);}catch(_){}});bar.addEventListener('pointermove',(e)=>{if(!drag)return;panel.style.left=`${Math.max(4,Math.min(W.innerWidth-panel.offsetWidth-4,initL+(e.clientX-sx)))}px`;panel.style.top=`${Math.max(4,Math.min(W.innerHeight-60,initT+(e.clientY-sy)))}px`;panel.style.right='auto';panel.style.bottom='auto';});const stopDrag=()=>{if(drag){drag=false;savePanelRect(panel);}};bar.addEventListener('pointerup',stopDrag);bar.addEventListener('pointercancel',stopDrag);})();(()=>{const handle=panel.querySelector('#rbh-resize');let resizing=false;let sx=0;let sy=0;let initW=0;let initH=0;handle.addEventListener('pointerdown',(e)=>{e.preventDefault();resizing=true;sx=e.clientX;sy=e.clientY;const r=panel.getBoundingClientRect();initW=r.width;initH=r.height;try{handle.setPointerCapture(e.pointerId);}catch(_){}});handle.addEventListener('pointermove',(e)=>{if(!resizing)return;const maxW=Math.max(280,W.innerWidth-8);const maxH=Math.max(280,W.innerHeight-12);panel.style.width=`${Math.max(280,Math.min(maxW,initW+(e.clientX-sx)))}px`;panel.style.height=`${Math.max(280,Math.min(maxH,initH+(e.clientY-sy)))}px`;});const stopRes=()=>{if(resizing){resizing=false;savePanelRect(panel);}};handle.addEventListener('pointerup',stopRes);handle.addEventListener('pointercancel',stopRes);})();uiReady=true;while(pendingPageCaptures.length){const item=pendingPageCaptures.shift();onCapturedPageMoments(item.rows,item.replace);}
void loadAccountVault().then(()=>loadCachedDataForAccount()).then(()=>{renderAll();void syncCurrentUserSnapshot(true);installChatRouteWatcher();});}
function boot(){if(document.body||document.documentElement)mountUI();else document.addEventListener('DOMContentLoaded',mountUI,{once:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();})();

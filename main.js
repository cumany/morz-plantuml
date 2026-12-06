// Morz 官方插件：PlantUML 本地渲染（B-290）。
// 用 plantuml-rs@0.5.7 的 wasm（MIT，https://github.com/bjornharrtell/plantuml-rs）
// 把 ```plantuml fence 渲染成 SVG：无 Java、无 Graphviz、无网络（首次下载资产除外）。
//
// 资产策略（下载即代码，见 docs/plans/plugin-binary-assets.md §三）：
//   1. wasm 随本插件 release 附件发布（release.yml 从 npm 包提取并核对 sha256）；
//   2. 发布前的开发期来源：jsdelivr npm 镜像（同一 pin 版本）。
//   首次使用按资产链下载 → sha256 校验（不过不落盘、不实例化）→ 存插件存储缓存。
// 升级 wasm 版本：同步改 VERSION / WASM_SHA256 / ASSETS / GLUE（缓存 key 带版本，自动失效）。
const VERSION = "0.5.7";

// 语言解析：activate 时接上宿主 ctx.i18n；旧宿主/单测默认中文
let tr = (key, en, zh) => zh;
// 渲染样式。暗色用 .theme-dark 祖先选择器而不是 JS 类：编辑器（html.theme-dark）、
// 导出 HTML/PDF（body.theme-dark，勾选跟随主题且为暗色时）、全屏查看器（画布继承
// 此标记）三处自动一致，切主题无需重新渲染。
const PLUGIN_CSS = [
  // 居中：容器占满行宽、内容水平居中
  ".morz-plantuml { display:flex; justify-content:center; max-width:100%; }",
  ".morz-plantuml svg { background: transparent !important; max-width:100%; height:auto; }",
  // 暗色：反色 + 色相回正（drawio 官方暗色模式同款原理）
  ".theme-dark .morz-plantuml svg { filter: invert(1) hue-rotate(180deg); }",
  // 引擎下载/初始化期间的占位（慢网络下几 MB 要几十秒，没有反馈容易被当成坏了）
  ".morz-diagram-loading { display:flex; align-items:center; justify-content:center; gap:8px; padding:20px 12px; font-size:12px; color:var(--ui-muted, #8a8f98); text-align:center; }",
  ".morz-diagram-loading::before { content:''; width:13px; height:13px; flex:none; border:2px solid currentColor; border-top-color:transparent; border-radius:50%; animation: morz-diagram-spin .8s linear infinite; }",
  "@keyframes morz-diagram-spin { to { transform: rotate(360deg); } }",
].join("\n");
const WASM_SHA256 = "4b21e6f81974bb6b4ef287cd1a4cb824488d527fa4f246459f90eb86aa65e974";
const ASSETS = [
  "https://github.com/cumany/morz-plantuml/releases/download/v1.0.0/plantuml_wasm_bg.wasm",
  // unpkg 比 jsDelivr 快一个数量级（实测 307KB/s vs 42KB/s）；两个都保留，
  // 某条线路慢或不通时自动落到下一条。
  "https://unpkg.com/plantuml-rs@0.5.7/dist/web/plantuml_wasm_bg.wasm",
  "https://cdn.jsdelivr.net/npm/plantuml-rs@0.5.7/dist/web/plantuml_wasm_bg.wasm",
];
// wasm-bindgen 的 ESM glue（dist/web/plantuml_wasm.js 原文，9KB）。
// 只走 initSync({module}) 路径，不触它的默认 fetch（import.meta.url）分支。
const GLUE = "/* @ts-self-types=\"./plantuml_wasm.d.ts\" */\n\n/**\n * Routes `log` output to the browser console. Safe to call more than once.\n */\nexport function init_logging() {\n    wasm.init_logging();\n}\n\n/**\n * Renders the first diagram in `source` to SVG.\n * @param {string} source\n * @returns {string}\n */\nexport function render(source) {\n    let deferred3_0;\n    let deferred3_1;\n    try {\n        const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;\n        const ptr0 = passStringToWasm0(source, wasm.__wbindgen_export, wasm.__wbindgen_export2);\n        const len0 = WASM_VECTOR_LEN;\n        wasm.render(retptr, ptr0, len0);\n        var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);\n        var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);\n        var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);\n        var r3 = getDataViewMemory0().getInt32(retptr + 4 * 3, true);\n        var ptr2 = r0;\n        var len2 = r1;\n        if (r3) {\n            ptr2 = 0; len2 = 0;\n            throw takeFromExternrefTable0(r2);\n        }\n        deferred3_0 = ptr2;\n        deferred3_1 = len2;\n        return getStringFromWasm0(ptr2, len2);\n    } finally {\n        wasm.__wbindgen_add_to_stack_pointer(16);\n        wasm.__wbindgen_export3(deferred3_0, deferred3_1, 1);\n    }\n}\nfunction __wbg_get_imports() {\n    const import0 = {\n        __proto__: null,\n        __wbg_Error_208446807d0d1e30: function(arg0, arg1) {\n            const ret = Error(getStringFromWasm0(arg0, arg1));\n            return ret;\n        },\n        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {\n            throw new Error(getStringFromWasm0(arg0, arg1));\n        },\n        __wbg_debug_29e5044b8c3730bb: function(arg0) {\n            console.debug(arg0);\n        },\n        __wbg_error_d1fc0193610e0e39: function(arg0) {\n            console.error(arg0);\n        },\n        __wbg_info_ef9e889444913d2f: function(arg0) {\n            console.info(arg0);\n        },\n        __wbg_log_ff86bbb34c295e21: function(arg0) {\n            console.log(arg0);\n        },\n        __wbg_warn_228ff2257384d295: function(arg0) {\n            console.warn(arg0);\n        },\n        __wbindgen_generic_0000000000000001: function(arg0, arg1) {\n            // Cast intrinsic for `Ref(String) -> Externref`.\n            const ret = getStringFromWasm0(arg0, arg1);\n            return ret;\n        },\n        __wbindgen_init_externref_table: function() {\n            const table = wasm.__wbindgen_externrefs;\n            table.set(0, undefined);\n            table.set(1024, undefined);\n            table.set(1025, null);\n            table.set(1026, true);\n            table.set(1027, false);\n        },\n    };\n    return {\n        __proto__: null,\n        \"./plantuml_wasm_bg.js\": import0,\n    };\n}\n\nlet cachedDataViewMemory0 = null;\nfunction getDataViewMemory0() {\n    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {\n        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);\n    }\n    return cachedDataViewMemory0;\n}\n\nfunction getStringFromWasm0(ptr, len) {\n    ptr = ptr >>> 0;\n    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));\n}\n\nlet cachedUint8ArrayMemory0 = null;\nfunction getUint8ArrayMemory0() {\n    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {\n        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);\n    }\n    return cachedUint8ArrayMemory0;\n}\n\nfunction passStringToWasm0(arg, malloc, realloc) {\n    if (realloc === undefined) {\n        const buf = cachedTextEncoder.encode(arg);\n        const ptr = malloc(buf.length, 1) >>> 0;\n        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);\n        WASM_VECTOR_LEN = buf.length;\n        return ptr;\n    }\n\n    let len = arg.length;\n    let ptr = malloc(len, 1) >>> 0;\n\n    const mem = getUint8ArrayMemory0();\n\n    let offset = 0;\n\n    for (; offset < len; offset++) {\n        const code = arg.charCodeAt(offset);\n        if (code > 0x7F) break;\n        mem[ptr + offset] = code;\n    }\n    if (offset !== len) {\n        if (offset !== 0) {\n            arg = arg.slice(offset);\n        }\n        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;\n        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);\n        const ret = cachedTextEncoder.encodeInto(arg, view);\n\n        offset += ret.written;\n        ptr = realloc(ptr, len, offset, 1) >>> 0;\n    }\n\n    WASM_VECTOR_LEN = offset;\n    return ptr;\n}\n\nfunction takeFromExternrefTable0(idx) {\n    const value = wasm.__wbindgen_externrefs.get(idx);\n    wasm.__wbindgen_export4(idx);\n    return value;\n}\n\nlet cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });\ncachedTextDecoder.decode();\nconst MAX_SAFARI_DECODE_BYTES = 2146435072;\nlet numBytesDecoded = 0;\nfunction decodeText(bytes) {\n    numBytesDecoded += bytes.length;\n    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {\n        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });\n        cachedTextDecoder.decode();\n        numBytesDecoded = bytes.length;\n    }\n    return cachedTextDecoder.decode(bytes);\n}\n\nconst cachedTextEncoder = new TextEncoder();\n\nif (!('encodeInto' in cachedTextEncoder)) {\n    cachedTextEncoder.encodeInto = function (arg, view) {\n        const buf = cachedTextEncoder.encode(arg);\n        view.set(buf);\n        return {\n            read: arg.length,\n            written: buf.length\n        };\n    };\n}\n\nlet WASM_VECTOR_LEN = 0;\n\nlet wasmModule, wasmInstance, wasm;\nfunction __wbg_finalize_init(instance, module) {\n    wasmInstance = instance;\n    wasm = instance.exports;\n    wasmModule = module;\n    cachedDataViewMemory0 = null;\n    cachedUint8ArrayMemory0 = null;\n    wasm.__wbindgen_start();\n    return wasm;\n}\n\nasync function __wbg_load(module, imports) {\n    if (typeof Response === 'function' && module instanceof Response) {\n        if (!module.ok) {\n            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);\n        }\n\n        if (typeof WebAssembly.instantiateStreaming === 'function') {\n            try {\n                return await WebAssembly.instantiateStreaming(module, imports);\n            } catch (e) {\n                const validResponse = expectedResponseType(module.type);\n\n                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {\n                    console.warn(\"`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\\n\", e);\n\n                } else { throw e; }\n            }\n        }\n\n        const bytes = await module.arrayBuffer();\n        return await WebAssembly.instantiate(bytes, imports);\n    } else {\n        const instance = await WebAssembly.instantiate(module, imports);\n\n        if (instance instanceof WebAssembly.Instance) {\n            return { instance, module };\n        } else {\n            return instance;\n        }\n    }\n\n    function expectedResponseType(type) {\n        switch (type) {\n            case 'basic': case 'cors': case 'default': return true;\n        }\n        return false;\n    }\n}\n\nfunction initSync(module) {\n    if (wasm !== undefined) return wasm;\n\n\n    if (module !== undefined) {\n        if (Object.getPrototypeOf(module) === Object.prototype) {\n            ({module} = module)\n        } else {\n            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')\n        }\n    }\n\n    const imports = __wbg_get_imports();\n    if (!(module instanceof WebAssembly.Module)) {\n        module = new WebAssembly.Module(module);\n    }\n    const instance = new WebAssembly.Instance(module, imports);\n    return __wbg_finalize_init(instance, module);\n}\n\nlet __wbg_init_promise;\nasync function __wbg_init(module_or_path) {\n    if (wasm !== undefined) return wasm;\n    if (__wbg_init_promise === undefined) {\n        __wbg_init_promise = __wbg_init_once(module_or_path);\n        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });\n    }\n    return __wbg_init_promise;\n}\n\nasync function __wbg_init_once(module_or_path) {\n\n    if (module_or_path !== undefined) {\n        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {\n            ({module_or_path} = module_or_path)\n        } else {\n            console.warn('using deprecated parameters for the initialization function; pass a single object instead')\n        }\n    }\n\n    if (module_or_path === undefined) {\n        module_or_path = new URL('plantuml_wasm_bg.wasm', import.meta.url);\n    }\n    const imports = __wbg_get_imports();\n\n    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {\n        module_or_path = fetch(module_or_path);\n    }\n\n    const { instance, module } = await __wbg_load(await module_or_path, imports);\n\n    return __wbg_finalize_init(instance, module);\n}\n\nexport { initSync, __wbg_init as default };\n";

/** 字节 sha256（hex）。Node 22 / 浏览器都有 WebCrypto。 */
async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** 纯逻辑：按资产链下载 wasm 并做 sha256 校验；全部失败抛最后一个错。
 *  expectedSha 供单测注入（生产用钉死的 WASM_SHA256）。 */
async function fetchWasm(http, expectedSha = WASM_SHA256) {
  let lastError = new Error(tr("plantuml.noAsset", "No usable asset source", "没有可用的资产源"));
  for (const url of ASSETS) {
    try {
      const res = await http.request(url, { responseType: "bytes" });
      const bytes = res.bytes;
      if (!bytes || bytes.length === 0) throw new Error(tr("plantuml.emptyResponse", "Empty response", "响应为空"));
      const hash = await sha256Hex(bytes);
      if (hash !== expectedSha) {
        throw new Error(tr("plantuml.shaMismatch", "sha256 mismatch (expected {expected}…, got {actual}…); download rejected", "sha256 校验失败（期望 {expected}…，实际 {actual}…），已拒绝")
          .replace("{expected}", expectedSha.slice(0, 12)).replace("{actual}", hash.slice(0, 12)));
      }
      return bytes;
    } catch (error) { lastError = error; }
  }
  throw lastError;
}

/** 缓存 key：带 wasm 版本号，升级自动失效。 */
function cacheKey(version = VERSION) {
  return `wasm-${version}`;
}

async function activate(ctx) {
  tr = (key, en, zh) => ctx.i18n?.t(key, { en, zh }) ?? zh;
  const assets = ctx.storage.scope("assets");
  let enginePromise = null;

  // ---------- 外观 ----------
  // PlantUML 默认输出是浅色系（svg 根自带 background:#FFFFFF，文字/线条写死 #000 系），
  // 暗色主题下直接显示就是一块刺眼的白。做法（实测对比三种方案后选定）：
  //   1. 先去掉 svg 自带的白底 → 图表融入主题背景；
  //   2. 暗色时对 svg 加 filter: invert(1) hue-rotate(180deg) → 黑字/黑线反成白，
  //      彩色保持色相（hue-rotate 抵消反转），这正是 drawio 官方暗色模式的同款原理。
  // 不注入 skinparam、不改 SVG 内容：14 种图类型一致生效，用户自定义配色也保住。
  // （skinparam monochrome reverse 在 plantuml-rs 上只反转线条不反转盒内文字，实测不可用。）
  const style = document.createElement("style");
  style.dataset.plugin = "morz.plantuml";
  style.textContent = PLUGIN_CSS;
  document.head.append(style);

  async function loadEngine() {
    let bytes = await assets.get(cacheKey());
    if (!bytes) {
      bytes = await fetchWasm(ctx.http);
      await assets.set(cacheKey(), bytes);
    }
    // glue 是 ESM：blob 动态 import 加载（网页版 CSP script-src 已含 blob:）
    const glue = await import(URL.createObjectURL(new Blob([GLUE], { type: "text/javascript" })));
    // 只编译不实例化：wasm-bindgen 的 imports 由 glue 的 initSync 提供，
    // 裸 WebAssembly.instantiate(bytes) 会因缺 imports 抛错
    const compiled = await WebAssembly.compile(bytes);
    glue.initSync({ module: compiled });
    return source => glue.render(source);
  }

  /** 并发去重：多块同时渲染只初始化一次。失败后允许重试。 */
  function ensureEngine() {
    enginePromise ??= loadEngine().catch(error => { enginePromise = null; throw error; });
    return enginePromise;
  }

  function wrapSvg(svg) {
    const div = document.createElement("div");
    div.className = "morz-plantuml";
    div.innerHTML = svg;
    const svgEl = div.querySelector("svg") ?? div.firstElementChild;
    if (svgEl) {
      svgEl.style.maxWidth = "100%";
      // PlantUML 输出 preserveAspectRatio="none"（为固定尺寸框设计）：一旦宽度被
      // 缩放（全屏放大、窄窗口），内容会横向拉伸、文字变形。改成等比适配。
      if (svgEl.getAttribute("preserveAspectRatio") === "none") {
        svgEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
      }
    }
    return div;
  }

  // 编辑与导出共用：render 是同步纯函数，export 模式拿到的就是静态 SVG
  // 每个代码块自己的工具栏清理函数（共享变量会让后渲染的块拆掉前一个块的 shell）
  const controlsByBlock = new WeakMap();
  ctx.markdown.codeBlock("plantuml", async (source, el, meta) => {
    const exported = meta?.mode === "export";
    if (!exported) {
      // 首次要下载 6.4MB 引擎：先说清在干什么。编辑态才显示，导出不等这个。
      let cached = null;
      try { cached = await assets.get(cacheKey()); } catch { /* 读不到就当未缓存 */ }
      const hint = document.createElement("div");
      hint.className = "morz-diagram-loading";
      hint.textContent = cached
        ? tr("plantuml.init", "Initializing the PlantUML engine…", "正在初始化 PlantUML 渲染引擎…")
        : tr("plantuml.download", "Downloading the PlantUML engine (about 6.4 MB, first time only)…", "正在下载 PlantUML 渲染引擎（约 6.4MB，仅首次需要）…");
      el.replaceChildren(hint);
    }
    const engine = await ensureEngine();
    const svg = engine(source);
    if (!svg || !svg.includes("<svg")) throw new Error(tr("plantuml.notSvg", "The renderer did not return SVG", "渲染结果不是 SVG"));
    controlsByBlock.get(el)?.();
    controlsByBlock.delete(el);
    el.textContent = "";
    const wrap = wrapSvg(svg);
    el.appendChild(wrap);
    if (exported) {
      // 导出文档只带宿主样式，插件注入 head 的 CSS 不会跟过去：把渲染样式随块输出，
      // 宿主会提进导出 <head>（plugin-blocks 的样式桶）。暗色反色由 .theme-dark 继承，
      // 勾选「跟随主题」且为暗色时自动生效，浅色纸张则保持原配色。
      const blockStyle = document.createElement("style");
      blockStyle.textContent = PLUGIN_CSS;
      el.appendChild(blockStyle);
    } else {
      // 编辑态挂宿主统一工具栏（缩放/重置/下载/全屏），与 ```mermaid 一致
      const detach = ctx.markdown.diagramControls?.(wrap) ?? null;
      if (detach) controlsByBlock.set(el, detach);
    }
  });

  return {
    deactivate() {
      enginePromise = null;
      style.remove();
    },
  };
}

module.exports = {
  activate,
  // 测试钩子（不进公开契约）：单测直接驱动纯逻辑，不起浏览器
  __test: { sha256Hex, fetchWasm, cacheKey, VERSION, WASM_SHA256, ASSETS, GLUE_LENGTH: GLUE.length },
};

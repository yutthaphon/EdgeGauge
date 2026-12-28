(()=>{var n=window.__TAURI__,B=async(q,F)=>{if(!n)throw Error(`Tauri API unavailable for ${q}`);return n.core.invoke(q,F)},Tj=new URLSearchParams(window.location.search),r=n?.window.getCurrentWindow().label||Tj.get("window")||"settings";document.body.dataset.window=r;var T=document.getElementById("app"),W=null,j=null,N=null,Wj=[],Zj=[],f="desktop",k="profiles",u=null,Y=null,d=!1,s=!1,b=null,qj=null,p="license",$j=null,I="",l=null,Jj=!1,Ij=!1,Hj=!1,Kj="",Aj="",Dj="",Yj=null,Uj=0,Nj=0,i={left:"Left Rail",right:"Right Rail",top:"Top Bar",bottom:"Bottom Bar"},xj={orb:"Micro Orb",chip:"Game Chip",liquid:"Liquid Mini"},Oj=2*Math.PI*13,Qj=119.38;function _j(q){let F=Math.floor(q/86400),U=Math.floor(q%86400/3600),A=Math.floor(q%3600/60);if(F>0)return`${F}d ${U}h`;if(U>0)return`${U}h ${A}m`;return`${A}m`}function Mj(q){if(q>=1073741824)return`${(q/1073741824).toFixed(2)} GB`;if(q>=1048576)return`${(q/1048576).toFixed(1)} MB`;if(q>=1024)return`${Math.round(q/1024)} KB`;return`${Math.round(q)} B`}function Fj(q){q.fullscreen_hide_apps=q.app_rules.filter((F)=>F.behavior==="hide_all").map((F)=>F.exe)}function J(q){return q.replace(/[&<>"']/g,(F)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[F])}function Bj(q){if(q>=1099511627776)return`${(q/1099511627776).toFixed(1)}T`;if(q>=1073741824)return`${Math.round(q/1073741824)}G`;return`${Math.round(q/1048576)}M`}function t(q){if(q>=1048576)return`${(q/1048576).toFixed(1)} MB/s`;if(q>=1024)return`${(q/1024).toFixed(0)} KB/s`;return`${Math.round(q)} B/s`}function Ej(q,F,U){if(!q.length)return{line:"",area:""};let A=Math.max(131072,...q)*1.15,M=q.length>1?F/(q.length-1):F,_=q.map((Z,Q)=>[Q*M,U-Z/A*(U-6)-3]).map((Z,Q)=>(Q===0?"M":"L")+Z[0].toFixed(1)+","+Z[1].toFixed(1)).join(" ");return{line:_,area:`${_} L${F},${U} L0,${U} Z`}}function $(q,F){if(q&&q.textContent!==F)q.textContent=F}var bj='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',Cj='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',e=null,zj=0,o=null;function c(){return W?W[f]:null}function kj(){if(e!==null)clearTimeout(e),e=null;if(!W)return;let q=JSON.parse(JSON.stringify(W));zj++,B("save_config",{config:q}).catch((F)=>console.error("save_config failed",F)).finally(()=>{zj=Math.max(0,zj-1)})}function m(){kj()}function vj(q=45){if(e!==null)clearTimeout(e);e=setTimeout(()=>{e=null,kj()},q)}function Gj(q){if(q.action==="hide")return"Hidden Completely (Movie / Fullscreen)";let F=`${q.size_px}px`,U=q.widgets_b&&q.widgets_b.length?` (+${q.widgets_b.length} B)`:"";return`${i[q.dock]} · ${xj[q.style]} ${F} · ${q.widgets.length}${U} Active${q.auto_ghost?" · Ghost":""}`}function Pj(q,F){let U=[];for(let A of q.widgets){let M=F.get(A);if(M)U.push({item:M,rail:"A"})}for(let A of q.widgets_b||[]){let M=F.get(A);if(M)U.push({item:M,rail:"B"})}return U}function Sj(q,F,U){if(!N)return;document.documentElement.style.setProperty("--orb-size",`${F.size_px}px`),document.documentElement.style.setProperty("--orb-idle-opacity",String(F.opacity));let A=document.getElementById("railBox");if(A)A.className=`widget-rail ${U?"dir-horizontal":"dir-vertical"} style-${F.style}${N.ghost_effective?" is-ghost":""}${N.alt_interacting?" alt-unlocked":""}`;for(let M of q){let K=T.querySelector(`button[data-wid="${CSS.escape(M.id)}"]`);if(!K)continue;let _=M.alert?"#ef4444":M.color,Z=`${M.label}: ${M.mgr_val}`;if(K.title!==Z)K.title=Z;if(K.classList.toggle("is-alert",M.alert),F.style==="chip"){let Q=K.querySelector(".m-chip-dot");if(Q&&Q.style.background!==_)Q.style.background=_;$(K.querySelector(".m-chip-tag"),M.tag),$(K.querySelector(".m-chip-val"),M.chip_val)}else if(k==="about"){singleCol=!0;let Q=u||{product_name:"EdgeGauge",version:"0.5.0",author:"Yutthaphon Inchaiya",copyright:"Copyright (c) 2026 Yutthaphon Inchaiya",license:"MIT License",license_text:"MIT License — see LICENSE in repository.",third_party_notices:"See THIRD_PARTY_NOTICES.md in repository.",repository_url:"https://github.com/yutthaphon/EdgeGauge",website_url:"https://yutthaphon.github.io/EdgeGauge/",releases_url:"https://github.com/yutthaphon/EdgeGauge/releases",author_url:"https://github.com/yutthaphon",tauri_version:"2",arch:"x86_64"},G=W.auto_check_updates!==!1,V=Boolean(Y?.update_available&&Y?.latest_version&&W.skipped_update_version===Y.latest_version),E=Y?.checked_at_unix?new Date(Y.checked_at_unix*1000).toLocaleString():null,D=Y?.asset_size_bytes?` (${(Y.asset_size_bytes/1048576).toFixed(2)} MB)`:"",X=`<span class="about-pill">v${J(Q.version)} — Click Check Now to query GitHub</span>`;if(d)X='<span class="about-pill cyan">Checking GitHub Releases…</span>';else if(Y?.error)X=`<span class="about-pill amber">${J(Y.error)}</span>`;else if(Y?.update_available&&Y.latest_version)X=`<span class="about-pill emerald">Update Available · v${J(Y.latest_version)}${V?" (Skipped)":""}</span>`;else if(Y)X=`<span class="about-pill emerald">Up to date · v${J(Q.version)}</span>`;let C=Y?.update_available?`
        <div class="about-update-details">
          <div class="inline-hdr-row" style="flex-wrap:wrap;">
            <div>
              <div style="font-size:12.5px;font-weight:700;">${J(Y.release_name||`EdgeGauge v${Y.latest_version}`)}</div>
              ${Y.published_at?`<div style="font-size:10px;font-family:var(--font-mono);color:var(--text-muted);">Published: ${J(Y.published_at.slice(0,10))}</div>`:""}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${Y.download_url?`<button type="button" class="primary-btn" id="btnInstallUpdate" ${s?"disabled":""}>${s?"Installing Update…":"Install &amp; Restart (SHA-256 /S)"}</button>`:""}
              ${Y.download_url?`<button type="button" class="secondary-btn" id="btnDownloadUpdate">Download Setup${J(D)}</button>`:""}
              <button type="button" class="secondary-btn" id="btnOpenRelease">Release Page &#8599;</button>
              ${Y.latest_version?`<button type="button" class="secondary-btn" id="btnSkipUpdate">${V?`Unskip v${J(Y.latest_version)}`:`Skip v${J(Y.latest_version)}`}</button>`:""}
            </div>
          </div>
          <div class="about-prog-box" id="aboutInstallBox" style="display:${b?"":"none"};">
            <div class="inline-hdr-row">
              <span id="aboutProgMsg" style="font-size:11px;color:#bbf7d0;font-weight:600;">${J(b?.message||"")}</span>
              <span id="aboutProgPct" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);">${b?`${Math.round(b.percent)}%`:""}</span>
            </div>
            <div class="about-prog-track"><div class="about-prog-fill" id="aboutProgFill" style="width:${b?Math.max(2,Math.min(100,b.percent)):2}%;"></div></div>
          </div>
          ${Y.release_notes?`<pre class="about-pre" style="max-height:165px;">${J(Y.release_notes.trim())}</pre>`:""}
        </div>`:"",H=[{name:"Tauri v2",license:"MIT / Apache-2.0",role:"Multi-window WebView2 shell, tray icon & standalone bundle"},{name:"windows-rs",license:"MIT / Apache-2.0",role:"Win32, DXGI, PDH, WinHTTP, ICMP, Core Audio, ETW & Named Pipes"},{name:"PawnIO IntelMSR.bin",license:"LGPL-2.1-or-later",role:"Replaceable signed Intel MSR temperature & RAPL wattage module"},{name:"nvml-wrapper & sysinfo",license:"MIT / Apache-2.0",role:"Multi-NVIDIA NVML telemetry, CPU, memory & process inspection"},{name:"parking_lot & serde",license:"MIT / Apache-2.0",role:"Thread-safe state locking, atomic config & IPC serialization"},{name:"sha2",license:"MIT / Apache-2.0",role:"SHA-256 verification for GitHub Release Setup installers"}].map((L)=>`<div class="about-credit-row">
          <div style="min-width:0;">
            <div style="font-size:11.5px;font-weight:600;color:var(--text-primary);">${J(L.name)}</div>
            <div style="font-size:9.8px;color:var(--text-secondary);">${J(L.role)}</div>
          </div>
          <span class="about-pill" style="flex-shrink:0;">${J(L.license)}</span>
        </div>`).join(""),R=p==="license"?Q.license_text:Q.third_party_notices;contentHtml=`
      <div class="panel-card">
        <div class="about-hero">
          <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
            <div class="about-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="20" stroke="rgba(255,255,255,0.14)" stroke-width="5.5"/>
                <circle cx="32" cy="32" r="20" stroke="url(#egAboutArc)" stroke-width="5.5" stroke-dasharray="94 126" stroke-linecap="round" transform="rotate(-90 32 32)"/>
                <circle cx="32" cy="32" r="6" fill="#22d7a5"/>
                <defs><linearGradient id="egAboutArc" x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#22c55e"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs>
              </svg>
            </div>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <h2 style="margin:0;font-size:17px;font-weight:800;">${J(Q.product_name)}</h2>
                <span class="about-pill emerald">v${J(Q.version)}</span>
                <span class="about-pill cyan">${J(Q.license)}</span>
                <span class="about-pill">${J(Q.arch.toUpperCase())}</span>
              </div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:5px;line-height:1.45;">
                Zero-Admin floating multi-widget system monitor &amp; auto-switching fullscreen game HUD for Windows 10/11 — Dual-Rail Micro Orbs, signed PawnIO IntelMSR/RAPL, and zero-injection ETW DxgKrnl FPS.
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;flex-shrink:0;">
            <button type="button" class="primary-btn" id="btnAboutGithub">GitHub Repo &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutWebsite">Website &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutReleases">Releases &#8599;</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:10px;">
          <h2 class="panel-heading" style="margin:0;">Software Updates (GitHub Releases)</h2>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text-secondary);cursor:pointer;">
              <span>Auto-check on startup</span>
              <button type="button" class="switch${G?" on":""}" id="swAutoUpdate" role="switch" aria-label="Auto-check updates on startup" aria-checked="${G}"></button>
            </label>
            <button type="button" class="primary-btn" id="btnCheckUpdate" ${d?"disabled":""}>
              <svg class="${d?"spin":""}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
              <span>${d?"Checking…":"Check Now"}</span>
            </button>
          </div>
        </div>

        <div class="about-kv-list">
          <div class="about-kv-row">
            <span class="about-kv-k">Version Status</span>
            <span class="about-kv-v">${X}</span>
          </div>
          ${Y?`
          <div class="about-kv-row">
            <span class="about-kv-k">Installed → Latest</span>
            <span class="about-kv-v" style="font-family:var(--font-mono);font-size:11px;">
              v${J(Y.current_version)} → ${Y.latest_version?`<strong style="color:${Y.update_available?"#86efac":"var(--text-primary)"};">v${J(Y.latest_version)}</strong>`:"—"}
              ${E?`<span style="color:var(--text-muted);font-size:9.5px;margin-left:6px;">(${J(E)})</span>`:""}
            </span>
          </div>`:""}
        </div>
        ${C}
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>

      <div class="about-grid-2">
        <div class="panel-card">
          <h2 class="panel-heading">Application &amp; Author</h2>
          <div class="about-kv-list">
            <div class="about-kv-row">
              <span class="about-kv-k">Version</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);">
                v${J(Q.version)}
                <button type="button" class="mini-link-btn" id="btnCopyVersion">${qj==="version"?"Copied ✓":"Copy"}</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Author</span>
              <span class="about-kv-v">
                ${J(Q.author)}
                <button type="button" class="mini-link-btn" id="btnAboutAuthor">@yutthaphon &#8599;</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">License</span>
              <span class="about-kv-v"><span class="about-pill emerald">${J(Q.license)}</span></span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Copyright</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">${J(Q.copyright)}</span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Runtime Stack</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">Rust · Tauri v${J(Q.tauri_version)} · WebView2 · WinHTTP</span>
            </div>
          </div>
          <div style="font-size:10px;color:var(--text-secondary);margin-top:10px;line-height:1.45;">
            Released as open-source software under the MIT License. Optional PawnIO IntelMSR module remains replaceable under LGPL-2.1-or-later.
          </div>
        </div>

        <div class="panel-card">
          <h2 class="panel-heading">Open-Source Credits</h2>
          <div class="about-kv-list">${H}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:9px;">
          <div class="seg-pills" style="margin:0;">
            <button type="button" class="seg-pill${p==="license"?" active":""}" id="btnTabLicense" style="padding:4px 10px;">MIT License</button>
            <button type="button" class="seg-pill${p==="notices"?" active":""}" id="btnTabNotices" style="padding:4px 10px;">Third-Party Notices</button>
          </div>
          <button type="button" class="mini-link-btn" id="btnCopyLicense">${qj==="license"?"Copied ✓":"Copy Text"}</button>
        </div>
        <pre class="about-pre">${J(R.trim())}</pre>
      </div>
    `}else{let Q=K.querySelector(".wave-lvl");if(Q)Q.style.top=`${100-Math.max(5,Math.min(98,M.pct))}%`;let G=K.querySelector(".wave-fill");if(G&&G.style.background!==_)G.style.background=_;let V=K.querySelector("circle.ring-fg");if(V){let E=(Oj*(1-Math.max(0,Math.min(100,M.pct))/100)).toFixed(2);V.setAttribute("stroke",_),V.setAttribute("stroke-dashoffset",E)}$(K.querySelector(".m-orb-val"),M.orb_val),$(K.querySelector(".m-orb-tag"),M.tag)}}}function yj(){if(!W||!j||!N)return;let q=W[N.effective_profile],F=r==="rail_b",U=F?"rail_b":"rail",A=F?q.dock_b:q.dock,M=F?q.widgets_b||[]:q.widgets,K=A==="top"||A==="bottom",_=new Map(j.catalog.map((H)=>[H.id,H])),Z=M.map((H)=>_.get(H)).filter((H)=>Boolean(H)),Q=F?Z:Z.length?Z:j.catalog.slice(0,1);if(F&&Q.length===0){Kj="__empty__",T.innerHTML="";return}let G=`${q.style}|${K?"H":"V"}|${q.lock_position?"L":"U"}|${Q.map((H)=>H.id).join(",")}`;if(G===Kj&&document.getElementById("railBox")){Sj(Q,q,K);return}Kj=G;let V=Q.map((H)=>{let R=H.alert?"#ef4444":H.color;if(q.style==="chip")return`<button type="button" class="m-chip${H.alert?" is-alert":""}" data-wid="${J(H.id)}" title="${J(H.label)}: ${J(H.mgr_val)}">
          <span class="m-chip-left">
            <span class="m-chip-dot" style="background:${R};"></span>
            <span class="m-chip-tag">${J(H.tag)}</span>
          </span>
          <span class="m-chip-val">${J(H.chip_val)}</span>
        </button>`;let L=(Oj*(1-Math.max(0,Math.min(100,H.pct))/100)).toFixed(2);return`<button type="button" class="m-orb${H.alert?" is-alert":""}" data-wid="${J(H.id)}" title="${J(H.label)}: ${J(H.mgr_val)}">
        <div class="wave-clip"><div class="wave-lvl" style="top:${100-Math.max(5,Math.min(98,H.pct))}%;"><div class="wave-fill" style="background:${R};"></div></div></div>
        <svg class="ring" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2" />
          <circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${R}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${Oj.toFixed(2)}" stroke-dashoffset="${L}" />
        </svg>
        <div class="m-orb-text">
          <span class="m-orb-val">${J(H.orb_val)}</span>
          <span class="m-orb-tag">${J(H.tag)}</span>
        </div>
      </button>`}).join(""),E=q.lock_position?"":`<div class="rail-grip" id="railGrip" title="Drag ${F?"Rail B":"Rail A"} to snap to any edge or monitor"></div>`;T.innerHTML=`<div class="rail-shell" id="railShell">
    <div class="widget-rail ${K?"dir-horizontal":"dir-vertical"} style-${q.style}${N.ghost_effective?" is-ghost":""}${N.alt_interacting?" alt-unlocked":""}" id="railBox">
      ${E}
      ${V}
    </div>
  </div>`,document.documentElement.style.setProperty("--orb-size",`${q.size_px}px`),document.documentElement.style.setProperty("--orb-idle-opacity",String(q.opacity));let D=document.getElementById("railShell");if(D.onmouseenter=()=>B("set_rail_hovered",{hovered:!0,railLabel:U}).catch(()=>{}),D.onmouseleave=()=>B("set_rail_hovered",{hovered:!1,railLabel:U}).catch(()=>{}),document.getElementById("railGrip")?.addEventListener("pointerdown",(H)=>{let R=H;if(R.button!==0)return;R.preventDefault();let L=window.devicePixelRatio||1;B("begin_rail_drag",{railLabel:U,grabOffsetX:Math.round(R.clientX*L),grabOffsetY:Math.round(R.clientY*L)}).catch(()=>{})}),document.getElementById("railBox")?.addEventListener("pointerdown",(H)=>{let R=H;if(R.button!==0||!W||!N)return;let L=R.target;if(L&&L.closest("button[data-wid], #railGrip"))return;if(W[N.effective_profile].lock_position||N.ghost_effective&&!N.alt_interacting)return;R.preventDefault();let O=window.devicePixelRatio||1;B("begin_rail_drag",{railLabel:U,grabOffsetX:Math.round(R.clientX*O),grabOffsetY:Math.round(R.clientY*O)}).catch(()=>{})}),D.querySelectorAll("button[data-wid]").forEach((H)=>{let R=0;H.addEventListener("pointerdown",(L)=>{let S=L;if(S.button!==0)return;R=performance.now();let O=window.devicePixelRatio||1;B("on_rail_orb_press",{railLabel:U,grabOffsetX:Math.round(S.clientX*O),grabOffsetY:Math.round(S.clientY*O)}).catch(()=>{})}),H.addEventListener("click",(L)=>{if(L.detail===0&&performance.now()-R>180)B("toggle_flyout",{railLabel:U}).catch(()=>{})}),H.addEventListener("contextmenu",(L)=>{L.preventDefault(),B("open_settings").catch(()=>{})})}),Yj)Yj.disconnect();let v=()=>{let H=D.getBoundingClientRect(),R=Math.max(40,Math.ceil(H.width)),L=Math.max(36,Math.ceil(H.height));if(R!==Uj||L!==Nj)Uj=R,Nj=L,B("sync_rail_bounds",{width:R,height:L,railLabel:U}).catch(()=>{})};Yj=new ResizeObserver(v),Yj.observe(D),requestAnimationFrame(v)}function Rj(){if(!W||!j||!N)return;let q=W[N.effective_profile],F=new Map(j.catalog.map((z)=>[z.id,z])),U=Pj(q,F),A=new Set(U.map((z)=>z.item.id)),M=U.length,K=W.active_profile_override==="auto"?`${N.effective_profile==="fullscreen"?"Fullscreen":"Desktop"} (Auto)`:`${N.effective_profile==="fullscreen"?"Fullscreen":"Desktop"} (Manual)`,_=document.getElementById("flyProfPill");if(_)_.className=`hdr-pill ${N.effective_profile==="fullscreen"?"prof-fullscreen":"prof-desktop"}`,$(_,K);$(document.getElementById("flyClkPill"),j.local_time_hhmm);let Z=document.getElementById("flyBatPill");if(Z)if(j.battery)Z.style.display="",$(Z,`BAT ${Math.round(j.battery.pct)}%${j.battery.rate_w!=null?` · ${j.battery.rate_w>=0?"+":""}${j.battery.rate_w.toFixed(0)}W`:""}`);else Z.style.display="none";let Q=document.getElementById("flyPingPill");if(Q)if(j.ping_ms!=null)Q.style.display="",$(Q,`${j.ping_ms}ms`);else Q.style.display="none";let G=document.getElementById("flyFpsPill");if(G)if(j.fps!=null)G.style.display="",$(G,`${j.fps} FPS${j.fps_1pct_low!=null?` · 1%L ${j.fps_1pct_low}`:""}`);else G.style.display="none";$(document.getElementById("flySyncCount"),`${M} Active`);for(let{item:z}of U){let P=T.querySelector(`[data-sync-tile="${CSS.escape(z.id)}"]`);if(!P)continue;let g=z.alert?"#ef4444":z.color;P.classList.toggle("is-alert",z.alert);let jj=P.querySelector(".drv-dot");if(jj&&jj.style.background!==g)jj.style.background=g;let a=`${z.label}: ${z.mgr_val}`;if(P.getAttribute("title")!==a)P.setAttribute("title",a);$(P.querySelector(".sync-tile-val"),z.mgr_val);let Xj=P.querySelector(".sync-mini-fill");if(Xj)Xj.style.width=`${Math.max(2,Math.min(100,z.pct)).toFixed(1)}%`,Xj.style.background=g;let Vj=P.querySelector(".sync-unpin-btn");if(Vj)Vj.disabled=M<=1}if(Jj)for(let z of j.catalog){if(A.has(z.id))continue;let P=T.querySelector(`[data-add-val="${CSS.escape(z.id)}"]`);$(P,z.mgr_val)}let V=(Qj*(1-j.cpu_load_pct/100)).toFixed(1),E=document.getElementById("flyCpuFg");if(E)E.setAttribute("stroke-dashoffset",V);$(document.getElementById("flyCpuVal"),`${Math.round(j.cpu_load_pct)}%`);let D=[];if(j.cpu_temp_c!=null)D.push(`${Math.round(j.cpu_temp_c)}°C`);if(j.cpu_clock_ghz!=null)D.push(`${j.cpu_clock_ghz.toFixed(1)}G`);if(j.cpu_power_w!=null)D.push(`${j.cpu_power_w.toFixed(0)}W`);$(document.getElementById("flyCpuSub"),D.join(" · ")||"Tier 1");for(let z of j.gpus){let P=z.temp_c&&z.temp_c>=W.alerts.gpu_temp_c?"#ef4444":z.is_discrete?"#f59e0b":"#a78bfa",g=(Qj*(1-Math.min(100,z.load_pct)/100)).toFixed(1),jj=T.querySelector(`[data-gpu-fg="${CSS.escape(z.id)}"]`);if(jj)jj.setAttribute("stroke",P),jj.setAttribute("stroke-dashoffset",g);$(T.querySelector(`[data-gpu-val="${CSS.escape(z.id)}"]`),`${Math.round(z.load_pct)}%`);let a=[];if(z.temp_c!=null)a.push(`${Math.round(z.temp_c)}°`);if(z.clock_mhz!=null)a.push(`${(z.clock_mhz/1000).toFixed(1)}G`);if(z.vram_total_mb>0)a.push(`${Math.round(z.vram_used_mb)}M`);if(z.power_w!=null)a.push(`${z.power_w.toFixed(0)}W`);let Xj=a.length===1&&z.temp_c!=null?`${Math.round(z.temp_c)}°C`:a.join(" · ");$(T.querySelector(`[data-gpu-sub="${CSS.escape(z.id)}"]`),Xj||(z.is_discrete?"dGPU":"iGPU"))}$(document.getElementById("flyRamMetric"),`${j.ram_used_gb.toFixed(1)} / ${j.ram_total_gb.toFixed(1)} GB · ${Math.round(j.ram_pct)}%`);let X=document.getElementById("flyRamFill");if(X)X.style.width=`${Math.min(100,j.ram_pct).toFixed(1)}%`;$(document.getElementById("flySwapText"),`Swap: ${j.swap_used_gb.toFixed(1)} / ${j.swap_total_gb.toFixed(1)} GB (${Math.round(j.swap_pct)}%)`),$(document.getElementById("flyFgText"),j.foreground_app?`Active: ${j.foreground_app.short_name} (${j.foreground_app.cpu_pct.toFixed(1)}% · ${Math.round(j.foreground_app.ram_mb)}M)`:"Active: —"),j.top_processes.slice(0,3).forEach((z,P)=>{$(document.getElementById(`flyProcName${P}`),z.name),$(document.getElementById(`flyProcMem${P}`),z.ram_mb>=1024?`${(z.ram_mb/1024).toFixed(1)}G`:`${Math.round(z.ram_mb)}M`)});let C=j.nets.filter((z)=>!z.is_virtual).reduce((z,P)=>z+P.down_bps,0),v=j.nets.filter((z)=>!z.is_virtual).reduce((z,P)=>z+P.up_bps,0);$(document.getElementById("flyNetTotal"),`↓ ${t(C)} · ↑ ${t(v)}`),$(document.getElementById("flyNetSess"),`Session ↓ ${Mj(j.session_down_bytes)} · ↑ ${Mj(j.session_up_bytes)}`),$(document.getElementById("flyNetJit"),j.ping_jitter_ms!=null?`Jitter ±${j.ping_jitter_ms.toFixed(1)}ms · Loss ${Math.round(j.packet_loss_pct)}%`:"Physical NICs");let H=document.getElementById("flyWifiLine");if(H)if(j.wifi)H.style.display="",$(document.getElementById("flyWifiLeft"),`Wi-Fi: ${j.wifi.ssid} · ${j.wifi.signal_pct}% (${j.wifi.rssi_dbm} dBm)`),$(document.getElementById("flyWifiRight"),`${Math.round(j.wifi.rx_mbps)} / ${Math.round(j.wifi.tx_mbps)} Mbps`);else H.style.display="none";let R=Ej(j.net_history_down_bps,380,52),L=Ej(j.net_history_up_bps,380,52);document.getElementById("flyDownArea")?.setAttribute("d",R.area),document.getElementById("flyDownLine")?.setAttribute("d",R.line),document.getElementById("flyUpArea")?.setAttribute("d",L.area),document.getElementById("flyUpLine")?.setAttribute("d",L.line);for(let z of j.nets.slice(0,5)){let P=`net_${z.id}`,g=T.querySelector(`[data-net-row="${CSS.escape(P)}"]`);if(!g)continue;$(g.querySelector(".drv-down"),`↓ ${t(z.down_bps)}`),$(g.querySelector(".drv-up"),`↑ ${t(z.up_bps)}`)}for(let z of j.disks){let P=T.querySelector(`[data-disk-row="${CSS.escape(z.id)}"]`);if(!P)continue;$(P.querySelector(".val"),`${Bj(z.free_bytes)} Free / ${Bj(z.total_bytes)}${z.temp_c!=null?` · ${Math.round(z.temp_c)}°C`:""}`);let g=P.querySelector(".bar-fill");if(g)g.style.width=`${Math.min(100,z.used_pct).toFixed(1)}%`,g.className=`bar-fill ${z.used_pct>=W.alerts.disk_used_pct?"bar-amber":z.mount.startsWith("C")?"bar-cyan":"bar-emerald"}`;$(P.querySelector(".disk-io-line"),`R: ${t(z.read_bps)} · W: ${t(z.write_bps)}`)}$(document.getElementById("flyUtilHdr"),`${j.local_time_full} · Up ${_j(j.uptime_secs)}`),$(document.getElementById("flyUtilVol"),`VOL ${j.audio?j.audio.muted?"Muted":`${Math.round(j.audio.volume_pct)}%`:"—"}`),$(document.getElementById("flyUtilMic"),`MIC ${j.audio&&j.audio.mic_muted!=null?j.audio.mic_muted?"OFF":"ON":"—"}`),$(document.getElementById("flyUtilUp"),`UP ${_j(j.uptime_secs)}`),$(document.getElementById("flyUtilClk"),`CLK ${j.local_time_hhmm}`);let S=document.getElementById("flyGhost");if(S)S.classList.toggle("active",N.ghost_effective),S.setAttribute("aria-pressed",String(N.ghost_effective)),$(S.querySelector(".fly-act-lbl"),N.ghost_effective?"Ghost On":"Ghost");let O=document.getElementById("flyPeek");if(O)O.classList.toggle("active",q.peek),O.setAttribute("aria-pressed",String(q.peek)),$(O.querySelector(".fly-act-lbl"),q.peek?"Peek On":"Peek");let w=document.getElementById("flyLock");if(w){w.classList.toggle("active",q.lock_position),w.setAttribute("aria-pressed",String(q.lock_position)),w.setAttribute("aria-label",q.lock_position?"Unlock Rail Position":"Lock Rail Position"),$(w.querySelector(".fly-act-lbl"),q.lock_position?"Locked":"Unlocked");let z=w.querySelector(".fly-act-icon"),P=q.lock_position?bj:Cj;if(z&&z.getAttribute("data-lock-state")!==String(q.lock_position))z.setAttribute("data-lock-state",String(q.lock_position)),z.innerHTML=P}let y=document.getElementById("flyPin");if(y)y.classList.toggle("active",N.flyout_pinned),y.setAttribute("aria-pressed",String(N.flyout_pinned)),y.setAttribute("aria-label",N.flyout_pinned?"Unpin Full Widget":"Pin Full Widget"),$(y.querySelector(".fly-act-lbl"),N.flyout_pinned?"Pinned":"Pin")}function hj(){if(!W||!j||!N)return;let q=W[N.effective_profile],F=new Map(j.catalog.map((X)=>[X.id,X])),U=Pj(q,F),A=new Set(U.map((X)=>X.item.id)),M=j.catalog.filter((X)=>!A.has(X.id)),K=[N.effective_profile,U.map((X)=>`${X.item.id}:${X.rail}`).join(","),Jj?"1":"0",j.gpus.map((X)=>X.id).join(","),j.disks.map((X)=>X.id).join(","),j.nets.slice(0,5).map((X)=>X.id).join(","),M.map((X)=>X.id).join(",")].join("|");if(K===Aj&&document.getElementById("flyoutPanel")){Rj();return}Aj=K;let _=document.querySelector(".fly-scroll")?.scrollTop??0,Z=U.map(({item:X,rail:C})=>{let v=X.alert?"#ef4444":X.color;return`<div class="sync-tile${X.alert?" is-alert":""}" data-sync-tile="${J(X.id)}" title="${J(X.label)}: ${J(X.mgr_val)}">
        <div class="sync-tile-top">
          <span class="sync-tile-left">
            <span class="drv-dot" style="background:${v};"></span>
            <span class="sync-tile-tag">${J(X.tag)}</span>${C==="B"?'<span class="rail-tag-b">B</span>':""}
            <span class="sync-tile-label">${J(X.label)}</span>
          </span>
          <button type="button" class="sync-unpin-btn" data-pin="${J(X.id)}" ${U.length<=1?"disabled":""} aria-label="Remove ${J(X.label)}" title="Remove from Floating Widget">&#215;</button>
        </div>
        <div class="sync-tile-val">${J(X.mgr_val)}</div>
        <div class="sync-mini-bar"><div class="sync-mini-fill" style="width:${Math.max(2,Math.min(100,X.pct)).toFixed(1)}%;background:${v};"></div></div>
      </div>`}).join(""),Q=Jj?`<div class="fly-drawer">${M.length?M.map((X)=>`<button type="button" class="fly-add-btn" data-pin="${J(X.id)}" title="Add ${J(X.label)} to Floating Widget">
                  <span>+ ${J(X.label)}</span>
                  <span class="fly-add-val" data-add-val="${J(X.id)}">${J(X.mgr_val)}</span>
                </button>`).join(""):'<span style="grid-column:1/-1;font-size:9.5px;color:var(--text-muted);">All available widgets are pinned!</span>'}</div>`:"",G=j.gpus.map((X)=>`<div class="mini-gauge">
        <div class="mini-ring">
          <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" data-gpu-fg="${J(X.id)}" cx="23" cy="23" r="19" fill="none" stroke="${X.is_discrete?"#f59e0b":"#a78bfa"}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${Qj}" stroke-dashoffset="${Qj}"/></svg>
          <span class="mini-ring-val" data-gpu-val="${J(X.id)}">0%</span>
        </div>
        <span class="mini-label">${J(X.short_name)}</span>
        <span class="mini-sub" data-gpu-sub="${J(X.id)}">—</span>
      </div>`).join(""),V=j.nets.slice(0,5).map((X)=>{let C=`net_${X.id}`,v=A.has(C),H=X.is_virtual?"#64748b":"#06b6d4";return`<div class="driver-row" data-net-row="${J(C)}">
        <span class="drv-name" title="${J(X.name)}"><span class="drv-dot" style="background:${H};"></span>${J(X.short_name)}</span>
        <span class="drv-spd drv-down" style="color:#86efac;">↓ 0 B/s</span>
        <span class="drv-spd drv-up" style="color:#67e8f9;">↑ 0 B/s</span>
        <button type="button" class="pin-btn${v?" on":""}" data-pin="${J(C)}">${v?"Pinned":"Hidden"}</button>
      </div>`}).join(""),E=j.disks.map((X)=>{let C=`disk_${X.id}`,v=A.has(C);return`<div class="drive-row" data-disk-row="${J(X.id)}">
        <div class="drive-meta">
          <strong>${J(X.mount)} ${J(X.label||"Drive")} <button type="button" class="pin-btn${v?" on":""}" data-pin="${J(C)}">${v?"Pinned":"Hidden"}</button></strong>
          <span class="val">—</span>
        </div>
        <div class="bar-track"><div class="bar-fill bar-cyan" style="width:0%;"></div></div>
        <div class="disk-io-line">R: 0 B/s · W: 0 B/s</div>
      </div>`}).join("");T.innerHTML=`<div class="flyout-shell">
    <div class="flyout-panel" id="flyoutPanel">
      <div class="fly-header">
        <div class="fly-brand"><span class="proto-dot"></span><span>EdgeGauge</span><span class="live-badge">LIVE</span></div>
        <div class="fly-badges">
          <span class="hdr-pill prof-desktop" id="flyProfPill">Desktop</span>
          <span class="hdr-pill" id="flyClkPill">--:--</span>
          <span class="hdr-pill bat" id="flyBatPill" style="display:none;"></span>
          <span class="hdr-pill" id="flyPingPill" style="display:none;"></span>
          <span class="hdr-pill" id="flyFpsPill" style="display:none;color:#fde68a;border-color:rgba(245,158,11,0.4);"></span>
        </div>
      </div>

      <div class="fly-scroll">
        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Pinned on Floating Widget</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="card-metric" id="flySyncCount">${U.length} Active</span>
              <button type="button" class="mini-link-btn" id="flyToggleDrawer">${Jj?"Done":`+ Pin (${M.length})`}</button>
            </div>
          </div>
          <div class="sync-grid">${Z}</div>
          ${Q}
        </div>

        <div class="thermals-row">
          <div class="mini-gauge">
            <div class="mini-ring">
              <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" id="flyCpuFg" cx="23" cy="23" r="19" fill="none" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${Qj}" stroke-dashoffset="${Qj}"/></svg>
              <span class="mini-ring-val" id="flyCpuVal">0%</span>
            </div>
            <span class="mini-label">CPU</span>
            <span class="mini-sub" id="flyCpuSub">—</span>
          </div>
          ${G}
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Memory · RAM</span>
            <span class="card-metric" id="flyRamMetric">—</span>
          </div>
          <div class="bar-track"><div class="bar-fill bar-emerald" id="flyRamFill" style="width:0%;"></div></div>
          <div class="meta-inline-row">
            <span id="flySwapText">Swap: —</span>
            <span id="flyFgText">Active: —</span>
          </div>
          <div class="proc-list">
            <div class="proc-pill"><span id="flyProcName0">—</span><span id="flyProcMem0">—</span></div>
            <div class="proc-pill"><span id="flyProcName1">—</span><span id="flyProcMem1">—</span></div>
            <div class="proc-pill"><span id="flyProcName2">—</span><span id="flyProcMem2">—</span></div>
          </div>
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Network · All Adapters</span>
            <span class="card-metric" id="flyNetTotal" style="color:#67e8f9;">—</span>
          </div>
          <div class="session-line"><span id="flyNetSess">Session —</span><span id="flyNetJit">Physical NICs</span></div>
          <div class="session-line" id="flyWifiLine" style="color:#a5f3fc;display:none;"><span id="flyWifiLeft"></span><span id="flyWifiRight"></span></div>
          <svg class="sparkline-svg" viewBox="0 0 380 52" preserveAspectRatio="none">
            <defs>
              <linearGradient id="downArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22c55e" stop-opacity="0.34"/><stop offset="100%" stop-color="#22c55e" stop-opacity="0"/></linearGradient>
              <linearGradient id="upArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4" stop-opacity="0.28"/><stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/></linearGradient>
            </defs>
            <path id="flyDownArea" fill="url(#downArea)" d=""/>
            <path id="flyDownLine" fill="none" stroke="#22c55e" stroke-width="2" stroke-linejoin="round" d=""/>
            <path id="flyUpArea" fill="url(#upArea)" d=""/>
            <path id="flyUpLine" fill="none" stroke="#06b6d4" stroke-width="1.8" stroke-linejoin="round" d=""/>
          </svg>
          <div class="driver-list">${V||'<div style="font-size:10px;color:#64748b;">No active adapters</div>'}</div>
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Storage · Per-Drive Free</span>
            <span class="card-metric">${j.disks.length} Drives</span>
          </div>
          ${E}
        </div>

        <div class="fly-card">
          <div class="card-top" style="margin-bottom:5px;">
            <span class="card-title">Quick Utilities</span>
            <span class="card-metric" id="flyUtilHdr">—</span>
          </div>
          <div class="util-pill-grid">
            <div class="util-pill"><span id="flyUtilVol">VOL —</span><button type="button" class="pin-btn${A.has("volume")?" on":""}" data-pin="volume">${A.has("volume")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilMic">MIC —</span><button type="button" class="pin-btn${A.has("mic")?" on":""}" data-pin="mic">${A.has("mic")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilUp">UP —</span><button type="button" class="pin-btn${A.has("uptime")?" on":""}" data-pin="uptime">${A.has("uptime")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilClk">CLK —</span><button type="button" class="pin-btn${A.has("clock")?" on":""}" data-pin="clock">${A.has("clock")?"Pin":"+"}</button></div>
          </div>
        </div>
      </div>

      <div class="fly-footer">
        <button type="button" class="fly-action" id="flyGhost" aria-pressed="false" aria-label="Toggle Ghost Mode">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/></svg></span>
          <span class="fly-act-lbl">Ghost</span>
        </button>
        <button type="button" class="fly-action" id="flyPeek" aria-pressed="false" aria-label="Toggle Peek Half-Hide">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/></svg></span>
          <span class="fly-act-lbl">Peek</span>
        </button>
        <button type="button" class="fly-action" id="flyLock" aria-pressed="false" aria-label="Lock Rail Position">
          <span class="fly-act-icon" data-lock-state="init">${Cj}</span>
          <span class="fly-act-lbl">Unlocked</span>
        </button>
        <button type="button" class="fly-action" id="flyPin" aria-pressed="false" aria-label="Pin Full Widget">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span>
          <span class="fly-act-lbl">Pin</span>
        </button>
        <button type="button" class="fly-action" id="flySettings">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>
          <span class="fly-act-lbl">Settings</span>
        </button>
      </div>
    </div>
  </div>`,T.querySelectorAll(".fly-action").forEach((X)=>{X.addEventListener("mousedown",(C)=>C.preventDefault())}),document.getElementById("flyToggleDrawer")?.addEventListener("click",()=>{Jj=!Jj,hj()}),T.querySelectorAll("button[data-pin]").forEach((X)=>{X.addEventListener("click",()=>{let C=X.dataset.pin;B("toggle_widget_in_active_profile",{widgetId:C}).catch(()=>{})})}),document.getElementById("flyGhost")?.addEventListener("click",()=>B("toggle_ghost_override").catch(()=>{})),document.getElementById("flyPeek")?.addEventListener("click",()=>B("toggle_peek_active").catch(()=>{})),document.getElementById("flyLock")?.addEventListener("click",()=>B("toggle_lock_position").catch(()=>{})),document.getElementById("flyPin")?.addEventListener("click",()=>B("set_flyout_pinned",{pinned:!N.flyout_pinned}).catch(()=>{})),document.getElementById("flySettings")?.addEventListener("click",()=>B("open_settings").catch(()=>{})),Rj();let D=document.querySelector(".fly-scroll");if(D&&_>0)D.scrollTop=_;Ij=!0}function wj(){if(Hj)return;Hj=!0,T.innerHTML=`<section class="main-window">
    <div class="win-titlebar" data-tauri-drag-region>
      <div class="win-title-left"><span class="proto-dot"></span><span>EdgeGauge</span><span class="sub">Control Center</span></div>
      <div class="win-title-right">
        <button type="button" class="top-update-pill" id="topUpdateBtn" style="display:none;" aria-label="Open available update"></button>
        <span class="self-usage-pill" id="selfUsagePill">Zero-Admin UI</span>
        <div class="win-controls">
          <button type="button" class="win-ctrl-btn" id="winMin" aria-label="Minimize"><svg width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><line x1="2" y1="6" x2="10" y2="6"/></svg></button>
          <button type="button" class="win-ctrl-btn close" id="winClose" aria-label="Hide to tray"><svg width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><line x1="2.5" y1="2.5" x2="9.5" y2="9.5"/><line x1="9.5" y1="2.5" x2="2.5" y2="9.5"/></svg></button>
        </div>
      </div>
    </div>
    <div class="win-body">
      <nav class="win-sidebar" aria-label="Sections">
        <button type="button" class="nav-item" data-nav="overview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Overview</button>
        <button type="button" class="nav-item" data-nav="profiles"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16"/></svg>Profiles &amp; Layout</button>
        <button type="button" class="nav-item" data-nav="alerts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>Alerts &amp; Rules</button>
        <button type="button" class="nav-item" data-nav="sensors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>Sensors &amp; Service</button>
        <button type="button" class="nav-item" data-nav="startup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v10M18.36 6.64a9 9 0 1 1-12.73 0"/></svg>Startup &amp; Tray</button>
        <button type="button" class="nav-item" data-nav="about"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><span>About &amp; Updates</span><span class="nav-upd-dot" id="navUpdateDot" style="display:none;"></span></button>
        <div class="sidebar-footer">v0.5.0 · Windows 10/11 · Tauri v2</div>
      </nav>
      <div class="win-content" id="winContent"></div>
    </div>
  </section>`,document.getElementById("winMin")?.addEventListener("click",()=>n?.window.getCurrentWindow().minimize()),document.getElementById("winClose")?.addEventListener("click",()=>n?.window.getCurrentWindow().hide()),document.getElementById("topUpdateBtn")?.addEventListener("click",()=>{k="about",I="",h()}),T.querySelectorAll("button[data-nav]").forEach((q)=>{q.addEventListener("click",()=>{if(k=q.dataset.nav,I="",k==="alerts")B("list_running_apps").then((F)=>{Zj=F,h()}).catch(()=>{});h()})})}function x(){if(!W||!j||!N)return;$(document.getElementById("selfUsagePill"),`Zero-Admin UI · ${j.self_cpu_pct.toFixed(1)}% CPU · ${Math.round(j.self_ram_mb)} MB RAM`);let q=Boolean(Y?.update_available&&Y?.latest_version&&W.skipped_update_version!==Y.latest_version),F=document.getElementById("topUpdateBtn");if(F){if(F.style.display=q?"":"none",q&&Y?.latest_version)$(F,`⬆ Update v${Y.latest_version}`)}let U=document.getElementById("navUpdateDot");if(U)U.style.display=q?"":"none";if(T.querySelectorAll("button[data-nav]").forEach((K)=>{K.classList.toggle("active",K.dataset.nav===k)}),k==="profiles"){let K=W[f];$(document.getElementById("sumDesktop"),Gj(W.desktop)),$(document.getElementById("sumFullscreen"),Gj(W.fullscreen));let _=document.getElementById("swAutoFs");if(_)_.classList.toggle("on",W.auto_switch_fullscreen),_.setAttribute("aria-checked",String(W.auto_switch_fullscreen));$(document.getElementById("lblSizeVal"),`${K.size_px} px`),$(document.getElementById("lblOpacityVal"),`${Math.round(K.opacity*100)}%`),$(document.getElementById("lblOffsetVal"),`${Math.round(K.edge_offset_ratio*100)}%`),$(document.getElementById("lblEdgeAVal"),i[K.dock]),$(document.getElementById("lblEdgeBVal"),i[K.dock_b]),$(document.getElementById("lblEcoText"),`Eco Poll (${K.eco_poll?"1.5s":"1.0s"})`),$(document.getElementById("lblRailACat"),`Rail A (${K.widgets.length} · ${i[K.dock]}) — Click A⇄B to split`),$(document.getElementById("lblRailBCat"),`Rail B (${(K.widgets_b||[]).length} · ${i[K.dock_b]})`);let Z=document.getElementById("sizeRange");if(Z&&o!=="sizeRange")Z.value=String(K.size_px);let Q=document.getElementById("opacityRange");if(Q&&o!=="opacityRange")Q.value=String(Math.round(K.opacity*100));let G=document.getElementById("offsetRange");if(G&&o!=="offsetRange")G.value=String(Math.round(K.edge_offset_ratio*100));let V=document.getElementById("miniPreviewBox");if(V){let O=Math.min(46,Math.max(24,K.size_px));V.style.setProperty("--orb-size",`${O}px`),V.querySelectorAll(".m-orb, .m-chip").forEach((w)=>{let y=w;if(y.style.opacity=String(K.opacity),y.classList.contains("m-orb"))y.style.width=`${O}px`,y.style.height=`${O}px`})}let E=document.getElementById("btnProfAction");if(E)E.classList.toggle("hide-mode",K.action==="hide"),$(E,K.action==="hide"?"Mode: Hide All":"Mode: Switch Preset");T.querySelectorAll("button[data-style]").forEach((O)=>{O.classList.toggle("active",O.dataset.style===K.style)}),T.querySelectorAll("button[data-edge]").forEach((O)=>{O.classList.toggle("active",O.dataset.edge===K.dock)}),T.querySelectorAll("button[data-edge-b]").forEach((O)=>{O.classList.toggle("active",O.dataset.edgeB===K.dock_b)});let D=(O,w)=>{let y=document.getElementById(O);if(y)y.classList.toggle("on",w),y.setAttribute("aria-checked",String(w))};D("swPeek",K.peek),D("swGhost",K.auto_ghost),D("swLock",K.lock_position),D("swEco",K.eco_poll),D("swPreview",W.active_profile_override===f);let X=document.getElementById("monSelect");if(X&&document.activeElement!==X&&X.value!==String(K.monitor_index))X.value=String(K.monitor_index);let C=new Map(j.catalog.map((O)=>[O.id,O]));for(let O of j.catalog){$(T.querySelector(`[data-wt-val="${CSS.escape(O.id)}"]`),O.mgr_val);let w=T.querySelector(`[data-wtog="${CSS.escape(O.id)}"]`);if(w){let z=`${O.label}: ${O.mgr_val}`;if(w.getAttribute("title")!==z)w.setAttribute("title",z)}let y=T.querySelector(`[data-prev-id="${CSS.escape(O.id)}"]`);if(y){$(y.querySelector(".prev-val"),O.orb_val);let z=y.querySelector("circle.ring-fg");if(z)z.setAttribute("stroke-dashoffset",(81.68*(1-O.pct/100)).toFixed(1))}}let v=document.getElementById("profFsStatus");$(v,N.is_fullscreen_detected?`Fullscreen (${N.foreground_exe||"app"})`:"Normal Desktop");let H=document.getElementById("profT2Head");$(H,`Tier 2 Sensor Service: ${j.tier2_connected?`Connected (${j.tier2_source||"Pipe"})`:"Standby (Optional)"}`);let R=document.getElementById("profT2Dot");if(R)R.style.background=j.tier2_connected?"var(--emerald)":"var(--sky)";let L=document.getElementById("tagActiveDesktop"),S=document.getElementById("tagActiveFs");if(L)L.style.display=N.effective_profile==="desktop"?"":"none";if(S)S.style.display=N.effective_profile==="fullscreen"?"":"none"}else if(k==="overview"){let K=[j.cpu_temp_c!=null?`${j.cpu_temp_c.toFixed(1)}°C`:"Temp N/A",j.cpu_clock_ghz!=null?`${j.cpu_clock_ghz.toFixed(2)} GHz`:null,j.cpu_power_w!=null?`${j.cpu_power_w.toFixed(1)} W`:null].filter(Boolean).join(" · ");$(document.getElementById("ovCpuVal"),`${j.cpu_load_pct.toFixed(1)}%`),$(document.getElementById("ovCpuSub"),K),$(document.getElementById("ovRamVal"),`${Math.round(j.ram_pct)}%`),$(document.getElementById("ovRamSub"),`RAM ${j.ram_used_gb.toFixed(1)}/${j.ram_total_gb.toFixed(1)}G · Swap ${j.swap_used_gb.toFixed(1)}/${j.swap_total_gb.toFixed(1)}G`);for(let _ of j.gpus)$(T.querySelector(`[data-ov-gpu-val="${CSS.escape(_.id)}"]`),`${Math.round(_.load_pct)}% ${_.temp_c!=null?`· ${Math.round(_.temp_c)}°C`:""}`),$(T.querySelector(`[data-ov-gpu-sub="${CSS.escape(_.id)}"]`),`VRAM ${(_.vram_used_mb/1024).toFixed(1)} / ${(_.vram_total_mb/1024).toFixed(1)} GB${_.power_w!=null?` · ${_.power_w.toFixed(1)}W`:""}${_.clock_mhz!=null?` · ${_.clock_mhz} MHz`:""}`);$(document.getElementById("ovFgVal"),j.foreground_app?j.foreground_app.short_name:"—"),$(document.getElementById("ovFgSub"),j.foreground_app?`CPU ${j.foreground_app.cpu_pct.toFixed(1)}% · RAM ${Math.round(j.foreground_app.ram_mb)} MB`:"No active window"),$(document.getElementById("ovWifiVal"),j.wifi?`${j.wifi.signal_pct}%`:"—"),$(document.getElementById("ovWifiSub"),j.wifi?`${j.wifi.ssid} · ${j.wifi.rssi_dbm} dBm · ${Math.round(j.wifi.rx_mbps)}/${Math.round(j.wifi.tx_mbps)} Mbps`:"Disconnected"),$(document.getElementById("ovPingVal"),j.ping_ms!=null?`${j.ping_ms} ms`:"—"),$(document.getElementById("ovPingSub"),j.ping_jitter_ms!=null?`Jitter ±${j.ping_jitter_ms.toFixed(1)} ms · Loss ${Math.round(j.packet_loss_pct)}%`:"ICMP 1.1.1.1"),$(document.getElementById("ovBatVal"),j.battery?`${Math.round(j.battery.pct)}%`:"AC Desktop"),$(document.getElementById("ovBatSub"),j.battery?`${j.battery.charging?"Charging":j.battery.ac_online?"Plugged In":"On Battery"}${j.battery.rate_w!=null?` · ${j.battery.rate_w.toFixed(1)}W`:""}`:"No battery detected"),$(document.getElementById("ovFpsVal"),j.fps!=null?`${j.fps} FPS`:"—"),$(document.getElementById("ovFpsSub"),j.etw_active?j.frametime_ms!=null?`Avg ${j.frametime_ms.toFixed(1)}ms${j.fps_1pct_low!=null?` · 1%L ${j.fps_1pct_low}`:""}${j.frametime_p99_ms!=null?` (P99 ${j.frametime_p99_ms.toFixed(1)}ms)`:""}`:"ETW Active (waiting frames)":"Requires Tier 2 Helper (ETW)"),$(document.getElementById("ovAudVal"),j.audio?j.audio.muted?"Muted":`${Math.round(j.audio.volume_pct)}%`:"—"),$(document.getElementById("ovAudSub"),`Mic: ${j.audio&&j.audio.mic_muted!=null?j.audio.mic_muted?`Muted (${Math.round(j.audio.mic_pct??0)}%)`:`Active (${Math.round(j.audio.mic_pct??0)}%)`:"No mic"}`),$(document.getElementById("ovClkVal"),j.local_time_full),$(document.getElementById("ovClkSub"),`Uptime: ${_j(j.uptime_secs)}`),j.top_processes.slice(0,5).forEach((_,Z)=>{$(document.getElementById(`ovProcName${Z}`),_.name),$(document.getElementById(`ovProcMem${Z}`),_.ram_mb>=1024?`${(_.ram_mb/1024).toFixed(2)} GB`:`${Math.round(_.ram_mb)} MB`)})}else if(k==="sensors"){if(l==="start"&&j.tier2_connected)l=null,I="Tier 2 Sensor Service connected and running silently in the background — no further action needed.";else if(l==="install"&&j.tier2_task_installed)l=null,I="EdgeGaugeSensorHelper login task installed and running silently in the background — no further action needed.";$(document.getElementById("senTier1Sub"),`Reads CPU Load & Temp (${j.cpu_temp_c!=null?`${Math.round(j.cpu_temp_c)}°C`:"—"}), RAM, Top Processes, NVIDIA NVML Temp/VRAM/Clock/Power, Intel/AMD DXGI+PDH GPU Load, Per-Drive Disks, Disk I/O (R ${t(j.disk_read_bps)} / W ${t(j.disk_write_bps)}), NVMe Temp, All Network Adapters + Wi-Fi + Session Traffic, Audio, Clock, Uptime, Battery %/W, and ICMP Ping.`);let K=document.getElementById("senPawnDot");if(K)K.style.background=j.pawnio_detected?"var(--emerald)":"var(--amber)";$(document.getElementById("senPawnHead"),`PawnIO Driver: ${j.tier2_source?.includes("PawnIO")?"Active — IntelMSR Temp + RAPL Power":j.pawnio_detected?"Detected (Ready)":"Not Installed"}`);let _=document.getElementById("senT2Dot");if(_)_.style.background=j.tier2_connected?"var(--emerald)":"var(--sky)";$(document.getElementById("senT2Head"),`Tier 2 Elevated Sensor Service — ${j.tier2_connected?`Connected (${j.tier2_source||"Pipe"})`:"Standby"} · Login Task: ${j.tier2_task_installed?"Installed":"Not Installed"}`);let Z=document.getElementById("btnStartTier2");if(Z)Z.disabled=j.tier2_connected,$(Z,j.tier2_connected?"Helper Running ✓":"Start Now (Session UAC)");$(document.getElementById("btnInstallTask"),j.tier2_task_installed?"Reinstall Login Task (Installed ✓)":"Install Login Task (One-Time UAC)")}else if(k==="startup"){let K=document.getElementById("swAutostart");if(K)K.classList.toggle("on",W.autostart),K.setAttribute("aria-checked",String(W.autostart))}else if(k==="about"){let K=document.getElementById("swAutoUpdate"),_=W.auto_check_updates!==!1;if(K)K.classList.toggle("on",_),K.setAttribute("aria-checked",String(_));if(b){let Z=document.getElementById("aboutInstallBox");if(Z)Z.style.display="";$(document.getElementById("aboutProgMsg"),b.message);let Q=b.total_bytes>0?` · ${(b.downloaded_bytes/1048576).toFixed(2)} / ${(b.total_bytes/1048576).toFixed(2)} MB`:"";$(document.getElementById("aboutProgPct"),`${Math.round(b.percent)}%${Q}`);let G=document.getElementById("aboutProgFill");if(G)G.style.width=`${Math.max(2,Math.min(100,b.percent))}%`}}let A=document.getElementById("settingsStatusMsg");if(A)A.style.display=I?"":"none",$(A,I);let M=document.getElementById("alertStatusMsg");if(M&&I.startsWith("Saved alert"))M.style.display="",$(M,I);else if(M)M.style.display="none"}function h(){if(!W||!j||!N)return;wj();let q=W[f],F=q.widgets_b||[],U=[k,f,k==="profiles"?q.action:"",k==="profiles"?q.style:"",k==="profiles"?q.widgets.join(","):"",k==="profiles"?F.join(","):"",k==="alerts"?(W.app_rules||[]).map((Z)=>`${Z.exe}:${Z.behavior}`).join(","):"",k==="alerts"?Zj.join(","):"",k==="profiles"?Wj.length:0,k==="about"?[u?.version||"",p,qj||"",d?"chk":"idle",s?"inst":"noid",W.auto_check_updates!==!1?"a1":"a0",W.skipped_update_version||"",Y?.latest_version||"",Y?.update_available?"u1":"u0",Y?.error||"",Y?.checked_at_unix||0,b?"p1":"p0"].join(":"):"",j.gpus.map((Z)=>Z.id).join(","),j.catalog.map((Z)=>Z.id).join(",")].join("|"),A=document.getElementById("winContent");if(U===Dj&&A.children.length>0){x();return}Dj=U;let M=A.scrollTop,K="",_=!1;if(k==="profiles"){let Z=[...new Set(j.catalog.map((L)=>L.category))],Q=new Set(q.widgets),G=new Set(F),V=new Set([...q.widgets,...F]),E=q.action==="hide"?'<span style="font-family:var(--font-mono);font-size:11px;color:#fde68a;">All Floating Widgets Hidden While Active</span>':j.catalog.filter((L)=>V.has(L.id)).slice(0,7).map((L)=>{if(q.style==="chip")return`<div class="m-chip" data-prev-id="${J(L.id)}"><span class="m-chip-dot" style="background:${L.color};"></span><span class="m-chip-tag">${J(L.tag)}</span><span class="m-chip-val prev-val">${J(L.orb_val)}</span></div>`;return`<div class="m-orb" data-prev-id="${J(L.id)}" style="width:34px;height:34px;">
                <svg class="ring" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2"/><circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${L.color}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="81.68" stroke-dashoffset="${(81.68*(1-L.pct/100)).toFixed(1)}"/></svg>
                <div class="m-orb-text"><span class="m-orb-val prev-val" style="font-size:8.5px;">${J(L.orb_val)}</span><span class="m-orb-tag" style="font-size:6px;">${J(L.tag)}</span></div>
              </div>`}).join(""),D=Z.map((L)=>{let S=j.catalog.filter((O)=>O.category===L).map((O)=>{let w=V.has(O.id),y=G.has(O.id)&&!Q.has(O.id);return`<button type="button" class="w-toggle${w?" on":""}" data-wtog="${J(O.id)}" title="${J(O.label)}: ${J(O.mgr_val)}">
              <span class="wt-left">
                <span class="wt-check">${w?'<svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 6l3 3 5-6"/></svg>':""}</span>
                <span class="dot" style="background:${O.color};"></span>
                <span class="wt-label">${J(O.label)}${y?'<span class="rail-tag-b">B</span>':""}</span>
              </span>
              <span class="wt-val" data-wt-val="${J(O.id)}">${J(O.mgr_val)}</span>
            </button>`}).join("");return`<div class="cat-group"><div class="cat-label">${J(L)}</div><div class="widget-chip-grid">${S}</div></div>`}).join(""),X=new Map(j.catalog.map((L)=>[L.id,L])),C=q.widgets.map((L,S)=>{let O=X.get(L)?.tag||L;return`<span class="reorder-pill">
          <button type="button" class="reorder-btn" data-reord="${J(L)}" data-dir="-1" ${S===0?"disabled":""} aria-label="Move ${J(O)} left" title="Move left/up">&#9664;</button>
          <span>${J(O)}</span>
          <button type="button" class="reorder-btn" data-reord="${J(L)}" data-dir="1" ${S===q.widgets.length-1?"disabled":""} aria-label="Move ${J(O)} right" title="Move right/down">&#9654;</button>
          <button type="button" class="rail-split-btn" data-split="${J(L)}" ${q.widgets.length<=1?"disabled":""} aria-label="Move ${J(O)} to Rail B" title="Move widget to Rail B">A&#8644;B</button>
        </span>`}).join(""),v=F.length?`<div class="cat-label" id="lblRailBCat">Rail B (${F.length} · ${i[q.dock_b]})</div>
         <div class="reorder-strip">${F.map((L,S)=>{let O=X.get(L)?.tag||L;return`<span class="reorder-pill" style="border-color:rgba(167,139,250,0.35);">
               <button type="button" class="reorder-btn" data-reord="${J(L)}" data-dir="-1" ${S===0?"disabled":""} aria-label="Move ${J(O)} left on Rail B" title="Move left/up">&#9664;</button>
               <span>${J(O)}</span>
               <button type="button" class="reorder-btn" data-reord="${J(L)}" data-dir="1" ${S===F.length-1?"disabled":""} aria-label="Move ${J(O)} right on Rail B" title="Move right/down">&#9654;</button>
               <button type="button" class="rail-split-btn" data-split="${J(L)}" aria-label="Move ${J(O)} to Rail A" title="Move widget back to Rail A">A&#8644;B</button>
             </span>`}).join("")}</div>`:"",H=F.length?`<div class="ctrl-row" style="margin-top:8px;margin-bottom:0;">
          <div class="ctrl-label"><span>Rail B Dock Edge</span><strong id="lblEdgeBVal">${i[q.dock_b]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${q.dock_b==="left"?" active":""}" data-edge-b="left">Left</button>
            <button type="button" class="edge-btn${q.dock_b==="right"?" active":""}" data-edge-b="right">Right</button>
            <button type="button" class="edge-btn${q.dock_b==="top"?" active":""}" data-edge-b="top">Top Bar</button>
            <button type="button" class="edge-btn${q.dock_b==="bottom"?" active":""}" data-edge-b="bottom">Bottom</button>
          </div>
        </div>`:"",R=(Wj.length?Wj:[{index:0,name:"Primary Display",width:0,height:0,scale_factor:1}]).map((L)=>`<option value="${L.index}"${q.monitor_index===L.index?" selected":""}>${J(L.name)}${L.width?` (${L.width}x${L.height})`:""}</option>`).join("");K=`
      <div class="profile-bar">
        <button type="button" class="prof-tab${f==="desktop"?" active-desktop":""}" id="tabDesktop">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></span>
          <div>
            <div class="prof-name">Desktop Profile <span class="prof-pill-tag" id="tagActiveDesktop" style="display:${N.effective_profile==="desktop"?"":"none"};">Active</span></div>
            <div class="prof-summary" id="sumDesktop">${J(Gj(W.desktop))}</div>
          </div>
        </button>
        <button type="button" class="prof-tab${f==="fullscreen"?" active-fullscreen":""}" id="tabFullscreen">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg></span>
          <div>
            <div class="prof-name">Fullscreen Profile <span class="prof-pill-tag" id="tagActiveFs" style="display:${N.effective_profile==="fullscreen"?"":"none"};background:rgba(167,139,250,0.25);color:#ede9fe;">Active</span></div>
            <div class="prof-summary" id="sumFullscreen">${J(Gj(W.fullscreen))}</div>
          </div>
        </button>
        <div class="prof-bar-actions">
          <div class="auto-row"><span>Auto-Switch</span><button type="button" class="switch${W.auto_switch_fullscreen?" on":""}" id="swAutoFs" role="switch" aria-label="Auto-Switch Fullscreen Profile" aria-checked="${W.auto_switch_fullscreen}"></button></div>
          <button type="button" class="action-mode-btn${q.action==="hide"?" hide-mode":""}" id="btnProfAction">${q.action==="hide"?"Mode: Hide All":"Mode: Switch Preset"}</button>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Appearance &amp; Dock Edge</span><span class="badge-edit${f==="desktop"?" desktop":""}">${f==="desktop"?"Desktop":"Fullscreen"}</span></h2>
        <div class="mini-cluster-box" id="miniPreviewBox">${E}</div>
        <div class="seg-pills">
          <button type="button" class="seg-pill${q.style==="orb"?" active":""}" data-style="orb">Micro Orb</button>
          <button type="button" class="seg-pill${q.style==="chip"?" active":""}" data-style="chip">Game Chip</button>
          <button type="button" class="seg-pill${q.style==="liquid"?" active":""}" data-style="liquid">Liquid Mini</button>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Widget Size (24–62 px)</span><strong id="lblSizeVal">${q.size_px} px</strong></div>
          <input type="range" id="sizeRange" aria-label="Widget Size" min="24" max="62" value="${q.size_px}" />
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Idle Opacity</span><strong id="lblOpacityVal">${Math.round(q.opacity*100)}%</strong></div>
          <input type="range" id="opacityRange" aria-label="Idle Opacity" min="35" max="100" value="${Math.round(q.opacity*100)}" />
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Position Along Edge</span><strong id="lblOffsetVal">${Math.round(q.edge_offset_ratio*100)}%</strong></div>
          <input type="range" id="offsetRange" aria-label="Position Along Edge" min="0" max="100" value="${Math.round(q.edge_offset_ratio*100)}" />
        </div>
        <div class="ctrl-row">
          <label class="ctrl-label" for="monSelect"><span>Target Monitor</span></label>
          <select id="monSelect" class="dark-select">${R}</select>
        </div>
        <div class="ctrl-row" style="margin-bottom:0;">
          <div class="ctrl-label"><span>Dock Edge &amp; Layout (Rail A)</span><strong id="lblEdgeAVal">${i[q.dock]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${q.dock==="left"?" active":""}" data-edge="left">Left</button>
            <button type="button" class="edge-btn${q.dock==="right"?" active":""}" data-edge="right">Right</button>
            <button type="button" class="edge-btn${q.dock==="top"?" active":""}" data-edge="top">Top Bar</button>
            <button type="button" class="edge-btn${q.dock==="bottom"?" active":""}" data-edge="bottom">Bottom</button>
          </div>
        </div>
        ${H}
        <div class="prof-switches">
          <div class="t-row"><span>Peek Half-Hide</span><button type="button" class="switch${q.peek?" on":""}" id="swPeek" role="switch" aria-label="Peek Half-Hide" aria-checked="${q.peek}"></button></div>
          <div class="t-row"><span>Auto-Ghost</span><button type="button" class="switch${q.auto_ghost?" on":""}" id="swGhost" role="switch" aria-label="Auto-Ghost" aria-checked="${q.auto_ghost}"></button></div>
          <div class="t-row"><span>Lock Edge Drag</span><button type="button" class="switch${q.lock_position?" on":""}" id="swLock" role="switch" aria-label="Lock Edge Drag" aria-checked="${q.lock_position}"></button></div>
          <div class="t-row"><span id="lblEcoText">Eco Poll (${q.eco_poll?"1.5s":"1.0s"})</span><button type="button" class="switch${q.eco_poll?" on":""}" id="swEco" role="switch" aria-label="Eco Poll" aria-checked="${q.eco_poll}"></button></div>
          <div class="t-row"><span>Preview Profile</span><button type="button" class="switch${W.active_profile_override===f?" on":""}" id="swPreview" role="switch" aria-label="Preview Profile" aria-checked="${W.active_profile_override===f}"></button></div>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Widgets in This Profile</span><span class="badge-edit${f==="desktop"?" desktop":""}">${q.widgets.length+F.length} Active</span></h2>
        <div class="cat-label" id="lblRailACat">Rail A (${q.widgets.length} · ${i[q.dock]}) — Click A&#8644;B to split</div>
        <div class="reorder-strip">${C}</div>
        ${v}
        ${D}
      </div>

      <div class="panel-card full">
        <div class="bottom-grid">
          <div>
            <h2 class="panel-heading" style="margin-bottom:6px;">Fullscreen Detection &amp; Global Hotkey</h2>
            <div class="detect-note">
              Status: <strong id="profFsStatus" style="color:#e2e8f0;">Normal Desktop</strong> ·
              Hotkey <strong style="color:#67e8f9;">Ctrl+Alt+G</strong> toggles Ghost Mode even over Admin windows. Hold <strong style="color:#67e8f9;">Alt</strong> while hovering to interact.
            </div>
          </div>
          <div class="tier-stack">
            <div class="tier-pill connected">
              <span class="dot" style="background:var(--emerald);"></span>
              <div>Tier 1 Zero-Admin: Connected<span class="tier-sub">sysinfo + NVML + DXGI/PDH + Wi-Fi + Audio + Battery + ICMP Ping</span></div>
            </div>
            <div class="tier-pill optional">
              <span class="dot" id="profT2Dot" style="background:${j.tier2_connected?"var(--emerald)":"var(--sky)"};"></span>
              <div><span id="profT2Head">Tier 2 Sensor Service</span><span class="tier-sub">PawnIO IntelMSR Temp/RAPL, NVMe SMART &amp; ETW FPS via Named Pipe</span></div>
            </div>
          </div>
        </div>
      </div>
    `}else if(k==="overview")_=!0,K=`
      <div class="ov-grid">
        <div class="panel-card"><div class="card-title">CPU Compute</div><div class="card-metric" id="ovCpuVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovCpuSub">—</div></div>
        <div class="panel-card"><div class="card-title">RAM &amp; Swap</div><div class="card-metric" id="ovRamVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovRamSub">—</div></div>
        ${j.gpus.map((Q)=>`<div class="panel-card"><div class="card-title">${Q.short_name.toLowerCase()==="igpu"?"iGPU":`${J(Q.short_name)} (${Q.is_discrete?"dGPU":"iGPU"})`}</div><div style="font-size:12px;margin:4px 0 8px;color:var(--text-secondary);">${J(Q.name)}</div><div class="card-metric" data-ov-gpu-val="${J(Q.id)}" style="font-size:18px;">—</div><div data-ov-gpu-sub="${J(Q.id)}" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);margin-top:4px;">—</div></div>`).join("")}
        <div class="panel-card"><div class="card-title">Foreground App</div><div class="card-metric" id="ovFgVal" style="font-size:18px;margin:8px 0;">—</div><div class="tier-sub" id="ovFgSub">—</div></div>
        <div class="panel-card"><div class="card-title">Wi-Fi Signal</div><div class="card-metric" id="ovWifiVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovWifiSub">—</div></div>
        <div class="panel-card"><div class="card-title">Ping &amp; Jitter</div><div class="card-metric" id="ovPingVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovPingSub">—</div></div>
        <div class="panel-card"><div class="card-title">Battery &amp; Power</div><div class="card-metric" id="ovBatVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovBatSub">—</div></div>
        <div class="panel-card"><div class="card-title">FPS / 1% Low</div><div class="card-metric" id="ovFpsVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovFpsSub">—</div></div>
        <div class="panel-card"><div class="card-title">Audio (Speaker / Mic)</div><div class="card-metric" id="ovAudVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovAudSub">—</div></div>
        <div class="panel-card"><div class="card-title">Clock &amp; Uptime</div><div class="card-metric" id="ovClkVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovClkSub">—</div></div>
      </div>
      <div class="panel-card full">
        <h2 class="panel-heading">Top Memory Processes</h2>
        <div class="driver-list">${[0,1,2,3,4].map((Q)=>`<div class="driver-row"><span class="drv-name" id="ovProcName${Q}">—</span><span class="drv-spd" id="ovProcMem${Q}">—</span><span></span><span></span></div>`).join("")}</div>
      </div>
    `;else if(k==="alerts"){_=!0;let Z={hide_all:"Hide All",force_fullscreen:"Force Fullscreen",force_desktop:"Force Desktop"},Q=Zj.map((V)=>`<option value="${J(V)}">${J(V)}</option>`).join(""),G=(W.app_rules||[]).map((V,E)=>`<span class="rule-chip">
          <span>${J(V.exe)}</span>
          <span class="rule-badge ${V.behavior}">${Z[V.behavior]}</span>
          <button type="button" class="rule-del-btn" data-del-rule="${E}" aria-label="Remove rule for ${J(V.exe)}" title="Remove rule">&#215;</button>
        </span>`).join("");K=`
      <div class="panel-card">
        <h2 class="panel-heading">Smart Alert Thresholds</h2>
        <div class="form-grid">
          <label class="field">GPU Temp Alert (°C)<input type="number" id="alGpu" min="40" max="110" value="${W.alerts.gpu_temp_c}"/></label>
          <label class="field">CPU Temp Alert (°C)<input type="number" id="alCpu" min="40" max="110" value="${W.alerts.cpu_temp_c}"/></label>
          <label class="field">Battery Low (%)<input type="number" id="alBat" min="5" max="60" value="${W.alerts.battery_low_pct}"/></label>
          <label class="field">Disk Used Alert (%)<input type="number" id="alDisk" min="50" max="99" value="${W.alerts.disk_used_pct}"/></label>
          <label class="field">Ping High Alert (ms)<input type="number" id="alPing" min="20" max="1000" value="${W.alerts.ping_ms}"/></label>
        </div>
        <div style="margin-top:12px;display:flex;align-items:center;gap:12px;">
          <button type="button" class="primary-btn" id="btnSaveAlerts">Save Alert Thresholds</button>
          <span class="status-msg" id="alertStatusMsg" style="margin-top:0;display:none;"></span>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row">
          <h2 class="panel-heading" style="margin:0;">Smart Per-App Profile Rules Builder</h2>
          <button type="button" class="mini-link-btn" id="btnRefreshApps">Refresh Running Apps</button>
        </div>
        <div class="tier-sub" style="margin-top:4px;">Match foreground executable names to force Desktop, force Fullscreen (even windowed), or hide all rails when fullscreen.</div>
        <div class="rule-builder-row">
          <label class="field">Running App
            <select id="ruleAppSelect" class="dark-select">
              <option value="">-- pick running exe --</option>
              ${Q}
            </select>
          </label>
          <label class="field">Or Custom EXE
            <input type="text" id="ruleCustomExe" class="rule-text-input" placeholder="e.g. eldenring.exe"/>
          </label>
          <label class="field">Behavior
            <select id="ruleBehavior" class="dark-select">
              <option value="hide_all">Hide All (Fullscreen)</option>
              <option value="force_fullscreen">Force Fullscreen Profile</option>
              <option value="force_desktop">Force Desktop Profile</option>
            </select>
          </label>
          <button type="button" class="primary-btn" id="btnAddRule" style="height:31px;padding:0 14px;">Add Rule</button>
        </div>
        <div class="rule-chip-list">${G||'<span style="font-size:10px;color:var(--text-muted);">No per-app rules configured yet.</span>'}</div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `}else if(k==="sensors")_=!0,K=`
      <div class="panel-card">
        <h2 class="panel-heading">Split-Privilege Windows Sensor Engine</h2>
        <div class="tier-stack">
          <div class="tier-pill connected">
            <span class="dot" style="background:var(--emerald);"></span>
            <div>Tier 1 Zero-Admin Engine — Active<span class="tier-sub" id="senTier1Sub">—</span></div>
          </div>
          <div class="tier-pill optional">
            <span class="dot" id="senPawnDot" style="background:var(--amber);"></span>
            <div><span id="senPawnHead">PawnIO Driver</span><span class="tier-sub">Signed Ring-0 driver (namazso/PawnIO) with embedded official IntelMSR.bin for direct CPU package temperature &amp; RAPL wattage.</span></div>
          </div>
          <div class="tier-pill optional">
            <span class="dot" id="senT2Dot" style="background:var(--sky);"></span>
            <div><span id="senT2Head">Tier 2 Elevated Sensor Service</span><span class="tier-sub">Adds zero-injection ETW FPS/1% Low, HWiNFO Shared Memory / PawnIO / LibreHardwareMonitor CPU Package Temp &amp; Power, and elevated NVMe SMART polling via \\\\.\\pipe\\edgegauge_telemetry.</span></div>
          </div>
        </div>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" class="primary-btn" id="btnStartTier2">Start Now (Session UAC)</button>
          <button type="button" class="secondary-btn" id="btnInstallTask">Install Login Task (One-Time UAC)</button>
          <button type="button" class="secondary-btn" id="btnStopTier2">Stop Helper</button>
          <button type="button" class="danger-btn" id="btnRemoveTask">Remove Task</button>
        </div>
        <div class="tier-sub" style="margin-top:8px;">Tier 2 runs silently in the background with no console window — once connected, no further step is required.</div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;else if(k==="about"){_=!0;let Z=u||{product_name:"EdgeGauge",version:"0.5.0",author:"Yutthaphon Inchaiya",copyright:"Copyright (c) 2026 Yutthaphon Inchaiya",license:"MIT License",license_text:"MIT License — see LICENSE in repository.",third_party_notices:"See THIRD_PARTY_NOTICES.md in repository.",repository_url:"https://github.com/yutthaphon/EdgeGauge",website_url:"https://yutthaphon.github.io/EdgeGauge/",releases_url:"https://github.com/yutthaphon/EdgeGauge/releases",author_url:"https://github.com/yutthaphon",tauri_version:"2",arch:"x86_64"},Q=W.auto_check_updates!==!1,G=Boolean(Y?.update_available&&Y?.latest_version&&W.skipped_update_version===Y.latest_version),V=Y?.checked_at_unix?new Date(Y.checked_at_unix*1000).toLocaleString():null,E=Y?.asset_size_bytes?` (${(Y.asset_size_bytes/1048576).toFixed(2)} MB)`:"",D=`<span class="about-pill">v${J(Z.version)} — Click Check Now to query GitHub</span>`;if(d)D='<span class="about-pill cyan">Checking GitHub Releases…</span>';else if(Y?.error)D=`<span class="about-pill amber">${J(Y.error)}</span>`;else if(Y?.update_available&&Y.latest_version)D=`<span class="about-pill emerald">Update Available · v${J(Y.latest_version)}${G?" (Skipped)":""}</span>`;else if(Y)D=`<span class="about-pill emerald">Up to date · v${J(Z.version)}</span>`;let X=Y?.update_available?`
        <div class="about-update-details">
          <div class="inline-hdr-row" style="flex-wrap:wrap;">
            <div>
              <div style="font-size:12.5px;font-weight:700;">${J(Y.release_name||`EdgeGauge v${Y.latest_version}`)}</div>
              ${Y.published_at?`<div style="font-size:10px;font-family:var(--font-mono);color:var(--text-muted);">Published: ${J(Y.published_at.slice(0,10))}</div>`:""}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${Y.download_url?`<button type="button" class="primary-btn" id="btnInstallUpdate" ${s?"disabled":""}>${s?"Installing Update…":"Install &amp; Restart (SHA-256 /S)"}</button>`:""}
              ${Y.download_url?`<button type="button" class="secondary-btn" id="btnDownloadUpdate">Download Setup${J(E)}</button>`:""}
              <button type="button" class="secondary-btn" id="btnOpenRelease">Release Page &#8599;</button>
              ${Y.latest_version?`<button type="button" class="secondary-btn" id="btnSkipUpdate">${G?`Unskip v${J(Y.latest_version)}`:`Skip v${J(Y.latest_version)}`}</button>`:""}
            </div>
          </div>
          <div class="about-prog-box" id="aboutInstallBox" style="display:${b?"":"none"};">
            <div class="inline-hdr-row">
              <span id="aboutProgMsg" style="font-size:11px;color:#bbf7d0;font-weight:600;">${J(b?.message||"")}</span>
              <span id="aboutProgPct" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);">${b?`${Math.round(b.percent)}%`:""}</span>
            </div>
            <div class="about-prog-track"><div class="about-prog-fill" id="aboutProgFill" style="width:${b?Math.max(2,Math.min(100,b.percent)):2}%;"></div></div>
          </div>
          ${Y.release_notes?`<pre class="about-pre" style="max-height:165px;">${J(Y.release_notes.trim())}</pre>`:""}
        </div>`:"",v=[{name:"Tauri v2",license:"MIT / Apache-2.0",role:"Multi-window WebView2 shell, tray icon & standalone bundle"},{name:"windows-rs",license:"MIT / Apache-2.0",role:"Win32, DXGI, PDH, WinHTTP, ICMP, Core Audio, ETW & Named Pipes"},{name:"PawnIO IntelMSR.bin",license:"LGPL-2.1-or-later",role:"Replaceable signed Intel MSR temperature & RAPL wattage module"},{name:"nvml-wrapper & sysinfo",license:"MIT / Apache-2.0",role:"Multi-NVIDIA NVML telemetry, CPU, memory & process inspection"},{name:"parking_lot & serde",license:"MIT / Apache-2.0",role:"Thread-safe state locking, atomic config & IPC serialization"},{name:"sha2",license:"MIT / Apache-2.0",role:"SHA-256 verification for GitHub Release Setup installers"}].map((R)=>`<div class="about-credit-row">
          <div style="min-width:0;">
            <div style="font-size:11.5px;font-weight:600;color:var(--text-primary);">${J(R.name)}</div>
            <div style="font-size:9.8px;color:var(--text-secondary);">${J(R.role)}</div>
          </div>
          <span class="about-pill" style="flex-shrink:0;">${J(R.license)}</span>
        </div>`).join(""),H=p==="license"?Z.license_text:Z.third_party_notices;K=`
      <div class="panel-card">
        <div class="about-hero">
          <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
            <div class="about-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="20" stroke="rgba(255,255,255,0.14)" stroke-width="5.5"/>
                <circle cx="32" cy="32" r="20" stroke="url(#egAboutArc)" stroke-width="5.5" stroke-dasharray="94 126" stroke-linecap="round" transform="rotate(-90 32 32)"/>
                <circle cx="32" cy="32" r="6" fill="#22d7a5"/>
                <defs><linearGradient id="egAboutArc" x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#22c55e"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs>
              </svg>
            </div>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <h2 style="margin:0;font-size:17px;font-weight:800;">${J(Z.product_name)}</h2>
                <span class="about-pill emerald">v${J(Z.version)}</span>
                <span class="about-pill cyan">${J(Z.license)}</span>
                <span class="about-pill">${J(Z.arch.toUpperCase())}</span>
              </div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:5px;line-height:1.45;">
                Zero-Admin floating multi-widget system monitor &amp; auto-switching fullscreen game HUD for Windows 10/11 — Dual-Rail Micro Orbs, signed PawnIO IntelMSR/RAPL, and zero-injection ETW DxgKrnl FPS.
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;flex-shrink:0;">
            <button type="button" class="primary-btn" id="btnAboutGithub">GitHub Repo &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutWebsite">Website &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutReleases">Releases &#8599;</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:10px;">
          <h2 class="panel-heading" style="margin:0;">Software Updates (GitHub Releases)</h2>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text-secondary);cursor:pointer;">
              <span>Auto-check on startup</span>
              <button type="button" class="switch${Q?" on":""}" id="swAutoUpdate" role="switch" aria-label="Auto-check updates on startup" aria-checked="${Q}"></button>
            </label>
            <button type="button" class="primary-btn" id="btnCheckUpdate" ${d?"disabled":""}>
              <svg class="${d?"spin":""}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
              <span>${d?"Checking…":"Check Now"}</span>
            </button>
          </div>
        </div>

        <div class="about-kv-list">
          <div class="about-kv-row">
            <span class="about-kv-k">Version Status</span>
            <span class="about-kv-v">${D}</span>
          </div>
          ${Y?`
          <div class="about-kv-row">
            <span class="about-kv-k">Installed → Latest</span>
            <span class="about-kv-v" style="font-family:var(--font-mono);font-size:11px;">
              v${J(Y.current_version)} → ${Y.latest_version?`<strong style="color:${Y.update_available?"#86efac":"var(--text-primary)"};">v${J(Y.latest_version)}</strong>`:"—"}
              ${V?`<span style="color:var(--text-muted);font-size:9.5px;margin-left:6px;">(${J(V)})</span>`:""}
            </span>
          </div>`:""}
        </div>
        ${X}
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>

      <div class="about-grid-2">
        <div class="panel-card">
          <h2 class="panel-heading">Application &amp; Author</h2>
          <div class="about-kv-list">
            <div class="about-kv-row">
              <span class="about-kv-k">Version</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);">
                v${J(Z.version)}
                <button type="button" class="mini-link-btn" id="btnCopyVersion">${qj==="version"?"Copied ✓":"Copy"}</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Author</span>
              <span class="about-kv-v">
                ${J(Z.author)}
                <button type="button" class="mini-link-btn" id="btnAboutAuthor">@yutthaphon &#8599;</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">License</span>
              <span class="about-kv-v"><span class="about-pill emerald">${J(Z.license)}</span></span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Copyright</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">${J(Z.copyright)}</span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Runtime Stack</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">Rust · Tauri v${J(Z.tauri_version)} · WebView2 · WinHTTP</span>
            </div>
          </div>
          <div style="font-size:10px;color:var(--text-secondary);margin-top:10px;line-height:1.45;">
            Released as open-source software under the MIT License. Optional PawnIO IntelMSR module remains replaceable under LGPL-2.1-or-later.
          </div>
        </div>

        <div class="panel-card">
          <h2 class="panel-heading">Open-Source Credits</h2>
          <div class="about-kv-list">${v}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:9px;">
          <div class="seg-pills" style="margin:0;">
            <button type="button" class="seg-pill${p==="license"?" active":""}" id="btnTabLicense" style="padding:4px 10px;">MIT License</button>
            <button type="button" class="seg-pill${p==="notices"?" active":""}" id="btnTabNotices" style="padding:4px 10px;">Third-Party Notices</button>
          </div>
          <button type="button" class="mini-link-btn" id="btnCopyLicense">${qj==="license"?"Copied ✓":"Copy Text"}</button>
        </div>
        <pre class="about-pre">${J(H.trim())}</pre>
      </div>
    `}else _=!0,K=`
      <div class="panel-card">
        <h2 class="panel-heading">Startup, Position &amp; Application Control</h2>
        <div class="t-row" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
          <div>
            <div style="font-size:12px;font-weight:600;">Launch EdgeGauge on Windows Startup</div>
            <div style="font-size:10px;color:var(--text-secondary);">Uses HKCU\\...\\Run (works without Admin rights)</div>
          </div>
          <button type="button" class="switch${W.autostart?" on":""}" id="swAutostart" role="switch" aria-label="Launch EdgeGauge on Windows Startup" aria-checked="${W.autostart}"></button>
        </div>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="secondary-btn" id="btnResetPos">Reset Rail Position</button>
          <button type="button" class="secondary-btn" id="btnToggleGhostMain">Toggle Ghost Mode (Ctrl+Alt+G)</button>
          <button type="button" class="danger-btn" id="btnQuitAll">Quit EdgeGauge Completely</button>
        </div>
        <div style="margin-top:14px;font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);overflow-wrap:anywhere;">
          Config path: ${J(N.config_path)}
        </div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;if(A.className=`win-content${_?" single-col":""}`,A.innerHTML=K,k==="profiles"){let Z=(Q,G)=>{let V=document.getElementById(Q);if(!V)return;V.addEventListener("pointerdown",()=>{o=Q}),V.addEventListener("input",()=>{let D=c();if(!D)return;G(D,Number(V.value)),x(),vj(45)});let E=()=>{let D=c();if(D)G(D,Number(V.value));if(o===Q)o=null;x(),m()};V.addEventListener("change",E),V.addEventListener("pointerup",()=>{if(o===Q)E()}),V.addEventListener("pointercancel",()=>{if(o===Q)E()}),V.addEventListener("blur",()=>{if(o===Q)E()})};document.getElementById("tabDesktop")?.addEventListener("click",()=>{f="desktop",h()}),document.getElementById("tabFullscreen")?.addEventListener("click",()=>{f="fullscreen",h()}),document.getElementById("swAutoFs")?.addEventListener("click",()=>{if(!W)return;if(W.auto_switch_fullscreen=!W.auto_switch_fullscreen,W.auto_switch_fullscreen)W.active_profile_override="auto";x(),m()}),document.getElementById("btnProfAction")?.addEventListener("click",()=>{let Q=c();if(!Q)return;Q.action=Q.action==="show"?"hide":"show",h(),m()}),A.querySelectorAll("button[data-style]").forEach((Q)=>{Q.addEventListener("click",()=>{let G=c();if(!G)return;G.style=Q.dataset.style,h(),m()})}),A.querySelectorAll("button[data-edge]").forEach((Q)=>{Q.addEventListener("click",()=>{let G=c();if(!G)return;G.dock=Q.dataset.edge,x(),m()})}),A.querySelectorAll("button[data-edge-b]").forEach((Q)=>{Q.addEventListener("click",()=>{let G=c();if(!G)return;G.dock_b=Q.dataset.edgeB,x(),m()})}),Z("sizeRange",(Q,G)=>{Q.size_px=Math.round(G)}),Z("opacityRange",(Q,G)=>{Q.opacity=G/100}),Z("offsetRange",(Q,G)=>{Q.edge_offset_ratio=G/100}),document.getElementById("monSelect")?.addEventListener("change",(Q)=>{let G=c();if(!G)return;G.monitor_index=Number(Q.target.value)||0,x(),m()}),document.getElementById("swPeek")?.addEventListener("click",()=>{let Q=c();if(!Q)return;Q.peek=!Q.peek,x(),m()}),document.getElementById("swGhost")?.addEventListener("click",()=>{let Q=c();if(!Q)return;Q.auto_ghost=!Q.auto_ghost,x(),m()}),document.getElementById("swLock")?.addEventListener("click",()=>{let Q=c();if(!Q)return;Q.lock_position=!Q.lock_position,x(),m()}),document.getElementById("swEco")?.addEventListener("click",()=>{let Q=c();if(!Q)return;Q.eco_poll=!Q.eco_poll,x(),m()}),document.getElementById("swPreview")?.addEventListener("click",()=>{if(!W)return;W.active_profile_override=W.active_profile_override===f?"auto":f,x(),m()}),A.querySelectorAll("button[data-reord]").forEach((Q)=>{Q.addEventListener("click",()=>{let G=Q;B("reorder_widget_in_profile",{profile:f,widgetId:G.dataset.reord,direction:Number(G.dataset.dir)}).catch(()=>{})})}),A.querySelectorAll("button[data-split]").forEach((Q)=>{Q.addEventListener("click",()=>{B("move_widget_rail",{profile:f,widgetId:Q.dataset.split}).catch(()=>{})})}),A.querySelectorAll("button[data-wtog]").forEach((Q)=>{Q.addEventListener("click",()=>{let G=c();if(!G)return;let V=Q.dataset.wtog;if(!G.widgets_b)G.widgets_b=[];let E=G.widgets_b.indexOf(V),D=G.widgets.indexOf(V);if(E>=0)G.widgets_b.splice(E,1);else if(D>=0)if(G.widgets.length>1)G.widgets.splice(D,1);else if(G.widgets_b.length>0)G.widgets.splice(D,1),G.widgets.push(G.widgets_b.shift());else return;else G.widgets.push(V);h(),m()})})}else if(k==="alerts")document.getElementById("btnSaveAlerts")?.addEventListener("click",()=>{if(!W)return;W.alerts.gpu_temp_c=Number(document.getElementById("alGpu").value)||85,W.alerts.cpu_temp_c=Number(document.getElementById("alCpu").value)||88,W.alerts.battery_low_pct=Number(document.getElementById("alBat").value)||20,W.alerts.disk_used_pct=Number(document.getElementById("alDisk").value)||90,W.alerts.ping_ms=Number(document.getElementById("alPing").value)||100,Fj(W),I="Saved alert thresholds.",x(),m()}),document.getElementById("btnRefreshApps")?.addEventListener("click",async()=>{try{Zj=await B("list_running_apps"),I=`Loaded ${Zj.length} running executables.`}catch(Z){I=`Refresh error: ${String(Z)}`}h()}),document.getElementById("btnAddRule")?.addEventListener("click",()=>{if(!W)return;let Z=document.getElementById("ruleCustomExe").value.trim().toLowerCase(),Q=document.getElementById("ruleAppSelect").value.trim().toLowerCase(),G=document.getElementById("ruleBehavior").value,V=Z||Q;if(!V){I="Select a running exe or type a custom executable name.",x();return}if(!W.app_rules)W.app_rules=[];let E=W.app_rules.find((D)=>D.exe===V);if(E)E.behavior=G;else W.app_rules.push({exe:V,behavior:G});Fj(W),I=`Saved rule for ${V}.`,h(),m()}),A.querySelectorAll("button[data-del-rule]").forEach((Z)=>{Z.addEventListener("click",()=>{if(!W)return;let Q=Number(Z.dataset.delRule);if(!Number.isNaN(Q)&&W.app_rules){let[G]=W.app_rules.splice(Q,1);Fj(W),I=G?`Removed rule for ${G.exe}.`:"",h(),m()}})});else if(k==="sensors")document.getElementById("btnStartTier2")?.addEventListener("click",async()=>{try{l="start",await B("start_tier2_helper"),I="Waiting for UAC approval to start Tier 2 helper silently..."}catch(Z){l=null,I=`Helper error: ${String(Z)}`}x()}),document.getElementById("btnInstallTask")?.addEventListener("click",async()=>{try{l="install",await B("install_tier2_task"),I="Waiting for UAC approval to install EdgeGaugeSensorHelper login task..."}catch(Z){l=null,I=`Install task error: ${String(Z)}`}x()}),document.getElementById("btnStopTier2")?.addEventListener("click",async()=>{l=null;try{await B("stop_tier2_helper"),I="Signaled Tier 2 helper to stop."}catch(Z){I=`Stop error: ${String(Z)}`}x()}),document.getElementById("btnRemoveTask")?.addEventListener("click",async()=>{l=null;try{await B("uninstall_tier2_task"),I="Requested UAC to stop helper and remove logon task."}catch(Z){I=`Remove task error: ${String(Z)}`}x()});else if(k==="startup")document.getElementById("swAutostart")?.addEventListener("click",async()=>{let Z=!W.autostart;try{await B("set_autostart",{enabled:Z}),W.autostart=Z,I=Z?"Enabled Windows startup.":"Disabled Windows startup."}catch(Q){I=`Startup error: ${String(Q)}`}x()}),document.getElementById("btnResetPos")?.addEventListener("click",()=>{B("reset_position").catch(()=>{}),I="Reset rail position to screen edge.",x()}),document.getElementById("btnToggleGhostMain")?.addEventListener("click",()=>{B("toggle_ghost_override").catch(()=>{})}),document.getElementById("btnQuitAll")?.addEventListener("click",()=>{B("quit_app").catch(()=>{})});else if(k==="about"){let Z=(X)=>{B("open_external_url",{url:X}).catch((C)=>{I=`Link error: ${String(C)}`,x()})},Q=(X,C)=>{navigator.clipboard?.writeText(C).then(()=>{if(qj=X,$j!==null)window.clearTimeout($j);$j=window.setTimeout(()=>{$j=null,qj=null,h()},1600),h()}).catch(()=>{})},G=u?.repository_url||"https://github.com/yutthaphon/EdgeGauge",V=u?.website_url||"https://yutthaphon.github.io/EdgeGauge/",E=u?.releases_url||"https://github.com/yutthaphon/EdgeGauge/releases",D=u?.author_url||"https://github.com/yutthaphon";document.getElementById("btnAboutGithub")?.addEventListener("click",()=>Z(G)),document.getElementById("btnAboutWebsite")?.addEventListener("click",()=>Z(V)),document.getElementById("btnAboutReleases")?.addEventListener("click",()=>Z(E)),document.getElementById("btnAboutAuthor")?.addEventListener("click",()=>Z(D)),document.getElementById("swAutoUpdate")?.addEventListener("click",async()=>{let X=W.auto_check_updates===!1;try{W=await B("set_update_preferences",{autoCheck:X}),I=X?"Enabled automatic update checks on startup.":"Disabled automatic update checks on startup."}catch(C){I=`Update preference error: ${String(C)}`}h()}),document.getElementById("btnCheckUpdate")?.addEventListener("click",async()=>{d=!0,I="",h();try{Y=await B("check_for_updates")}catch(X){I=`Update check error: ${String(X)}`}finally{d=!1}h()}),document.getElementById("btnInstallUpdate")?.addEventListener("click",async()=>{if(!Y?.download_url||s)return;s=!0,I="",b={stage:"starting",percent:2,downloaded_bytes:0,total_bytes:0,sha256_verified:!1,message:"Preparing secure download…"},h();try{await B("install_update",{downloadUrl:Y.download_url,sha256Url:Y.sha256_url,assetName:Y.asset_name})}catch(X){s=!1,b=null,I=`Update install failed: ${String(X)}`,h()}}),document.getElementById("btnDownloadUpdate")?.addEventListener("click",()=>{if(Y?.download_url)Z(Y.download_url)}),document.getElementById("btnOpenRelease")?.addEventListener("click",()=>{Z(Y?.release_url||E)}),document.getElementById("btnSkipUpdate")?.addEventListener("click",async()=>{if(!Y?.latest_version)return;let X=W?.skipped_update_version===Y.latest_version;try{W=await B("set_update_preferences",{skippedVersion:X?"":Y.latest_version}),I=X?`Unskipped v${Y.latest_version}.`:`Skipped update banner for v${Y.latest_version}.`}catch(C){I=`Skip error: ${String(C)}`}h()}),document.getElementById("btnTabLicense")?.addEventListener("click",()=>{p="license",h()}),document.getElementById("btnTabNotices")?.addEventListener("click",()=>{p="notices",h()}),document.getElementById("btnCopyVersion")?.addEventListener("click",()=>{let X=u?.version||"0.5.0",C=u?.tauri_version||"2",v=u?.arch||"x86_64";Q("version",`EdgeGauge v${X} (Tauri v${C}, Windows ${v})`)}),document.getElementById("btnCopyLicense")?.addEventListener("click",()=>{let X=p==="license"?u?.license_text||"":u?.third_party_notices||"";Q("license",X)})}if(x(),M>0)A.scrollTop=M}function Lj(){if(r==="rail"||r==="rail_b")yj();else if(r==="flyout")hj();else h()}async function fj(){if(r==="flyout")document.addEventListener("keydown",(q)=>{if(q.key==="Escape")B("hide_flyout").catch(()=>{})});try{let q=await B("get_app_snapshot");if(W=q.config,j=q.telemetry,N=q.runtime,r==="settings")Wj=await B("list_monitors").catch(()=>[]),u=await B("get_app_about_info").catch(()=>null),Y=await B("get_update_status").catch(()=>null);if(Lj(),r==="settings")await n.event.listen("edgegauge://update-status",(F)=>{Y=F.payload,d=!1,h()}),await n.event.listen("edgegauge://update-install-progress",(F)=>{b=F.payload,h()}),await n.event.listen("edgegauge://navigate",(F)=>{if(F.payload.tab==="about"){if(k="about",F.payload.check_updates)d=!0;I="",h()}});await n.event.listen("edgegauge://tick",(F)=>{if(j=F.payload.telemetry,N=F.payload.runtime,r==="flyout"&&Ij&&!N.flyout_visible)return;Lj()}),await n.event.listen("edgegauge://config",(F)=>{if(N=F.payload.runtime,r==="settings"&&(e!==null||zj>0||o!==null)){x();return}W=F.payload.config,Lj()})}catch(q){T.innerHTML=`<div style="padding:16px;font-family:monospace;font-size:12px;color:#fecaca;background:rgba(15,23,42,0.92);border-radius:10px;">EdgeGauge boot error: ${J(String(q))}</div>`}}fj();})();

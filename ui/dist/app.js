(()=>{var n=window.__TAURI__,k=async(q,K)=>{if(!n)throw Error(`Tauri API unavailable for ${q}`);return n.core.invoke(q,K)},Mj=new URLSearchParams(window.location.search),m=n?.window.getCurrentWindow().label||Mj.get("window")||"settings";document.body.dataset.window=m;var P=document.getElementById("app"),Y=null,j=null,V=null,jj=[],t=[],S="desktop",R="profiles",E="",d=null,s=!1,Vj=!1,Wj=!1,Qj="",zj="",Kj="",e=null,Gj=0,Lj=0,c={left:"Left Rail",right:"Right Rail",top:"Top Bar",bottom:"Bottom Bar"},Bj={orb:"Micro Orb",chip:"Game Chip",liquid:"Liquid Mini"},$j=2*Math.PI*13,r=119.38;function Yj(q){let K=Math.floor(q/86400),X=Math.floor(q%86400/3600),W=Math.floor(q%3600/60);if(K>0)return`${K}d ${X}h`;if(X>0)return`${X}h ${W}m`;return`${W}m`}function Oj(q){if(q>=1073741824)return`${(q/1073741824).toFixed(2)} GB`;if(q>=1048576)return`${(q/1048576).toFixed(1)} MB`;if(q>=1024)return`${Math.round(q/1024)} KB`;return`${Math.round(q)} B`}function Xj(q){q.fullscreen_hide_apps=q.app_rules.filter((K)=>K.behavior==="hide_all").map((K)=>K.exe)}function Z(q){return q.replace(/[&<>"']/g,(K)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[K])}function Fj(q){if(q>=1099511627776)return`${(q/1099511627776).toFixed(1)}T`;if(q>=1073741824)return`${Math.round(q/1073741824)}G`;return`${Math.round(q/1048576)}M`}function p(q){if(q>=1048576)return`${(q/1048576).toFixed(1)} MB/s`;if(q>=1024)return`${(q/1024).toFixed(0)} KB/s`;return`${Math.round(q)} B/s`}function Hj(q,K,X){if(!q.length)return{line:"",area:""};let W=Math.max(131072,...q)*1.15,D=q.length>1?K/(q.length-1):K,C=q.map((L,J)=>[J*D,X-L/W*(X-6)-3]).map((L,J)=>(J===0?"M":"L")+L[0].toFixed(1)+","+L[1].toFixed(1)).join(" ");return{line:C,area:`${C} L${K},${X} L0,${X} Z`}}function Q(q,K){if(q&&q.textContent!==K)q.textContent=K}var Cj='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',_j='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',a=null,qj=0,w=null;function v(){return Y?Y[S]:null}function Aj(){if(a!==null)clearTimeout(a),a=null;if(!Y)return;let q=JSON.parse(JSON.stringify(Y));qj++,k("save_config",{config:q}).catch((K)=>console.error("save_config failed",K)).finally(()=>{qj=Math.max(0,qj-1)})}function b(){Aj()}function Ij(q=45){if(a!==null)clearTimeout(a);a=setTimeout(()=>{a=null,Aj()},q)}function Jj(q){if(q.action==="hide")return"Hidden Completely (Movie / Fullscreen)";let K=`${q.size_px}px`,X=q.widgets_b&&q.widgets_b.length?` (+${q.widgets_b.length} B)`:"";return`${c[q.dock]} · ${Bj[q.style]} ${K} · ${q.widgets.length}${X} Active${q.auto_ghost?" · Ghost":""}`}function Nj(q,K){let X=[];for(let W of q.widgets){let D=K.get(W);if(D)X.push({item:D,rail:"A"})}for(let W of q.widgets_b||[]){let D=K.get(W);if(D)X.push({item:D,rail:"B"})}return X}function Pj(q,K,X){if(!V)return;document.documentElement.style.setProperty("--orb-size",`${K.size_px}px`),document.documentElement.style.setProperty("--orb-idle-opacity",String(K.opacity));let W=document.getElementById("railBox");if(W)W.className=`widget-rail ${X?"dir-horizontal":"dir-vertical"} style-${K.style}${V.ghost_effective?" is-ghost":""}${V.alt_interacting?" alt-unlocked":""}`;for(let D of q){let A=P.querySelector(`button[data-wid="${CSS.escape(D.id)}"]`);if(!A)continue;let C=D.alert?"#ef4444":D.color,L=`${D.label}: ${D.mgr_val}`;if(A.title!==L)A.title=L;if(A.classList.toggle("is-alert",D.alert),K.style==="chip"){let J=A.querySelector(".m-chip-dot");if(J&&J.style.background!==C)J.style.background=C;Q(A.querySelector(".m-chip-tag"),D.tag),Q(A.querySelector(".m-chip-val"),D.chip_val)}else{let J=A.querySelector(".wave-lvl");if(J)J.style.top=`${100-Math.max(5,Math.min(98,D.pct))}%`;let z=A.querySelector(".wave-fill");if(z&&z.style.background!==C)z.style.background=C;let H=A.querySelector("circle.ring-fg");if(H){let I=($j*(1-Math.max(0,Math.min(100,D.pct))/100)).toFixed(2);H.setAttribute("stroke",C),H.setAttribute("stroke-dashoffset",I)}Q(A.querySelector(".m-orb-val"),D.orb_val),Q(A.querySelector(".m-orb-tag"),D.tag)}}}function Ej(){if(!Y||!j||!V)return;let q=Y[V.effective_profile],K=m==="rail_b",X=K?"rail_b":"rail",W=K?q.dock_b:q.dock,D=K?q.widgets_b||[]:q.widgets,A=W==="top"||W==="bottom",C=new Map(j.catalog.map((F)=>[F.id,F])),L=D.map((F)=>C.get(F)).filter((F)=>Boolean(F)),J=K?L:L.length?L:j.catalog.slice(0,1);if(K&&J.length===0){Qj="__empty__",P.innerHTML="";return}let z=`${q.style}|${A?"H":"V"}|${q.lock_position?"L":"U"}|${J.map((F)=>F.id).join(",")}`;if(z===Qj&&document.getElementById("railBox")){Pj(J,q,A);return}Qj=z;let H=J.map((F)=>{let O=F.alert?"#ef4444":F.color;if(q.style==="chip")return`<button type="button" class="m-chip${F.alert?" is-alert":""}" data-wid="${Z(F.id)}" title="${Z(F.label)}: ${Z(F.mgr_val)}">
          <span class="m-chip-left">
            <span class="m-chip-dot" style="background:${O};"></span>
            <span class="m-chip-tag">${Z(F.tag)}</span>
          </span>
          <span class="m-chip-val">${Z(F.chip_val)}</span>
        </button>`;let U=($j*(1-Math.max(0,Math.min(100,F.pct))/100)).toFixed(2);return`<button type="button" class="m-orb${F.alert?" is-alert":""}" data-wid="${Z(F.id)}" title="${Z(F.label)}: ${Z(F.mgr_val)}">
        <div class="wave-clip"><div class="wave-lvl" style="top:${100-Math.max(5,Math.min(98,F.pct))}%;"><div class="wave-fill" style="background:${O};"></div></div></div>
        <svg class="ring" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2" />
          <circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${$j.toFixed(2)}" stroke-dashoffset="${U}" />
        </svg>
        <div class="m-orb-text">
          <span class="m-orb-val">${Z(F.orb_val)}</span>
          <span class="m-orb-tag">${Z(F.tag)}</span>
        </div>
      </button>`}).join(""),I=q.lock_position?"":`<div class="rail-grip" id="railGrip" title="Drag ${K?"Rail B":"Rail A"} to snap to any edge or monitor"></div>`;P.innerHTML=`<div class="rail-shell" id="railShell">
    <div class="widget-rail ${A?"dir-horizontal":"dir-vertical"} style-${q.style}${V.ghost_effective?" is-ghost":""}${V.alt_interacting?" alt-unlocked":""}" id="railBox">
      ${I}
      ${H}
    </div>
  </div>`,document.documentElement.style.setProperty("--orb-size",`${q.size_px}px`),document.documentElement.style.setProperty("--orb-idle-opacity",String(q.opacity));let M=document.getElementById("railShell");if(M.onmouseenter=()=>k("set_rail_hovered",{hovered:!0,railLabel:X}).catch(()=>{}),M.onmouseleave=()=>k("set_rail_hovered",{hovered:!1,railLabel:X}).catch(()=>{}),document.getElementById("railGrip")?.addEventListener("pointerdown",(F)=>{let O=F;if(O.button!==0)return;O.preventDefault();let U=window.devicePixelRatio||1;k("begin_rail_drag",{railLabel:X,grabOffsetX:Math.round(O.clientX*U),grabOffsetY:Math.round(O.clientY*U)}).catch(()=>{})}),document.getElementById("railBox")?.addEventListener("pointerdown",(F)=>{let O=F;if(O.button!==0||!Y||!V)return;let U=O.target;if(U&&U.closest("button[data-wid], #railGrip"))return;if(Y[V.effective_profile].lock_position||V.ghost_effective&&!V.alt_interacting)return;O.preventDefault();let _=window.devicePixelRatio||1;k("begin_rail_drag",{railLabel:X,grabOffsetX:Math.round(O.clientX*_),grabOffsetY:Math.round(O.clientY*_)}).catch(()=>{})}),M.querySelectorAll("button[data-wid]").forEach((F)=>{let O=0;F.addEventListener("pointerdown",(U)=>{let N=U;if(N.button!==0)return;O=performance.now();let _=window.devicePixelRatio||1;k("on_rail_orb_press",{railLabel:X,grabOffsetX:Math.round(N.clientX*_),grabOffsetY:Math.round(N.clientY*_)}).catch(()=>{})}),F.addEventListener("click",(U)=>{if(U.detail===0&&performance.now()-O>180)k("toggle_flyout",{railLabel:X}).catch(()=>{})}),F.addEventListener("contextmenu",(U)=>{U.preventDefault(),k("open_settings").catch(()=>{})})}),e)e.disconnect();let x=()=>{let F=M.getBoundingClientRect(),O=Math.max(40,Math.ceil(F.width)),U=Math.max(36,Math.ceil(F.height));if(O!==Gj||U!==Lj)Gj=O,Lj=U,k("sync_rail_bounds",{width:O,height:U,railLabel:X}).catch(()=>{})};e=new ResizeObserver(x),e.observe(M),requestAnimationFrame(x)}function Dj(){if(!Y||!j||!V)return;let q=Y[V.effective_profile],K=new Map(j.catalog.map(($)=>[$.id,$])),X=Nj(q,K),W=new Set(X.map(($)=>$.item.id)),D=X.length,A=Y.active_profile_override==="auto"?`${V.effective_profile==="fullscreen"?"Fullscreen":"Desktop"} (Auto)`:`${V.effective_profile==="fullscreen"?"Fullscreen":"Desktop"} (Manual)`,C=document.getElementById("flyProfPill");if(C)C.className=`hdr-pill ${V.effective_profile==="fullscreen"?"prof-fullscreen":"prof-desktop"}`,Q(C,A);Q(document.getElementById("flyClkPill"),j.local_time_hhmm);let L=document.getElementById("flyBatPill");if(L)if(j.battery)L.style.display="",Q(L,`BAT ${Math.round(j.battery.pct)}%${j.battery.rate_w!=null?` · ${j.battery.rate_w>=0?"+":""}${j.battery.rate_w.toFixed(0)}W`:""}`);else L.style.display="none";let J=document.getElementById("flyPingPill");if(J)if(j.ping_ms!=null)J.style.display="",Q(J,`${j.ping_ms}ms`);else J.style.display="none";let z=document.getElementById("flyFpsPill");if(z)if(j.fps!=null)z.style.display="",Q(z,`${j.fps} FPS${j.fps_1pct_low!=null?` · 1%L ${j.fps_1pct_low}`:""}`);else z.style.display="none";Q(document.getElementById("flySyncCount"),`${D} Active`);for(let{item:$}of X){let B=P.querySelector(`[data-sync-tile="${CSS.escape($.id)}"]`);if(!B)continue;let u=$.alert?"#ef4444":$.color;B.classList.toggle("is-alert",$.alert);let l=B.querySelector(".drv-dot");if(l&&l.style.background!==u)l.style.background=u;let g=`${$.label}: ${$.mgr_val}`;if(B.getAttribute("title")!==g)B.setAttribute("title",g);Q(B.querySelector(".sync-tile-val"),$.mgr_val);let i=B.querySelector(".sync-mini-fill");if(i)i.style.width=`${Math.max(2,Math.min(100,$.pct)).toFixed(1)}%`,i.style.background=u;let Uj=B.querySelector(".sync-unpin-btn");if(Uj)Uj.disabled=D<=1}if(s)for(let $ of j.catalog){if(W.has($.id))continue;let B=P.querySelector(`[data-add-val="${CSS.escape($.id)}"]`);Q(B,$.mgr_val)}let H=(r*(1-j.cpu_load_pct/100)).toFixed(1),I=document.getElementById("flyCpuFg");if(I)I.setAttribute("stroke-dashoffset",H);Q(document.getElementById("flyCpuVal"),`${Math.round(j.cpu_load_pct)}%`);let M=[];if(j.cpu_temp_c!=null)M.push(`${Math.round(j.cpu_temp_c)}°C`);if(j.cpu_clock_ghz!=null)M.push(`${j.cpu_clock_ghz.toFixed(1)}G`);if(j.cpu_power_w!=null)M.push(`${j.cpu_power_w.toFixed(0)}W`);Q(document.getElementById("flyCpuSub"),M.join(" · ")||"Tier 1");for(let $ of j.gpus){let B=$.temp_c&&$.temp_c>=Y.alerts.gpu_temp_c?"#ef4444":$.is_discrete?"#f59e0b":"#a78bfa",u=(r*(1-Math.min(100,$.load_pct)/100)).toFixed(1),l=P.querySelector(`[data-gpu-fg="${CSS.escape($.id)}"]`);if(l)l.setAttribute("stroke",B),l.setAttribute("stroke-dashoffset",u);Q(P.querySelector(`[data-gpu-val="${CSS.escape($.id)}"]`),`${Math.round($.load_pct)}%`);let g=[];if($.temp_c!=null)g.push(`${Math.round($.temp_c)}°`);if($.clock_mhz!=null)g.push(`${($.clock_mhz/1000).toFixed(1)}G`);if($.vram_total_mb>0)g.push(`${Math.round($.vram_used_mb)}M`);if($.power_w!=null)g.push(`${$.power_w.toFixed(0)}W`);let i=g.length===1&&$.temp_c!=null?`${Math.round($.temp_c)}°C`:g.join(" · ");Q(P.querySelector(`[data-gpu-sub="${CSS.escape($.id)}"]`),i||($.is_discrete?"dGPU":"iGPU"))}Q(document.getElementById("flyRamMetric"),`${j.ram_used_gb.toFixed(1)} / ${j.ram_total_gb.toFixed(1)} GB · ${Math.round(j.ram_pct)}%`);let G=document.getElementById("flyRamFill");if(G)G.style.width=`${Math.min(100,j.ram_pct).toFixed(1)}%`;Q(document.getElementById("flySwapText"),`Swap: ${j.swap_used_gb.toFixed(1)} / ${j.swap_total_gb.toFixed(1)} GB (${Math.round(j.swap_pct)}%)`),Q(document.getElementById("flyFgText"),j.foreground_app?`Active: ${j.foreground_app.short_name} (${j.foreground_app.cpu_pct.toFixed(1)}% · ${Math.round(j.foreground_app.ram_mb)}M)`:"Active: —"),j.top_processes.slice(0,3).forEach(($,B)=>{Q(document.getElementById(`flyProcName${B}`),$.name),Q(document.getElementById(`flyProcMem${B}`),$.ram_mb>=1024?`${($.ram_mb/1024).toFixed(1)}G`:`${Math.round($.ram_mb)}M`)});let T=j.nets.filter(($)=>!$.is_virtual).reduce(($,B)=>$+B.down_bps,0),x=j.nets.filter(($)=>!$.is_virtual).reduce(($,B)=>$+B.up_bps,0);Q(document.getElementById("flyNetTotal"),`↓ ${p(T)} · ↑ ${p(x)}`),Q(document.getElementById("flyNetSess"),`Session ↓ ${Oj(j.session_down_bytes)} · ↑ ${Oj(j.session_up_bytes)}`),Q(document.getElementById("flyNetJit"),j.ping_jitter_ms!=null?`Jitter ±${j.ping_jitter_ms.toFixed(1)}ms · Loss ${Math.round(j.packet_loss_pct)}%`:"Physical NICs");let F=document.getElementById("flyWifiLine");if(F)if(j.wifi)F.style.display="",Q(document.getElementById("flyWifiLeft"),`Wi-Fi: ${j.wifi.ssid} · ${j.wifi.signal_pct}% (${j.wifi.rssi_dbm} dBm)`),Q(document.getElementById("flyWifiRight"),`${Math.round(j.wifi.rx_mbps)} / ${Math.round(j.wifi.tx_mbps)} Mbps`);else F.style.display="none";let O=Hj(j.net_history_down_bps,380,52),U=Hj(j.net_history_up_bps,380,52);document.getElementById("flyDownArea")?.setAttribute("d",O.area),document.getElementById("flyDownLine")?.setAttribute("d",O.line),document.getElementById("flyUpArea")?.setAttribute("d",U.area),document.getElementById("flyUpLine")?.setAttribute("d",U.line);for(let $ of j.nets.slice(0,5)){let B=`net_${$.id}`,u=P.querySelector(`[data-net-row="${CSS.escape(B)}"]`);if(!u)continue;Q(u.querySelector(".drv-down"),`↓ ${p($.down_bps)}`),Q(u.querySelector(".drv-up"),`↑ ${p($.up_bps)}`)}for(let $ of j.disks){let B=P.querySelector(`[data-disk-row="${CSS.escape($.id)}"]`);if(!B)continue;Q(B.querySelector(".val"),`${Fj($.free_bytes)} Free / ${Fj($.total_bytes)}${$.temp_c!=null?` · ${Math.round($.temp_c)}°C`:""}`);let u=B.querySelector(".bar-fill");if(u)u.style.width=`${Math.min(100,$.used_pct).toFixed(1)}%`,u.className=`bar-fill ${$.used_pct>=Y.alerts.disk_used_pct?"bar-amber":$.mount.startsWith("C")?"bar-cyan":"bar-emerald"}`;Q(B.querySelector(".disk-io-line"),`R: ${p($.read_bps)} · W: ${p($.write_bps)}`)}Q(document.getElementById("flyUtilHdr"),`${j.local_time_full} · Up ${Yj(j.uptime_secs)}`),Q(document.getElementById("flyUtilVol"),`VOL ${j.audio?j.audio.muted?"Muted":`${Math.round(j.audio.volume_pct)}%`:"—"}`),Q(document.getElementById("flyUtilMic"),`MIC ${j.audio&&j.audio.mic_muted!=null?j.audio.mic_muted?"OFF":"ON":"—"}`),Q(document.getElementById("flyUtilUp"),`UP ${Yj(j.uptime_secs)}`),Q(document.getElementById("flyUtilClk"),`CLK ${j.local_time_hhmm}`);let N=document.getElementById("flyGhost");if(N)N.classList.toggle("active",V.ghost_effective),N.setAttribute("aria-pressed",String(V.ghost_effective)),Q(N.querySelector(".fly-act-lbl"),V.ghost_effective?"Ghost On":"Ghost");let _=document.getElementById("flyPeek");if(_)_.classList.toggle("active",q.peek),_.setAttribute("aria-pressed",String(q.peek)),Q(_.querySelector(".fly-act-lbl"),q.peek?"Peek On":"Peek");let f=document.getElementById("flyLock");if(f){f.classList.toggle("active",q.lock_position),f.setAttribute("aria-pressed",String(q.lock_position)),f.setAttribute("aria-label",q.lock_position?"Unlock Rail Position":"Lock Rail Position"),Q(f.querySelector(".fly-act-lbl"),q.lock_position?"Locked":"Unlocked");let $=f.querySelector(".fly-act-icon"),B=q.lock_position?Cj:_j;if($&&$.getAttribute("data-lock-state")!==String(q.lock_position))$.setAttribute("data-lock-state",String(q.lock_position)),$.innerHTML=B}let o=document.getElementById("flyPin");if(o)o.classList.toggle("active",V.flyout_pinned),o.setAttribute("aria-pressed",String(V.flyout_pinned)),o.setAttribute("aria-label",V.flyout_pinned?"Unpin Full Widget":"Pin Full Widget"),Q(o.querySelector(".fly-act-lbl"),V.flyout_pinned?"Pinned":"Pin")}function kj(){if(!Y||!j||!V)return;let q=Y[V.effective_profile],K=new Map(j.catalog.map((G)=>[G.id,G])),X=Nj(q,K),W=new Set(X.map((G)=>G.item.id)),D=j.catalog.filter((G)=>!W.has(G.id)),A=[V.effective_profile,X.map((G)=>`${G.item.id}:${G.rail}`).join(","),s?"1":"0",j.gpus.map((G)=>G.id).join(","),j.disks.map((G)=>G.id).join(","),j.nets.slice(0,5).map((G)=>G.id).join(","),D.map((G)=>G.id).join(",")].join("|");if(A===zj&&document.getElementById("flyoutPanel")){Dj();return}zj=A;let C=document.querySelector(".fly-scroll")?.scrollTop??0,L=X.map(({item:G,rail:T})=>{let x=G.alert?"#ef4444":G.color;return`<div class="sync-tile${G.alert?" is-alert":""}" data-sync-tile="${Z(G.id)}" title="${Z(G.label)}: ${Z(G.mgr_val)}">
        <div class="sync-tile-top">
          <span class="sync-tile-left">
            <span class="drv-dot" style="background:${x};"></span>
            <span class="sync-tile-tag">${Z(G.tag)}</span>${T==="B"?'<span class="rail-tag-b">B</span>':""}
            <span class="sync-tile-label">${Z(G.label)}</span>
          </span>
          <button type="button" class="sync-unpin-btn" data-pin="${Z(G.id)}" ${X.length<=1?"disabled":""} aria-label="Remove ${Z(G.label)}" title="Remove from Floating Widget">&#215;</button>
        </div>
        <div class="sync-tile-val">${Z(G.mgr_val)}</div>
        <div class="sync-mini-bar"><div class="sync-mini-fill" style="width:${Math.max(2,Math.min(100,G.pct)).toFixed(1)}%;background:${x};"></div></div>
      </div>`}).join(""),J=s?`<div class="fly-drawer">${D.length?D.map((G)=>`<button type="button" class="fly-add-btn" data-pin="${Z(G.id)}" title="Add ${Z(G.label)} to Floating Widget">
                  <span>+ ${Z(G.label)}</span>
                  <span class="fly-add-val" data-add-val="${Z(G.id)}">${Z(G.mgr_val)}</span>
                </button>`).join(""):'<span style="grid-column:1/-1;font-size:9.5px;color:var(--text-muted);">All available widgets are pinned!</span>'}</div>`:"",z=j.gpus.map((G)=>`<div class="mini-gauge">
        <div class="mini-ring">
          <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" data-gpu-fg="${Z(G.id)}" cx="23" cy="23" r="19" fill="none" stroke="${G.is_discrete?"#f59e0b":"#a78bfa"}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${r}" stroke-dashoffset="${r}"/></svg>
          <span class="mini-ring-val" data-gpu-val="${Z(G.id)}">0%</span>
        </div>
        <span class="mini-label">${Z(G.short_name)}</span>
        <span class="mini-sub" data-gpu-sub="${Z(G.id)}">—</span>
      </div>`).join(""),H=j.nets.slice(0,5).map((G)=>{let T=`net_${G.id}`,x=W.has(T),F=G.is_virtual?"#64748b":"#06b6d4";return`<div class="driver-row" data-net-row="${Z(T)}">
        <span class="drv-name" title="${Z(G.name)}"><span class="drv-dot" style="background:${F};"></span>${Z(G.short_name)}</span>
        <span class="drv-spd drv-down" style="color:#86efac;">↓ 0 B/s</span>
        <span class="drv-spd drv-up" style="color:#67e8f9;">↑ 0 B/s</span>
        <button type="button" class="pin-btn${x?" on":""}" data-pin="${Z(T)}">${x?"Pinned":"Hidden"}</button>
      </div>`}).join(""),I=j.disks.map((G)=>{let T=`disk_${G.id}`,x=W.has(T);return`<div class="drive-row" data-disk-row="${Z(G.id)}">
        <div class="drive-meta">
          <strong>${Z(G.mount)} ${Z(G.label||"Drive")} <button type="button" class="pin-btn${x?" on":""}" data-pin="${Z(T)}">${x?"Pinned":"Hidden"}</button></strong>
          <span class="val">—</span>
        </div>
        <div class="bar-track"><div class="bar-fill bar-cyan" style="width:0%;"></div></div>
        <div class="disk-io-line">R: 0 B/s · W: 0 B/s</div>
      </div>`}).join("");P.innerHTML=`<div class="flyout-shell">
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
              <span class="card-metric" id="flySyncCount">${X.length} Active</span>
              <button type="button" class="mini-link-btn" id="flyToggleDrawer">${s?"Done":`+ Pin (${D.length})`}</button>
            </div>
          </div>
          <div class="sync-grid">${L}</div>
          ${J}
        </div>

        <div class="thermals-row">
          <div class="mini-gauge">
            <div class="mini-ring">
              <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" id="flyCpuFg" cx="23" cy="23" r="19" fill="none" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${r}" stroke-dashoffset="${r}"/></svg>
              <span class="mini-ring-val" id="flyCpuVal">0%</span>
            </div>
            <span class="mini-label">CPU</span>
            <span class="mini-sub" id="flyCpuSub">—</span>
          </div>
          ${z}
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
          <div class="driver-list">${H||'<div style="font-size:10px;color:#64748b;">No active adapters</div>'}</div>
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Storage · Per-Drive Free</span>
            <span class="card-metric">${j.disks.length} Drives</span>
          </div>
          ${I}
        </div>

        <div class="fly-card">
          <div class="card-top" style="margin-bottom:5px;">
            <span class="card-title">Quick Utilities</span>
            <span class="card-metric" id="flyUtilHdr">—</span>
          </div>
          <div class="util-pill-grid">
            <div class="util-pill"><span id="flyUtilVol">VOL —</span><button type="button" class="pin-btn${W.has("volume")?" on":""}" data-pin="volume">${W.has("volume")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilMic">MIC —</span><button type="button" class="pin-btn${W.has("mic")?" on":""}" data-pin="mic">${W.has("mic")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilUp">UP —</span><button type="button" class="pin-btn${W.has("uptime")?" on":""}" data-pin="uptime">${W.has("uptime")?"Pin":"+"}</button></div>
            <div class="util-pill"><span id="flyUtilClk">CLK —</span><button type="button" class="pin-btn${W.has("clock")?" on":""}" data-pin="clock">${W.has("clock")?"Pin":"+"}</button></div>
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
          <span class="fly-act-icon" data-lock-state="init">${_j}</span>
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
  </div>`,P.querySelectorAll(".fly-action").forEach((G)=>{G.addEventListener("mousedown",(T)=>T.preventDefault())}),document.getElementById("flyToggleDrawer")?.addEventListener("click",()=>{s=!s,kj()}),P.querySelectorAll("button[data-pin]").forEach((G)=>{G.addEventListener("click",()=>{let T=G.dataset.pin;k("toggle_widget_in_active_profile",{widgetId:T}).catch(()=>{})})}),document.getElementById("flyGhost")?.addEventListener("click",()=>k("toggle_ghost_override").catch(()=>{})),document.getElementById("flyPeek")?.addEventListener("click",()=>k("toggle_peek_active").catch(()=>{})),document.getElementById("flyLock")?.addEventListener("click",()=>k("toggle_lock_position").catch(()=>{})),document.getElementById("flyPin")?.addEventListener("click",()=>k("set_flyout_pinned",{pinned:!V.flyout_pinned}).catch(()=>{})),document.getElementById("flySettings")?.addEventListener("click",()=>k("open_settings").catch(()=>{})),Dj();let M=document.querySelector(".fly-scroll");if(M&&C>0)M.scrollTop=C;Vj=!0}function Rj(){if(Wj)return;Wj=!0,P.innerHTML=`<section class="main-window">
    <div class="win-titlebar" data-tauri-drag-region>
      <div class="win-title-left"><span class="proto-dot"></span><span>EdgeGauge</span><span class="sub">Control Center</span></div>
      <div class="win-title-right">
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
        <div class="sidebar-footer">v0.4.5 · Windows 10/11 · Tauri v2</div>
      </nav>
      <div class="win-content" id="winContent"></div>
    </div>
  </section>`,document.getElementById("winMin")?.addEventListener("click",()=>n?.window.getCurrentWindow().minimize()),document.getElementById("winClose")?.addEventListener("click",()=>n?.window.getCurrentWindow().hide()),P.querySelectorAll("button[data-nav]").forEach((q)=>{q.addEventListener("click",()=>{if(R=q.dataset.nav,E="",R==="alerts")k("list_running_apps").then((K)=>{t=K,y()}).catch(()=>{});y()})})}function h(){if(!Y||!j||!V)return;if(Q(document.getElementById("selfUsagePill"),`Zero-Admin UI · ${j.self_cpu_pct.toFixed(1)}% CPU · ${Math.round(j.self_ram_mb)} MB RAM`),P.querySelectorAll("button[data-nav]").forEach((X)=>{X.classList.toggle("active",X.dataset.nav===R)}),R==="profiles"){let X=Y[S];Q(document.getElementById("sumDesktop"),Jj(Y.desktop)),Q(document.getElementById("sumFullscreen"),Jj(Y.fullscreen));let W=document.getElementById("swAutoFs");if(W)W.classList.toggle("on",Y.auto_switch_fullscreen),W.setAttribute("aria-checked",String(Y.auto_switch_fullscreen));Q(document.getElementById("lblSizeVal"),`${X.size_px} px`),Q(document.getElementById("lblOpacityVal"),`${Math.round(X.opacity*100)}%`),Q(document.getElementById("lblOffsetVal"),`${Math.round(X.edge_offset_ratio*100)}%`),Q(document.getElementById("lblEdgeAVal"),c[X.dock]),Q(document.getElementById("lblEdgeBVal"),c[X.dock_b]),Q(document.getElementById("lblEcoText"),`Eco Poll (${X.eco_poll?"1.5s":"1.0s"})`),Q(document.getElementById("lblRailACat"),`Rail A (${X.widgets.length} · ${c[X.dock]}) — Click A⇄B to split`),Q(document.getElementById("lblRailBCat"),`Rail B (${(X.widgets_b||[]).length} · ${c[X.dock_b]})`);let D=document.getElementById("sizeRange");if(D&&w!=="sizeRange")D.value=String(X.size_px);let A=document.getElementById("opacityRange");if(A&&w!=="opacityRange")A.value=String(Math.round(X.opacity*100));let C=document.getElementById("offsetRange");if(C&&w!=="offsetRange")C.value=String(Math.round(X.edge_offset_ratio*100));let L=document.getElementById("miniPreviewBox");if(L){let O=Math.min(46,Math.max(24,X.size_px));L.style.setProperty("--orb-size",`${O}px`),L.querySelectorAll(".m-orb, .m-chip").forEach((U)=>{let N=U;if(N.style.opacity=String(X.opacity),N.classList.contains("m-orb"))N.style.width=`${O}px`,N.style.height=`${O}px`})}let J=document.getElementById("btnProfAction");if(J)J.classList.toggle("hide-mode",X.action==="hide"),Q(J,X.action==="hide"?"Mode: Hide All":"Mode: Switch Preset");P.querySelectorAll("button[data-style]").forEach((O)=>{O.classList.toggle("active",O.dataset.style===X.style)}),P.querySelectorAll("button[data-edge]").forEach((O)=>{O.classList.toggle("active",O.dataset.edge===X.dock)}),P.querySelectorAll("button[data-edge-b]").forEach((O)=>{O.classList.toggle("active",O.dataset.edgeB===X.dock_b)});let z=(O,U)=>{let N=document.getElementById(O);if(N)N.classList.toggle("on",U),N.setAttribute("aria-checked",String(U))};z("swPeek",X.peek),z("swGhost",X.auto_ghost),z("swLock",X.lock_position),z("swEco",X.eco_poll),z("swPreview",Y.active_profile_override===S);let H=document.getElementById("monSelect");if(H&&document.activeElement!==H&&H.value!==String(X.monitor_index))H.value=String(X.monitor_index);let I=new Map(j.catalog.map((O)=>[O.id,O]));for(let O of j.catalog){Q(P.querySelector(`[data-wt-val="${CSS.escape(O.id)}"]`),O.mgr_val);let U=P.querySelector(`[data-wtog="${CSS.escape(O.id)}"]`);if(U){let _=`${O.label}: ${O.mgr_val}`;if(U.getAttribute("title")!==_)U.setAttribute("title",_)}let N=P.querySelector(`[data-prev-id="${CSS.escape(O.id)}"]`);if(N){Q(N.querySelector(".prev-val"),O.orb_val);let _=N.querySelector("circle.ring-fg");if(_)_.setAttribute("stroke-dashoffset",(81.68*(1-O.pct/100)).toFixed(1))}}let M=document.getElementById("profFsStatus");Q(M,V.is_fullscreen_detected?`Fullscreen (${V.foreground_exe||"app"})`:"Normal Desktop");let G=document.getElementById("profT2Head");Q(G,`Tier 2 Sensor Service: ${j.tier2_connected?`Connected (${j.tier2_source||"Pipe"})`:"Standby (Optional)"}`);let T=document.getElementById("profT2Dot");if(T)T.style.background=j.tier2_connected?"var(--emerald)":"var(--sky)";let x=document.getElementById("tagActiveDesktop"),F=document.getElementById("tagActiveFs");if(x)x.style.display=V.effective_profile==="desktop"?"":"none";if(F)F.style.display=V.effective_profile==="fullscreen"?"":"none"}else if(R==="overview"){let X=[j.cpu_temp_c!=null?`${j.cpu_temp_c.toFixed(1)}°C`:"Temp N/A",j.cpu_clock_ghz!=null?`${j.cpu_clock_ghz.toFixed(2)} GHz`:null,j.cpu_power_w!=null?`${j.cpu_power_w.toFixed(1)} W`:null].filter(Boolean).join(" · ");Q(document.getElementById("ovCpuVal"),`${j.cpu_load_pct.toFixed(1)}%`),Q(document.getElementById("ovCpuSub"),X),Q(document.getElementById("ovRamVal"),`${Math.round(j.ram_pct)}%`),Q(document.getElementById("ovRamSub"),`RAM ${j.ram_used_gb.toFixed(1)}/${j.ram_total_gb.toFixed(1)}G · Swap ${j.swap_used_gb.toFixed(1)}/${j.swap_total_gb.toFixed(1)}G`);for(let W of j.gpus)Q(P.querySelector(`[data-ov-gpu-val="${CSS.escape(W.id)}"]`),`${Math.round(W.load_pct)}% ${W.temp_c!=null?`· ${Math.round(W.temp_c)}°C`:""}`),Q(P.querySelector(`[data-ov-gpu-sub="${CSS.escape(W.id)}"]`),`VRAM ${(W.vram_used_mb/1024).toFixed(1)} / ${(W.vram_total_mb/1024).toFixed(1)} GB${W.power_w!=null?` · ${W.power_w.toFixed(1)}W`:""}${W.clock_mhz!=null?` · ${W.clock_mhz} MHz`:""}`);Q(document.getElementById("ovFgVal"),j.foreground_app?j.foreground_app.short_name:"—"),Q(document.getElementById("ovFgSub"),j.foreground_app?`CPU ${j.foreground_app.cpu_pct.toFixed(1)}% · RAM ${Math.round(j.foreground_app.ram_mb)} MB`:"No active window"),Q(document.getElementById("ovWifiVal"),j.wifi?`${j.wifi.signal_pct}%`:"—"),Q(document.getElementById("ovWifiSub"),j.wifi?`${j.wifi.ssid} · ${j.wifi.rssi_dbm} dBm · ${Math.round(j.wifi.rx_mbps)}/${Math.round(j.wifi.tx_mbps)} Mbps`:"Disconnected"),Q(document.getElementById("ovPingVal"),j.ping_ms!=null?`${j.ping_ms} ms`:"—"),Q(document.getElementById("ovPingSub"),j.ping_jitter_ms!=null?`Jitter ±${j.ping_jitter_ms.toFixed(1)} ms · Loss ${Math.round(j.packet_loss_pct)}%`:"ICMP 1.1.1.1"),Q(document.getElementById("ovBatVal"),j.battery?`${Math.round(j.battery.pct)}%`:"AC Desktop"),Q(document.getElementById("ovBatSub"),j.battery?`${j.battery.charging?"Charging":j.battery.ac_online?"Plugged In":"On Battery"}${j.battery.rate_w!=null?` · ${j.battery.rate_w.toFixed(1)}W`:""}`:"No battery detected"),Q(document.getElementById("ovFpsVal"),j.fps!=null?`${j.fps} FPS`:"—"),Q(document.getElementById("ovFpsSub"),j.etw_active?j.frametime_ms!=null?`Avg ${j.frametime_ms.toFixed(1)}ms${j.fps_1pct_low!=null?` · 1%L ${j.fps_1pct_low}`:""}${j.frametime_p99_ms!=null?` (P99 ${j.frametime_p99_ms.toFixed(1)}ms)`:""}`:"ETW Active (waiting frames)":"Requires Tier 2 Helper (ETW)"),Q(document.getElementById("ovAudVal"),j.audio?j.audio.muted?"Muted":`${Math.round(j.audio.volume_pct)}%`:"—"),Q(document.getElementById("ovAudSub"),`Mic: ${j.audio&&j.audio.mic_muted!=null?j.audio.mic_muted?`Muted (${Math.round(j.audio.mic_pct??0)}%)`:`Active (${Math.round(j.audio.mic_pct??0)}%)`:"No mic"}`),Q(document.getElementById("ovClkVal"),j.local_time_full),Q(document.getElementById("ovClkSub"),`Uptime: ${Yj(j.uptime_secs)}`),j.top_processes.slice(0,5).forEach((W,D)=>{Q(document.getElementById(`ovProcName${D}`),W.name),Q(document.getElementById(`ovProcMem${D}`),W.ram_mb>=1024?`${(W.ram_mb/1024).toFixed(2)} GB`:`${Math.round(W.ram_mb)} MB`)})}else if(R==="sensors"){if(d==="start"&&j.tier2_connected)d=null,E="Tier 2 Sensor Service connected and running silently in the background — no further action needed.";else if(d==="install"&&j.tier2_task_installed)d=null,E="EdgeGaugeSensorHelper login task installed and running silently in the background — no further action needed.";Q(document.getElementById("senTier1Sub"),`Reads CPU Load & Temp (${j.cpu_temp_c!=null?`${Math.round(j.cpu_temp_c)}°C`:"—"}), RAM, Top Processes, NVIDIA NVML Temp/VRAM/Clock/Power, Intel/AMD DXGI+PDH GPU Load, Per-Drive Disks, Disk I/O (R ${p(j.disk_read_bps)} / W ${p(j.disk_write_bps)}), NVMe Temp, All Network Adapters + Wi-Fi + Session Traffic, Audio, Clock, Uptime, Battery %/W, and ICMP Ping.`);let X=document.getElementById("senPawnDot");if(X)X.style.background=j.pawnio_detected?"var(--emerald)":"var(--amber)";Q(document.getElementById("senPawnHead"),`PawnIO Driver: ${j.tier2_source?.includes("PawnIO")?"Active — IntelMSR Temp + RAPL Power":j.pawnio_detected?"Detected (Ready)":"Not Installed"}`);let W=document.getElementById("senT2Dot");if(W)W.style.background=j.tier2_connected?"var(--emerald)":"var(--sky)";Q(document.getElementById("senT2Head"),`Tier 2 Elevated Sensor Service — ${j.tier2_connected?`Connected (${j.tier2_source||"Pipe"})`:"Standby"} · Login Task: ${j.tier2_task_installed?"Installed":"Not Installed"}`);let D=document.getElementById("btnStartTier2");if(D)D.disabled=j.tier2_connected,Q(D,j.tier2_connected?"Helper Running ✓":"Start Now (Session UAC)");Q(document.getElementById("btnInstallTask"),j.tier2_task_installed?"Reinstall Login Task (Installed ✓)":"Install Login Task (One-Time UAC)")}else if(R==="startup"){let X=document.getElementById("swAutostart");if(X)X.classList.toggle("on",Y.autostart),X.setAttribute("aria-checked",String(Y.autostart))}let q=document.getElementById("settingsStatusMsg");if(q)q.style.display=E?"":"none",Q(q,E);let K=document.getElementById("alertStatusMsg");if(K&&E.startsWith("Saved alert"))K.style.display="",Q(K,E);else if(K)K.style.display="none"}function y(){if(!Y||!j||!V)return;Rj();let q=Y[S],K=q.widgets_b||[],X=[R,S,R==="profiles"?q.action:"",R==="profiles"?q.style:"",R==="profiles"?q.widgets.join(","):"",R==="profiles"?K.join(","):"",R==="alerts"?(Y.app_rules||[]).map((L)=>`${L.exe}:${L.behavior}`).join(","):"",R==="alerts"?t.join(","):"",R==="profiles"?jj.length:0,j.gpus.map((L)=>L.id).join(","),j.catalog.map((L)=>L.id).join(",")].join("|"),W=document.getElementById("winContent");if(X===Kj&&W.children.length>0){h();return}Kj=X;let D=W.scrollTop,A="",C=!1;if(R==="profiles"){let L=[...new Set(j.catalog.map((U)=>U.category))],J=new Set(q.widgets),z=new Set(K),H=new Set([...q.widgets,...K]),I=q.action==="hide"?'<span style="font-family:var(--font-mono);font-size:11px;color:#fde68a;">All Floating Widgets Hidden While Active</span>':j.catalog.filter((U)=>H.has(U.id)).slice(0,7).map((U)=>{if(q.style==="chip")return`<div class="m-chip" data-prev-id="${Z(U.id)}"><span class="m-chip-dot" style="background:${U.color};"></span><span class="m-chip-tag">${Z(U.tag)}</span><span class="m-chip-val prev-val">${Z(U.orb_val)}</span></div>`;return`<div class="m-orb" data-prev-id="${Z(U.id)}" style="width:34px;height:34px;">
                <svg class="ring" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2"/><circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${U.color}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="81.68" stroke-dashoffset="${(81.68*(1-U.pct/100)).toFixed(1)}"/></svg>
                <div class="m-orb-text"><span class="m-orb-val prev-val" style="font-size:8.5px;">${Z(U.orb_val)}</span><span class="m-orb-tag" style="font-size:6px;">${Z(U.tag)}</span></div>
              </div>`}).join(""),M=L.map((U)=>{let N=j.catalog.filter((_)=>_.category===U).map((_)=>{let f=H.has(_.id),o=z.has(_.id)&&!J.has(_.id);return`<button type="button" class="w-toggle${f?" on":""}" data-wtog="${Z(_.id)}" title="${Z(_.label)}: ${Z(_.mgr_val)}">
              <span class="wt-left">
                <span class="wt-check">${f?'<svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 6l3 3 5-6"/></svg>':""}</span>
                <span class="dot" style="background:${_.color};"></span>
                <span class="wt-label">${Z(_.label)}${o?'<span class="rail-tag-b">B</span>':""}</span>
              </span>
              <span class="wt-val" data-wt-val="${Z(_.id)}">${Z(_.mgr_val)}</span>
            </button>`}).join("");return`<div class="cat-group"><div class="cat-label">${Z(U)}</div><div class="widget-chip-grid">${N}</div></div>`}).join(""),G=new Map(j.catalog.map((U)=>[U.id,U])),T=q.widgets.map((U,N)=>{let _=G.get(U)?.tag||U;return`<span class="reorder-pill">
          <button type="button" class="reorder-btn" data-reord="${Z(U)}" data-dir="-1" ${N===0?"disabled":""} aria-label="Move ${Z(_)} left" title="Move left/up">&#9664;</button>
          <span>${Z(_)}</span>
          <button type="button" class="reorder-btn" data-reord="${Z(U)}" data-dir="1" ${N===q.widgets.length-1?"disabled":""} aria-label="Move ${Z(_)} right" title="Move right/down">&#9654;</button>
          <button type="button" class="rail-split-btn" data-split="${Z(U)}" ${q.widgets.length<=1?"disabled":""} aria-label="Move ${Z(_)} to Rail B" title="Move widget to Rail B">A&#8644;B</button>
        </span>`}).join(""),x=K.length?`<div class="cat-label" id="lblRailBCat">Rail B (${K.length} · ${c[q.dock_b]})</div>
         <div class="reorder-strip">${K.map((U,N)=>{let _=G.get(U)?.tag||U;return`<span class="reorder-pill" style="border-color:rgba(167,139,250,0.35);">
               <button type="button" class="reorder-btn" data-reord="${Z(U)}" data-dir="-1" ${N===0?"disabled":""} aria-label="Move ${Z(_)} left on Rail B" title="Move left/up">&#9664;</button>
               <span>${Z(_)}</span>
               <button type="button" class="reorder-btn" data-reord="${Z(U)}" data-dir="1" ${N===K.length-1?"disabled":""} aria-label="Move ${Z(_)} right on Rail B" title="Move right/down">&#9654;</button>
               <button type="button" class="rail-split-btn" data-split="${Z(U)}" aria-label="Move ${Z(_)} to Rail A" title="Move widget back to Rail A">A&#8644;B</button>
             </span>`}).join("")}</div>`:"",F=K.length?`<div class="ctrl-row" style="margin-top:8px;margin-bottom:0;">
          <div class="ctrl-label"><span>Rail B Dock Edge</span><strong id="lblEdgeBVal">${c[q.dock_b]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${q.dock_b==="left"?" active":""}" data-edge-b="left">Left</button>
            <button type="button" class="edge-btn${q.dock_b==="right"?" active":""}" data-edge-b="right">Right</button>
            <button type="button" class="edge-btn${q.dock_b==="top"?" active":""}" data-edge-b="top">Top Bar</button>
            <button type="button" class="edge-btn${q.dock_b==="bottom"?" active":""}" data-edge-b="bottom">Bottom</button>
          </div>
        </div>`:"",O=(jj.length?jj:[{index:0,name:"Primary Display",width:0,height:0,scale_factor:1}]).map((U)=>`<option value="${U.index}"${q.monitor_index===U.index?" selected":""}>${Z(U.name)}${U.width?` (${U.width}x${U.height})`:""}</option>`).join("");A=`
      <div class="profile-bar">
        <button type="button" class="prof-tab${S==="desktop"?" active-desktop":""}" id="tabDesktop">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></span>
          <div>
            <div class="prof-name">Desktop Profile <span class="prof-pill-tag" id="tagActiveDesktop" style="display:${V.effective_profile==="desktop"?"":"none"};">Active</span></div>
            <div class="prof-summary" id="sumDesktop">${Z(Jj(Y.desktop))}</div>
          </div>
        </button>
        <button type="button" class="prof-tab${S==="fullscreen"?" active-fullscreen":""}" id="tabFullscreen">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg></span>
          <div>
            <div class="prof-name">Fullscreen Profile <span class="prof-pill-tag" id="tagActiveFs" style="display:${V.effective_profile==="fullscreen"?"":"none"};background:rgba(167,139,250,0.25);color:#ede9fe;">Active</span></div>
            <div class="prof-summary" id="sumFullscreen">${Z(Jj(Y.fullscreen))}</div>
          </div>
        </button>
        <div class="prof-bar-actions">
          <div class="auto-row"><span>Auto-Switch</span><button type="button" class="switch${Y.auto_switch_fullscreen?" on":""}" id="swAutoFs" role="switch" aria-label="Auto-Switch Fullscreen Profile" aria-checked="${Y.auto_switch_fullscreen}"></button></div>
          <button type="button" class="action-mode-btn${q.action==="hide"?" hide-mode":""}" id="btnProfAction">${q.action==="hide"?"Mode: Hide All":"Mode: Switch Preset"}</button>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Appearance &amp; Dock Edge</span><span class="badge-edit${S==="desktop"?" desktop":""}">${S==="desktop"?"Desktop":"Fullscreen"}</span></h2>
        <div class="mini-cluster-box" id="miniPreviewBox">${I}</div>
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
          <select id="monSelect" class="dark-select">${O}</select>
        </div>
        <div class="ctrl-row" style="margin-bottom:0;">
          <div class="ctrl-label"><span>Dock Edge &amp; Layout (Rail A)</span><strong id="lblEdgeAVal">${c[q.dock]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${q.dock==="left"?" active":""}" data-edge="left">Left</button>
            <button type="button" class="edge-btn${q.dock==="right"?" active":""}" data-edge="right">Right</button>
            <button type="button" class="edge-btn${q.dock==="top"?" active":""}" data-edge="top">Top Bar</button>
            <button type="button" class="edge-btn${q.dock==="bottom"?" active":""}" data-edge="bottom">Bottom</button>
          </div>
        </div>
        ${F}
        <div class="prof-switches">
          <div class="t-row"><span>Peek Half-Hide</span><button type="button" class="switch${q.peek?" on":""}" id="swPeek" role="switch" aria-label="Peek Half-Hide" aria-checked="${q.peek}"></button></div>
          <div class="t-row"><span>Auto-Ghost</span><button type="button" class="switch${q.auto_ghost?" on":""}" id="swGhost" role="switch" aria-label="Auto-Ghost" aria-checked="${q.auto_ghost}"></button></div>
          <div class="t-row"><span>Lock Edge Drag</span><button type="button" class="switch${q.lock_position?" on":""}" id="swLock" role="switch" aria-label="Lock Edge Drag" aria-checked="${q.lock_position}"></button></div>
          <div class="t-row"><span id="lblEcoText">Eco Poll (${q.eco_poll?"1.5s":"1.0s"})</span><button type="button" class="switch${q.eco_poll?" on":""}" id="swEco" role="switch" aria-label="Eco Poll" aria-checked="${q.eco_poll}"></button></div>
          <div class="t-row"><span>Preview Profile</span><button type="button" class="switch${Y.active_profile_override===S?" on":""}" id="swPreview" role="switch" aria-label="Preview Profile" aria-checked="${Y.active_profile_override===S}"></button></div>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Widgets in This Profile</span><span class="badge-edit${S==="desktop"?" desktop":""}">${q.widgets.length+K.length} Active</span></h2>
        <div class="cat-label" id="lblRailACat">Rail A (${q.widgets.length} · ${c[q.dock]}) — Click A&#8644;B to split</div>
        <div class="reorder-strip">${T}</div>
        ${x}
        ${M}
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
    `}else if(R==="overview")C=!0,A=`
      <div class="ov-grid">
        <div class="panel-card"><div class="card-title">CPU Compute</div><div class="card-metric" id="ovCpuVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovCpuSub">—</div></div>
        <div class="panel-card"><div class="card-title">RAM &amp; Swap</div><div class="card-metric" id="ovRamVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovRamSub">—</div></div>
        ${j.gpus.map((J)=>`<div class="panel-card"><div class="card-title">${J.short_name.toLowerCase()==="igpu"?"iGPU":`${Z(J.short_name)} (${J.is_discrete?"dGPU":"iGPU"})`}</div><div style="font-size:12px;margin:4px 0 8px;color:var(--text-secondary);">${Z(J.name)}</div><div class="card-metric" data-ov-gpu-val="${Z(J.id)}" style="font-size:18px;">—</div><div data-ov-gpu-sub="${Z(J.id)}" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);margin-top:4px;">—</div></div>`).join("")}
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
        <div class="driver-list">${[0,1,2,3,4].map((J)=>`<div class="driver-row"><span class="drv-name" id="ovProcName${J}">—</span><span class="drv-spd" id="ovProcMem${J}">—</span><span></span><span></span></div>`).join("")}</div>
      </div>
    `;else if(R==="alerts"){C=!0;let L={hide_all:"Hide All",force_fullscreen:"Force Fullscreen",force_desktop:"Force Desktop"},J=t.map((H)=>`<option value="${Z(H)}">${Z(H)}</option>`).join(""),z=(Y.app_rules||[]).map((H,I)=>`<span class="rule-chip">
          <span>${Z(H.exe)}</span>
          <span class="rule-badge ${H.behavior}">${L[H.behavior]}</span>
          <button type="button" class="rule-del-btn" data-del-rule="${I}" aria-label="Remove rule for ${Z(H.exe)}" title="Remove rule">&#215;</button>
        </span>`).join("");A=`
      <div class="panel-card">
        <h2 class="panel-heading">Smart Alert Thresholds</h2>
        <div class="form-grid">
          <label class="field">GPU Temp Alert (°C)<input type="number" id="alGpu" min="40" max="110" value="${Y.alerts.gpu_temp_c}"/></label>
          <label class="field">CPU Temp Alert (°C)<input type="number" id="alCpu" min="40" max="110" value="${Y.alerts.cpu_temp_c}"/></label>
          <label class="field">Battery Low (%)<input type="number" id="alBat" min="5" max="60" value="${Y.alerts.battery_low_pct}"/></label>
          <label class="field">Disk Used Alert (%)<input type="number" id="alDisk" min="50" max="99" value="${Y.alerts.disk_used_pct}"/></label>
          <label class="field">Ping High Alert (ms)<input type="number" id="alPing" min="20" max="1000" value="${Y.alerts.ping_ms}"/></label>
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
              ${J}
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
        <div class="rule-chip-list">${z||'<span style="font-size:10px;color:var(--text-muted);">No per-app rules configured yet.</span>'}</div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `}else if(R==="sensors")C=!0,A=`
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
    `;else C=!0,A=`
      <div class="panel-card">
        <h2 class="panel-heading">Startup, Position &amp; Application Control</h2>
        <div class="t-row" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
          <div>
            <div style="font-size:12px;font-weight:600;">Launch EdgeGauge on Windows Startup</div>
            <div style="font-size:10px;color:var(--text-secondary);">Uses HKCU\\...\\Run (works without Admin rights)</div>
          </div>
          <button type="button" class="switch${Y.autostart?" on":""}" id="swAutostart" role="switch" aria-label="Launch EdgeGauge on Windows Startup" aria-checked="${Y.autostart}"></button>
        </div>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="secondary-btn" id="btnResetPos">Reset Rail Position</button>
          <button type="button" class="secondary-btn" id="btnToggleGhostMain">Toggle Ghost Mode (Ctrl+Alt+G)</button>
          <button type="button" class="danger-btn" id="btnQuitAll">Quit EdgeGauge Completely</button>
        </div>
        <div style="margin-top:14px;font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);overflow-wrap:anywhere;">
          Config path: ${Z(V.config_path)}
        </div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;if(W.className=`win-content${C?" single-col":""}`,W.innerHTML=A,R==="profiles"){let L=(J,z)=>{let H=document.getElementById(J);if(!H)return;H.addEventListener("pointerdown",()=>{w=J}),H.addEventListener("input",()=>{let M=v();if(!M)return;z(M,Number(H.value)),h(),Ij(45)});let I=()=>{let M=v();if(M)z(M,Number(H.value));if(w===J)w=null;h(),b()};H.addEventListener("change",I),H.addEventListener("pointerup",()=>{if(w===J)I()}),H.addEventListener("pointercancel",()=>{if(w===J)I()}),H.addEventListener("blur",()=>{if(w===J)I()})};document.getElementById("tabDesktop")?.addEventListener("click",()=>{S="desktop",y()}),document.getElementById("tabFullscreen")?.addEventListener("click",()=>{S="fullscreen",y()}),document.getElementById("swAutoFs")?.addEventListener("click",()=>{if(!Y)return;if(Y.auto_switch_fullscreen=!Y.auto_switch_fullscreen,Y.auto_switch_fullscreen)Y.active_profile_override="auto";h(),b()}),document.getElementById("btnProfAction")?.addEventListener("click",()=>{let J=v();if(!J)return;J.action=J.action==="show"?"hide":"show",y(),b()}),W.querySelectorAll("button[data-style]").forEach((J)=>{J.addEventListener("click",()=>{let z=v();if(!z)return;z.style=J.dataset.style,y(),b()})}),W.querySelectorAll("button[data-edge]").forEach((J)=>{J.addEventListener("click",()=>{let z=v();if(!z)return;z.dock=J.dataset.edge,h(),b()})}),W.querySelectorAll("button[data-edge-b]").forEach((J)=>{J.addEventListener("click",()=>{let z=v();if(!z)return;z.dock_b=J.dataset.edgeB,h(),b()})}),L("sizeRange",(J,z)=>{J.size_px=Math.round(z)}),L("opacityRange",(J,z)=>{J.opacity=z/100}),L("offsetRange",(J,z)=>{J.edge_offset_ratio=z/100}),document.getElementById("monSelect")?.addEventListener("change",(J)=>{let z=v();if(!z)return;z.monitor_index=Number(J.target.value)||0,h(),b()}),document.getElementById("swPeek")?.addEventListener("click",()=>{let J=v();if(!J)return;J.peek=!J.peek,h(),b()}),document.getElementById("swGhost")?.addEventListener("click",()=>{let J=v();if(!J)return;J.auto_ghost=!J.auto_ghost,h(),b()}),document.getElementById("swLock")?.addEventListener("click",()=>{let J=v();if(!J)return;J.lock_position=!J.lock_position,h(),b()}),document.getElementById("swEco")?.addEventListener("click",()=>{let J=v();if(!J)return;J.eco_poll=!J.eco_poll,h(),b()}),document.getElementById("swPreview")?.addEventListener("click",()=>{if(!Y)return;Y.active_profile_override=Y.active_profile_override===S?"auto":S,h(),b()}),W.querySelectorAll("button[data-reord]").forEach((J)=>{J.addEventListener("click",()=>{let z=J;k("reorder_widget_in_profile",{profile:S,widgetId:z.dataset.reord,direction:Number(z.dataset.dir)}).catch(()=>{})})}),W.querySelectorAll("button[data-split]").forEach((J)=>{J.addEventListener("click",()=>{k("move_widget_rail",{profile:S,widgetId:J.dataset.split}).catch(()=>{})})}),W.querySelectorAll("button[data-wtog]").forEach((J)=>{J.addEventListener("click",()=>{let z=v();if(!z)return;let H=J.dataset.wtog;if(!z.widgets_b)z.widgets_b=[];let I=z.widgets_b.indexOf(H),M=z.widgets.indexOf(H);if(I>=0)z.widgets_b.splice(I,1);else if(M>=0)if(z.widgets.length>1)z.widgets.splice(M,1);else if(z.widgets_b.length>0)z.widgets.splice(M,1),z.widgets.push(z.widgets_b.shift());else return;else z.widgets.push(H);y(),b()})})}else if(R==="alerts")document.getElementById("btnSaveAlerts")?.addEventListener("click",()=>{if(!Y)return;Y.alerts.gpu_temp_c=Number(document.getElementById("alGpu").value)||85,Y.alerts.cpu_temp_c=Number(document.getElementById("alCpu").value)||88,Y.alerts.battery_low_pct=Number(document.getElementById("alBat").value)||20,Y.alerts.disk_used_pct=Number(document.getElementById("alDisk").value)||90,Y.alerts.ping_ms=Number(document.getElementById("alPing").value)||100,Xj(Y),E="Saved alert thresholds.",h(),b()}),document.getElementById("btnRefreshApps")?.addEventListener("click",async()=>{try{t=await k("list_running_apps"),E=`Loaded ${t.length} running executables.`}catch(L){E=`Refresh error: ${String(L)}`}y()}),document.getElementById("btnAddRule")?.addEventListener("click",()=>{if(!Y)return;let L=document.getElementById("ruleCustomExe").value.trim().toLowerCase(),J=document.getElementById("ruleAppSelect").value.trim().toLowerCase(),z=document.getElementById("ruleBehavior").value,H=L||J;if(!H){E="Select a running exe or type a custom executable name.",h();return}if(!Y.app_rules)Y.app_rules=[];let I=Y.app_rules.find((M)=>M.exe===H);if(I)I.behavior=z;else Y.app_rules.push({exe:H,behavior:z});Xj(Y),E=`Saved rule for ${H}.`,y(),b()}),W.querySelectorAll("button[data-del-rule]").forEach((L)=>{L.addEventListener("click",()=>{if(!Y)return;let J=Number(L.dataset.delRule);if(!Number.isNaN(J)&&Y.app_rules){let[z]=Y.app_rules.splice(J,1);Xj(Y),E=z?`Removed rule for ${z.exe}.`:"",y(),b()}})});else if(R==="sensors")document.getElementById("btnStartTier2")?.addEventListener("click",async()=>{try{d="start",await k("start_tier2_helper"),E="Waiting for UAC approval to start Tier 2 helper silently..."}catch(L){d=null,E=`Helper error: ${String(L)}`}h()}),document.getElementById("btnInstallTask")?.addEventListener("click",async()=>{try{d="install",await k("install_tier2_task"),E="Waiting for UAC approval to install EdgeGaugeSensorHelper login task..."}catch(L){d=null,E=`Install task error: ${String(L)}`}h()}),document.getElementById("btnStopTier2")?.addEventListener("click",async()=>{d=null;try{await k("stop_tier2_helper"),E="Signaled Tier 2 helper to stop."}catch(L){E=`Stop error: ${String(L)}`}h()}),document.getElementById("btnRemoveTask")?.addEventListener("click",async()=>{d=null;try{await k("uninstall_tier2_task"),E="Requested UAC to stop helper and remove logon task."}catch(L){E=`Remove task error: ${String(L)}`}h()});else if(R==="startup")document.getElementById("swAutostart")?.addEventListener("click",async()=>{let L=!Y.autostart;try{await k("set_autostart",{enabled:L}),Y.autostart=L,E=L?"Enabled Windows startup.":"Disabled Windows startup."}catch(J){E=`Startup error: ${String(J)}`}h()}),document.getElementById("btnResetPos")?.addEventListener("click",()=>{k("reset_position").catch(()=>{}),E="Reset rail position to screen edge.",h()}),document.getElementById("btnToggleGhostMain")?.addEventListener("click",()=>{k("toggle_ghost_override").catch(()=>{})}),document.getElementById("btnQuitAll")?.addEventListener("click",()=>{k("quit_app").catch(()=>{})});if(h(),D>0)W.scrollTop=D}function Zj(){if(m==="rail"||m==="rail_b")Ej();else if(m==="flyout")kj();else y()}async function hj(){if(m==="flyout")document.addEventListener("keydown",(q)=>{if(q.key==="Escape")k("hide_flyout").catch(()=>{})});try{let q=await k("get_app_snapshot");if(Y=q.config,j=q.telemetry,V=q.runtime,m==="settings")jj=await k("list_monitors").catch(()=>[]);Zj(),await n.event.listen("edgegauge://tick",(K)=>{if(j=K.payload.telemetry,V=K.payload.runtime,m==="flyout"&&Vj&&!V.flyout_visible)return;Zj()}),await n.event.listen("edgegauge://config",(K)=>{if(V=K.payload.runtime,m==="settings"&&(a!==null||qj>0||w!==null)){h();return}Y=K.payload.config,Zj()})}catch(q){P.innerHTML=`<div style="padding:16px;font-family:monospace;font-size:12px;color:#fecaca;background:rgba(15,23,42,0.92);border-radius:10px;">EdgeGauge boot error: ${Z(String(q))}</div>`}}hj();})();
